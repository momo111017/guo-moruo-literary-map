import { Component, useEffect, useMemo, useReducer, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { appReducer, createInitialState, selectActivePeriod, selectCurrentEvent, selectSelectedLocation } from './app/app-state';
import { SECTION_IDS, chooseObservedSection, type SectionId } from './app/section-navigation';
import { About } from './components/About';
import { Archive } from './components/Archive';
import { LiteraryMap } from './components/LiteraryMap';
import { LocationPanel } from './components/LocationPanel';
import { Timeline } from './components/Timeline';
import { content } from './content/content';
import './styles.css';

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info); }
  render() {
    if (this.state.failed) return <main className="error-state"><h1>页面暂时没有正常展开</h1><p>请刷新页面，或返回地图重新浏览。</p><a href="#map" onClick={() => this.setState({ failed: false })}>返回地图</a></main>;
    return this.props.children;
  }
}

function Experience() {
  const [state, dispatch] = useReducer((current: ReturnType<typeof createInitialState>, action: Parameters<typeof appReducer>[1]) => appReducer(current, action, content), content, createInitialState);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('map');
  const navigationTargetRef = useRef<SectionId | null>(null);
  const navigationUnlockTimerRef = useRef<number | null>(null);
  const visibilityRef = useRef(new Map<SectionId, number>());
  const event = selectCurrentEvent(state, content);
  const activePeriod = selectActivePeriod(state, content);
  const selectedLocation = selectSelectedLocation(state, content);

  useEffect(() => {
    if (!state.isPlaying) return;
    const timer = window.setTimeout(() => dispatch({ type: 'next-event' }), 1600);
    return () => window.clearTimeout(timer);
  }, [state.isPlaying, state.currentEventId]);

  useEffect(() => {
    if (typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches) {
      dispatch({ type: 'select-location', locationId: '' });
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const id = entry.target.id as SectionId;
        visibilityRef.current.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
      }

      const lockedTarget = navigationTargetRef.current;
      if (lockedTarget) {
        const top = document.getElementById(lockedTarget)?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
        if (Math.abs(top - 64) <= 12) {
          navigationTargetRef.current = null;
          if (navigationUnlockTimerRef.current !== null) {
            window.clearTimeout(navigationUnlockTimerRef.current);
            navigationUnlockTimerRef.current = null;
          }
        } else {
          setActiveSection(lockedTarget);
          return;
        }
      }

      const next = chooseObservedSection(
        [...visibilityRef.current].map(([id, ratio]) => ({ id, ratio })),
        null,
      );
      if (next) setActiveSection(next);
    }, { rootMargin: '-64px 0px -45% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] });

    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }

    return () => {
      observer.disconnect();
      if (navigationUnlockTimerRef.current !== null) window.clearTimeout(navigationUnlockTimerRef.current);
    };
  }, []);

  const sources = useMemo(() => selectedLocation
    ? content.sources.filter((source) => selectedLocation.sourceIds.includes(source.id))
    : [], [selectedLocation]);
  const media = useMemo(() => selectedLocation
    ? content.archiveItems.filter((item) => selectedLocation.mediaIds.includes(item.id))
    : [], [selectedLocation]);

  const go = (id: SectionId) => {
    navigationTargetRef.current = id;
    setActiveSection(id);
    if (navigationUnlockTimerRef.current !== null) window.clearTimeout(navigationUnlockTimerRef.current);
    navigationUnlockTimerRef.current = window.setTimeout(() => {
      navigationTargetRef.current = null;
      navigationUnlockTimerRef.current = null;
    }, 1800);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setMenuOpen(false);
  };

  return (
    <>
      <a className="skip-link" href="#map">跳到文学地图</a>
      <header className="site-header">
        <button type="button" className="menu-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>导航</button>
        <nav className={menuOpen ? 'is-open' : ''} aria-label="页面导航">
          <button type="button" aria-current={activeSection === 'map' ? 'page' : undefined} onClick={() => go('map')}>地图</button>
          <button type="button" aria-current={activeSection === 'archive' ? 'page' : undefined} onClick={() => go('archive')}>实践档案</button>
          <button type="button" aria-current={activeSection === 'about' ? 'page' : undefined} onClick={() => go('about')}>关于项目</button>
        </nav>
        <div className="header-credit">四川大学 · 暑期社会实践</div>
      </header>

      <main>
        <section id="map" className="hero-map" aria-label="文学地图主视图">
          <div className="map-column">
            <LiteraryMap
              locations={content.locations}
              routes={content.routeSegments}
              year={event.year}
              activePeriodId={activePeriod.id}
              periodIdsInOrder={content.periods.map((period) => period.id)}
              periodFilterId={state.periodFilterId}
              currentLocationIds={event.locationIds}
              selectedLocationId={state.selectedLocationId}
              onSelectLocation={(locationId) => dispatch({ type: 'select-location', locationId })}
            />
          </div>

          <aside className="intro-card">
            <h1>文脉行旅</h1>
            <p className="intro-subtitle">郭沫若文学地图</p>
            <p className="intro-note">沿着地点，重读一位作家的时代轨迹</p>
            <button type="button" className="primary-action" onClick={() => dispatch({ type: 'toggle-play' })}>{state.isPlaying ? '暂停行旅' : '开始探索'}</button>
          </aside>

          <LocationPanel key={selectedLocation?.id ?? 'empty'} location={selectedLocation} sources={sources} media={media} onClose={() => dispatch({ type: 'select-location', locationId: '' })} />

          <Timeline
            events={content.timelineEvents}
            periods={content.periods}
            activePeriodId={activePeriod.id}
            currentEventId={state.currentEventId}
            isPlaying={state.isPlaying}
            onSelect={(eventId) => dispatch({ type: 'select-event', eventId })}
            onSelectPeriod={(periodId) => dispatch({ type: 'select-period', periodId })}
            onTogglePlay={() => dispatch({ type: 'toggle-play' })}
          />
        </section>
        <Archive items={content.archiveItems} />
        <About />
      </main>
      <footer><span>文脉行旅 · 郭沫若文学地图</span><span>资料核验日期：2026-08-15</span></footer>
    </>
  );
}

export function App() {
  return <ErrorBoundary><Experience /></ErrorBoundary>;
}
