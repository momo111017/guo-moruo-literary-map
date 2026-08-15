import { useState } from 'react';
import type { ArchiveItem, Location, SourceRecord } from '../content/types';

interface LocationPanelProps {
  location: Location | null;
  sources: SourceRecord[];
  media: ArchiveItem[];
  onClose: () => void;
}

function MediaImage({ item }: { item: ArchiveItem }) {
  const [failed, setFailed] = useState(false);
  if (!item.mediaPath || failed) {
    return <div className="media-fallback">实地影像暂不可用</div>;
  }
  return <img src={item.mediaPath} alt={item.alt ?? item.title} onError={() => setFailed(true)} />;
}

export function LocationPanel({ location, sources, media, onClose }: LocationPanelProps) {
  if (!location) {
    return (
      <aside className="location-panel location-panel--empty" aria-label="地点详情">
        <span className="seal-mark" aria-hidden="true">迹</span>
        <p>点击地图上的朱红节点，阅读地点故事与相关作品。</p>
      </aside>
    );
  }

  const visits = location.visits.map((visit) => visit.startYear === visit.endYear ? `${visit.startYear}` : `${visit.startYear}—${visit.endYear}`).join('、');
  const displayName = location.name
    .replace('郭沫若故居', '故居')
    .replace('旧制第六高等学校', '旧六高')
    .replace('九州帝国大学', '九州帝大');

  return (
    <aside className="location-panel" aria-label={`${location.name}详情`}>
      <button type="button" className="panel-close" onClick={onClose} aria-label="关闭地点详情">关闭</button>
      <div className="panel-kicker">PLACE / {location.modernRegion}</div>
      <h2>{displayName}</h2>
      <div className="panel-years">{visits}</div>
      {media[0] && <figure className="panel-hero"><MediaImage item={media[0]} /><figcaption>{media[0].title}</figcaption></figure>}
      <section className="panel-section">
        <h3>地点故事</h3>
        <p>{location.story}</p>
      </section>
      {location.works.length > 0 && (
        <section className="panel-section">
          <h3>相关作品</h3>
          <ul className="work-list">{location.works.map((work) => <li key={work}>{work}</li>)}</ul>
        </section>
      )}
      {location.fieldwork.length > 0 && (
        <section className="panel-section">
          <h3>实地调研</h3>
          <ul>{location.fieldwork.map((item) => <li key={item}>{item}</li>)}</ul>
          {media.length > 1 && <div className="panel-thumbs">{media.slice(1, 4).map((item) => <MediaImage key={item.id} item={item} />)}</div>}
        </section>
      )}
      <section className="panel-section panel-sources">
        <h3>资料来源</h3>
        <ol>{sources.map((source) => (
          <li key={source.id}>
            {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : source.title}
            <span>{source.publisher}</span>
          </li>
        ))}</ol>
      </section>
    </aside>
  );
}
