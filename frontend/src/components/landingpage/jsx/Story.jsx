import { useEffect, useRef } from 'react';
import { useCustomization, DEFAULT_CUSTOMIZATION } from '../../../context/CustomizationContext';
import '../css/Story.css';

const Story = () => {
  const { config } = useCustomization();
  const sectionRef = useRef(null);

  const story = config.story || DEFAULT_CUSTOMIZATION.story;
  const brandName = config.brand?.name || DEFAULT_CUSTOMIZATION.brand.name;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('mvv-visible');
        });
      },
      { threshold: 0.1 }
    );

    const cards = document.querySelectorAll('.mvv-card');
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero-overlay">
          <h1>{story.heroTitle}</h1>
          <p>{story.heroSubtitle}</p>
        </div>
      </section>

      <section className="about-content">
        <div className="about-image">
          <img
            src={story.imageUrl}
            alt={brandName}
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="about-text">
          <h2>{story.heading}</h2>
          {(story.paragraphs || []).map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
          {story.tagline && <p className="tagline">{story.tagline}</p>}
        </div>
      </section>

      <section className="about-mvv" ref={sectionRef}>
        <div className="mvv-card">
          <h3>Mission</h3>
          <p>{story.mission}</p>
        </div>
        <div className="mvv-card">
          <h3>Vision</h3>
          <p>{story.vision}</p>
        </div>
        <div className="mvv-card">
          <h3>Core Values</h3>
          <ul>
            {(story.coreValues || []).map((val, idx) => (
              <li key={idx}>{val}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default Story;
