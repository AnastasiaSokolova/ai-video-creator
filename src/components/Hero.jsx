import { A } from '../data/content.js';

// Hero: title, intro and buttons on the left, the "theme" line-art film on the right (below on phones)
// (muted, looping; with reduced motion it stays on the still frame)
export default function Hero({ t }) {
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <section className="hero-band" aria-labelledby="hero-title">
      <div className="hero wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span aria-hidden="true" />{t.heroEyebrow}</p>
          <h1 id="hero-title" className="grotesk">{t.heroTitle1}<br />{t.heroT2a}<em>{t.heroT2b}</em>.</h1>
          <p className="hero-sub">{t.heroSub}</p>
          <div className="hero-ctas">
            <a href="#work" className="btn btn-solid">{t.ctaWork}<span aria-hidden="true">↓</span></a>
            <a href="#contact" className="btn btn-outline">{t.ctaStart}<span aria-hidden="true">→</span></a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <video src={A + 'video/theme.mp4'} poster={A + 'poster-hero-theme.jpg'} muted loop playsInline autoPlay={!still} preload="auto" tabIndex={-1} />
        </div>
      </div>
    </section>
  );
}
