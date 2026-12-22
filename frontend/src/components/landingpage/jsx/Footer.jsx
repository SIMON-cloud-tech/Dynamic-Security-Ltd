import { Link } from 'react-router-dom';
import { useCustomization } from '../../../context/CustomizationContext';
import '../css/Footer.css';

const Footer = () => {
  const { config } = useCustomization();

  const brand = config?.brand || {};
  const contact = config?.contact || {};
  const story = config?.story || {};

  const companyName = brand.name || 'Dynamic Shield Technologies Ltd';
  const tagline =
    brand.tagline ||
    story.heroSubtitle ||
    'Trusted Security & Smart Automation Solutions';
  const badge = brand.badge || '#BESTINCLASS';

  const phoneDisplay = contact.phoneDisplay || config?.phoneNumber || '0789 679 161';
  const rawPhone = (contact.whatsappNumber || phoneDisplay || '254789679161').replace(/\D/g, '');
  const phoneHref = contact.phoneHref || `tel:+${rawPhone}`;
  const email = contact.email || 'info@dynamicshield.co.ke';
  const location = contact.location || 'Nairobi, Kenya';
  const serviceAreaNote =
    contact.serviceAreaNote ||
    'Installations & support across Nairobi and countrywide on request.';

  const workingHours =
    Array.isArray(contact.workingHours) && contact.workingHours.length
      ? contact.workingHours
      : [
          { day: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
          { day: 'Saturday', time: '9:00 AM – 4:00 PM' },
          { day: 'Sunday', time: 'Closed' },
        ];

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-top">
          {/* BRAND */}
          <div>
            <h2 className="footer-title main">{companyName}</h2>
            <p className="footer-text">{tagline}</p>
            <p className="footer-text">{serviceAreaNote}</p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h2 className="footer-title small">Quick Links</h2>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About us</Link></li>
              <li><Link to="/products">Solutions</Link></li>
              <li><Link to="/blogs">Blogs</Link></li>
              <li><Link to="/contact">Contact us</Link></li>
            </ul>
          </div>

          {/* HOURS + ADDRESS + CONTACT */}
          <div>
            <h2 className="footer-title small">Working Hours</h2>
            <div className="footer-hours">
              {workingHours.map((item, idx) => (
                <p key={`${item.day}-${idx}`}>
                  {item.day}: {item.time}
                </p>
              ))}
            </div>

            <div className="footer-location">
              <h2 className="footer-title small">Address</h2>
              <p>{location}</p>
              <p>{brand.shortName || 'Dynamic Shield'}</p>
            </div>

            <div className="footer-location">
              <h2 className="footer-title small">Contact Us</h2>
              <p>📞 <a href={phoneHref}>{phoneDisplay}</a></p>
              <p>✉️ <a href={`mailto:${email}`}>{email}</a></p>
            </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {companyName}. All Rights Reserved.</p>
          <p>
            {badge}{' '}
            <Link to="/admin" className="admin-sun-icon" aria-label="Admin login">
              🛡️
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
