import { useState } from 'react';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import { useCustomization, DEFAULT_CUSTOMIZATION } from '../../../context/CustomizationContext';
import '../css/Contact.css';

const Contact = () => {
  const { config } = useCustomization();
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const contact = config.contact || DEFAULT_CUSTOMIZATION.contact;
  const page = config.contactPage || DEFAULT_CUSTOMIZATION.contactPage;
  const waNumber = contact.whatsappNumber || DEFAULT_CUSTOMIZATION.contact.whatsappNumber;

  const details = [
    { icon: <FaMapMarkerAlt />, label: 'Location', value: contact.location },
    { icon: <FaPhone />, label: 'Phone / WhatsApp', value: contact.phoneDisplay, href: contact.phoneHref },
    { icon: <FaEnvelope />, label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
  ];

  const hours = contact.workingHours?.length
    ? contact.workingHours
    : DEFAULT_CUSTOMIZATION.contact.workingHours;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = `${page.whatsappIntro}\n\n• Name: ${form.name}\n• Phone: ${form.phone}\n• Email: ${form.email || 'N/A'}\n\nEnquiry:\n${form.message}`;
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, '_blank');
    setSubmitted(true);
    setForm({ name: '', phone: '', email: '', message: '' });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section className="contact-section">
      <div className="contact-header">
        <h2 className="contact-title">{page.title}</h2>
        <p className="contact-subtitle">{page.subtitle}</p>
      </div>

      <div className="contact-body">
        <div className="contact-left">
          <h3>Contact Info</h3>
          {details.map((d, i) => (
            <div key={i} className="detail-row">
              <span className="detail-row__icon">{d.icon}</span>
              <span>
                <strong>{d.label}</strong>
                <p>{d.href ? <a href={d.href}>{d.value}</a> : d.value}</p>
              </span>
            </div>
          ))}

          <div className="hours-card">
            <h4>Working Hours</h4>
            {hours.map((h) => <p key={h.day}>{h.day}: {h.time}</p>)}
          </div>

          <div className="delivery-areas">
            <h4>Service Coverage</h4>
            <p>{contact.serviceAreaNote}</p>
          </div>
        </div>

        <div className="contact-right">
          <h3>Send Us a Message</h3>
          {submitted && <p className="success">WhatsApp opened — our team will get back to you shortly.</p>}

          <form onSubmit={handleSubmit} className="contact-form">
            <input name="name" placeholder="Your Name" value={form.name} onChange={handleChange} required />
            <input name="phone" type="tel" placeholder="Phone Number" value={form.phone} onChange={handleChange} required />
            <input name="email" type="email" placeholder="Email Address (optional)" value={form.email} onChange={handleChange} />
            <textarea name="message" placeholder={page.messagePlaceholder} value={form.message} onChange={handleChange} required />
            <button type="submit">{page.formButtonLabel}</button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
