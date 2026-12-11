import { useRef, useState } from 'react';
import { A, PROJECTS } from '../data/content.js';
import { safePlay } from '../hooks/media.js';

const FILTERS = [['all', 'fAll'], ['video', 'fVideo'], ['campaign', 'fCampaign'], ['photo', 'fPhoto'], ['ugc', 'fUgc']];

const counts = { all: PROJECTS.length, campaign: 0, photo: 0, video: 0, ugc: 0 };
PROJECTS.forEach((p) => p.tags.forEach((tag) => { counts[tag]++; }));

// "Haircare campaign · 3 photos + film" or "Fragrance film · 0:21"
export function cardMeta(p, t, lang) {
  const n = p.photos.length, v = p.videos.length;
  const parts = [p.type[lang]];
  if (n) parts.push(t.photos(n) + (v ? ' + ' + t.film : ''));
  else if (v) parts.push(p.videos[0].dur);
  return parts.join(' · ');
}

// Opens on a single tap on phones. iPhone Safari can swallow the first tap on a card in a
// scroll-snapping carousel (it's spent stopping the snap/momentum), so a finger lifted without
// moving opens the project straight away; a swipe still just scrolls. Mouse and keyboard use onClick.
function useTap(action) {
  const start = useRef(null);
  return {
    onTouchStart: (e) => { const p = e.touches[0]; start.current = { x: p.clientX, y: p.clientY, at: Date.now() }; },
    onTouchMove: (e) => {
      const s = start.current, p = e.touches[0];
      if (s && (Math.abs(p.clientX - s.x) > 10 || Math.abs(p.clientY - s.y) > 10)) start.current = null;
    },
    onTouchEnd: (e) => {
      const s = start.current;
      start.current = null;
      if (!s || Date.now() - s.at > 700) return;
      e.preventDefault(); // stops the follow-up click, so it doesn't open twice
      action();
    },
    onClick: action
  };
}

function Card({ p, i, t, lang, onOpen, eager }) {
  const tap = useTap(() => onOpen(p.id));
  // Hovering a card with a mouse plays its film (muted, from the start); leaving pauses it.
  // Touch screens never fire these, so phones just show the cover.
  const vRef = useRef(null);
  const film = p.videos[0];
  const hover = film ? {
    onMouseEnter: () => { const v = vRef.current; if (v) { v.currentTime = 0; safePlay(v); } },
    onMouseLeave: () => { const v = vRef.current; if (v) v.pause(); }
  } : {};
  const meta = cardMeta(p, t, lang);
  const badge = p.kind === 'campaign' ? t.badgeCampaign : p.kind === 'photo' ? t.badgePhoto : '▶ ' + t.badgeVideo;
  return (
    // Editorial "slide" card; layouts alternate (title above / below the picture), some get a wine dot
    <button type="button" className={`card ${i % 2 ? 'card--b' : 'card--a'}`} {...tap} {...hover} aria-label={`${t.open}: ${p.title[lang]}, ${meta}`}>
      <span className="card-kicker mono">{badge}</span>
      <span aria-hidden="true" className="card-num">{i + 1}.</span>
      <span className="card-title">{p.title[lang]}</span>
      <span className="card-cover">
        <img src={A + p.cover + '.jpg'} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: p.pos }} />
        {film && <video ref={vRef} className="card-video" src={film.src} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />}
        {i % 3 === 2 && <span aria-hidden="true" className="card-dot" />}
      </span>
      <span className="card-meta">{meta}</span>
    </button>
  );
}

export default function Work({ t, lang, onOpen }) {
  const [filter, setFilter] = useState('all');
  const scRef = useRef(null);

  // All projects, always (the selected ones come first — see FEATURED in content.js)
  const items = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.tags.includes(filter));
  // A new filter starts the phone slider from its first card
  const pickFilter = (f) => { setFilter(f); if (scRef.current) scRef.current.scrollLeft = 0; };

  return (
    <section id="work" className="work wrap" aria-labelledby="work-title">
      <div className="work-head">
        <div className="work-intro">
          <h2 id="work-title" className="grotesk display">{t.workT1}{t.workT2 && <> <em>{t.workT2}</em></>}</h2>
          <p>{t.workIntro}</p>
        </div>
        <div role="group" aria-label={t.filterLabel} className="filters">
          {FILTERS.filter(([k]) => counts[k] > 0).map(([k, label]) => (
            <button key={k} type="button" className="filter" aria-pressed={filter === k} onClick={() => pickFilter(k)}>
              <span aria-hidden="true" className="filter-dot" />{t[label]}<span className="mono filter-count">{counts[k]}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={scRef} className="carousel" role="region" aria-roledescription="carousel" aria-label={t.workTitle}>
        {items.map((p, i) => <Card key={p.id} p={p} i={i} t={t} lang={lang} onOpen={onOpen} eager={i < 3} />)}
      </div>
    </section>
  );
}
