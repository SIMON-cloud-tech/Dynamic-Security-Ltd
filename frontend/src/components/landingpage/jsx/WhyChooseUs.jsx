import { useEffect, useRef } from 'react';
import { FaShieldAlt, FaBolt, FaTools, FaCrown } from 'react-icons/fa';
import { useCustomization, DEFAULT_CUSTOMIZATION } from '../../../context/CustomizationContext';
import '../css/WhyChooseUs.css';

const ICON_MAP = {
  shield: <FaShieldAlt />,
  bolt: <FaBolt />,
  tools: <FaTools />,
  crown: <FaCrown />,
};

const WhyChooseUs = () => {
  const { config } = useCustomization();
  const gridRef = useRef(null);

  const section = config.whyChooseUs || DEFAULT_CUSTOMIZATION.whyChooseUs;
  const cards = section.cards?.length ? section.cards : DEFAULT_CUSTOMIZATION.whyChooseUs.cards;

  useEffect(() => {
    if (!gridRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.dataset.visible = 'true';
      }),
      { threshold: 0.15 }
    );
    gridRef.current.querySelectorAll('.why-card').forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [cards.length]);

  return (
    <section className="why-section">
      <h4 className="why-eyebrow">{section.eyebrow}</h4>
      <h1 className="why-title">{section.title}</h1>
      <div className="why-grid" ref={gridRef}>
        {cards.map((c, i) => (
          <div key={c.title || i} className="why-card" style={{ '--delay': `${i * 110}ms` }}>
            <div className="why-card__icon">{ICON_MAP[c.iconKey] || <FaShieldAlt />}</div>
            <h3 className="why-card__title">{c.title}</h3>
            <p className="why-card__desc">{c.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhyChooseUs;
