import React from 'react';
import './footer.css';

const SECTIONS = [
  {
    title: 'ABOUT',
    links: ['Who we are?', 'Privacy Policy'],
  },
  {
    title: 'HELP',
    links: ['Support', 'Help Center'],
  },
  {
    title: 'CONTACT',
    links: ['Terms & Condition', 'Return & Exchange Policy'],
  },
  {
    title: 'FOLLOW US',
    links: ['Facebook', 'Instagram'],
  },
] as const;

const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          {SECTIONS.map((section) => (
            <div key={section.title} className="site-footer__section">
              <h3 className="site-footer__heading">{section.title}</h3>
              <ul className="site-footer__list" role="list">
                {section.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="site-footer__link">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="site-footer__bottom">
          <p>© {new Date().getFullYear()} GreenCart Haven. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
