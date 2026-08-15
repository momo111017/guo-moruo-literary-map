import { Component, useEffect, useMemo, useReducer, useState, type ErrorInfo, type ReactNode } from 'react';
import { appReducer, createInitialState, selectActivePeriod, selectCurrentEvent, selectSelectedLocation } from './app/app-state';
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

  const sources = useMemo(() => selectedLocation
    ? content.sources.filter((source) => selectedLocation.sourceIds.includes(source.id))
    : [], [selectedLocation]);
  const media = useMemo(() => selectedLocation
    ? content.archiveItems.filter((item) => selectedLocation.mediaIds.includes(item.id))
    : [], [selectedLocation]);

  const go = (id: string) => { document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' }); setMenuOpen(false); };

  return (
    <>
      <a className="skip-link" href="#map">跳到文学地图</a>
      <header className="site-header">
        <button className="brand" type="button" onClick={() => go('#map')} aria-label="返回地图首页">
          <span className="brand-seal" aria-hidden="true">文</span>
          <span><strong>文脉行旅</strong><small>郭沫若文学地图</small></span>
        </button>
        <button type="button" className="menu-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>导航</button>
        <nav className={menuOpen ? 'is-open' : ''} aria-label="页面导航">
          <button type="button" aria-current="page" onClick={() => go('#map')}>地图</button>
          <button type="button" onClick={() => go('#periods')}>人生阶段</button>
          <button type="button" onClick={() => go('#archive')}>实践档案</button>
          <button type="button" onClick={() => go('#about')}>关于项目</button>
        </nav>
        <div className="header-credit">四川大学 · 暑期社会实践</div>
      </header>

      <main>
        <section id="map" className="hero-map" aria-label="文学地图主视图">
          <aside id="periods" className="intro-rail">
            <div className="intro-copy">
              <span className="eyebrow">LITERARY JOURNEY</span>
              <h1>文脉<br />行旅</h1>
              <p className="intro-subtitle">郭沫若文学地图</p>
              <p className="intro-note">沿着地点，重读一位作家的时代轨迹。</p>
              <button type="button" className="primary-action" onClick={() => dispatch({ type: 'toggle-play' })}>{state.isPlaying ? '暂停行旅' : '开始探索'}</button>
            </div>
            <div className="period-list" aria-label="人生阶段筛选">
              <button type="button" className={!state.periodFilterId ? 'is-active' : ''} aria-pressed={!state.periodFilterId} onClick={() => dispatch({ type: 'select-period', periodId: null })}>
                <span>00</span><strong>全部路线</strong><small>1892—1978</small>
              </button>
              {content.periods.map((period, index) => (
                <button type="button" key={period.id} className={state.periodFilterId === period.id ? 'is-active' : ''} aria-pressed={state.periodFilterId === period.id} onClick={() => dispatch({ type: 'select-period', periodId: period.id })}>
                  <span>{String(index + 1).padStart(2, '0')}</span><strong>{period.title}</strong><small>{period.startYear}—{period.endYear}</small>
                </button>
              ))}
            </div>
          </aside>

          <div className="map-column">
            <div className="active-period"><span>当前阶段</span><strong>{activePeriod.title}</strong><small>{activePeriod.startYear}—{activePeriod.endYear}</small></div>
            <LiteraryMap
              locations={content.locations}
              routes={content.routeSegments}
              year={event.year}
              activePeriodId={activePeriod.id}
              periodFilterId={state.periodFilterId}
              currentLocationIds={event.locationIds}
              selectedLocationId={state.selectedLocationId}
              onSelectLocation={(locationId) => dispatch({ type: 'select-location', locationId })}
            />
          </div>

          <LocationPanel key={selectedLocation?.id ?? 'empty'} location={selectedLocation} sources={sources} media={media} onClose={() => dispatch({ type: 'select-location', locationId: '' })} />

          <Timeline
            events={content.timelineEvents}
            currentEventId={state.currentEventId}
            isPlaying={state.isPlaying}
            onSelect={(eventId) => dispatch({ type: 'select-event', eventId })}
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
