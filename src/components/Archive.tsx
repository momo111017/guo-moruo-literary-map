import { useEffect, useState } from 'react';
import type { ArchiveItem } from '../content/types';

export function Archive({ items }: { items: ArchiveItem[] }) {
  const [openItem, setOpenItem] = useState<ArchiveItem | null>(null);

  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenItem(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, []);

  return (
    <section id="archive" className="archive-section section-wrap" aria-labelledby="archive-title">
      <header className="section-header">
        <div><span className="eyebrow">FIELD NOTES / 实践档案</span><h2 id="archive-title">我们怎样抵达这些材料</h2></div>
        <p>照片和采访摘录来自四川大学暑期社会实践团队。它们记录调研过程，也保留“哪里是展陈解释、哪里有文字史料可核”的边界。</p>
      </header>
      <div className="archive-grid">
        {items.map((item, index) => item.kind === 'photo' ? (
          <button type="button" className={`archive-photo archive-photo--${index % 3}`} key={item.id} onClick={() => setOpenItem(item)}>
            <img src={item.mediaPath} alt={item.alt ?? item.title} />
            <span><small>现场记录 {String(index + 1).padStart(2, '0')}</small>{item.title}</span>
          </button>
        ) : (
          <blockquote className="archive-quote" key={item.id}>
            <p>“{item.text}”</p>
            <cite>{item.title} · 讲解员采访摘录</cite>
          </blockquote>
        ))}
      </div>
      {openItem && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={openItem.title} onClick={() => setOpenItem(null)}>
          <div className="lightbox__inner" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setOpenItem(null)}>关闭</button>
            <img src={openItem.mediaPath} alt={openItem.alt ?? openItem.title} />
            <p>{openItem.title}</p>
          </div>
        </div>
      )}
    </section>
  );
}
