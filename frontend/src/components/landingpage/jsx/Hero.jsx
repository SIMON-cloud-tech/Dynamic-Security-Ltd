import { memo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomization, DEFAULT_CUSTOMIZATION } from '../../../context/CustomizationContext';
import '../css/Hero.css';

const Hero = () => {
  const { config } = useCustomization();
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const hero = config.hero || DEFAULT_CUSTOMIZATION.hero;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.muted = true;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [hero.videoUrl]);

  return (
    <section className="hero">
      <video
        ref={videoRef}
        className="hero-video"
        src={hero.videoUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-blur" aria-hidden="true" />

      <div className="hero-content">
        <h1 className="hero-title">
          {hero.title} {hero.highlightText && <span className="highlight">{hero.highlightText}</span>}
        </h1>

        <p className="hero-subtitle">{hero.subtitle}</p>

        {hero.marketingStrip && <p className="marketing-strip">{hero.marketingStrip}</p>}

        <div className="hero-cta">
          <button className="btn btn-primary" onClick={() => navigate(hero.ctaPath || '/collections/cctv')}>
            {hero.ctaLabel || 'Explore Solutions →'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default memo(Hero);
