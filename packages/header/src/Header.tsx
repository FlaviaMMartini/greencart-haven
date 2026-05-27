import React, { useState, useCallback } from 'react';
import { useAppSelector } from 'shell/hooks';
import { selectTotalItems } from 'shell/cartSlice';
import CartModal from './CartModal';
import './header.css';

const NAV_LINKS = ['Home', 'About', 'Service', 'Product', 'Contact'] as const;

const Header: React.FC = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const totalItems = useAppSelector(selectTotalItems);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((prev) => !prev), []);

  return (
    <>
      <header className="site-header" style={{ boxShadow: '0px 4px 4px 0px rgba(0,0,0,0.25)' }}>
        <div className="site-header__inner">
          <a href="/" className="site-header__logo" aria-label="GreenCart Haven Home">
            <svg width="86" height="40" viewBox="0 0 86 40" fill="none" aria-hidden="true">
              <rect width="86" height="40" rx="5" fill="#0b6434" />
              <text x="43" y="26" textAnchor="middle" fill="#fff" fontSize="14" fontFamily="Montserrat,sans-serif" fontWeight="700">
                GreenCart
              </text>
            </svg>
          </a>

          <nav className="site-header__nav" aria-label="Main navigation">
            <ul className="site-header__nav-list" role="list">
              {NAV_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href={`/${link.toLowerCase() === 'home' ? '' : link.toLowerCase()}`}
                    className="site-header__nav-link"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-header__actions">
            <button className="site-header__user-btn" aria-label="User account">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <circle cx="20" cy="20" r="20" fill="#f2f2f2" />
                <circle cx="20" cy="16" r="5" stroke="#0b6434" strokeWidth="1.8" fill="none" />
                <path d="M10 32c0-5.523 4.477-10 10-10s10 4.477 10 10" stroke="#0b6434" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              </svg>
            </button>

            <button
              className="site-header__cart-btn"
              onClick={openCart}
              aria-label={`Open cart, ${totalItems} item${totalItems !== 1 ? 's' : ''}`}
            >
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <circle cx="20" cy="20" r="20" fill="#f2f2f2" />
                <path d="M12 14h2l2.5 10h9l2-7H15" stroke="#0b6434" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <circle cx="18" cy="26" r="1.2" fill="#0b6434" />
                <circle cx="25" cy="26" r="1.2" fill="#0b6434" />
              </svg>
              {totalItems > 0 && (
                <span className="site-header__cart-badge" aria-hidden="true">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              className="site-header__hamburger"
              onClick={toggleMenu}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="site-header__mobile-nav" aria-label="Mobile navigation">
            <ul role="list">
              {NAV_LINKS.map((link) => (
                <li key={link}>
                  <a
                    href={`/${link.toLowerCase() === 'home' ? '' : link.toLowerCase()}`}
                    className="site-header__nav-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <CartModal isOpen={cartOpen} onClose={closeCart} />
    </>
  );
};

export default Header;
