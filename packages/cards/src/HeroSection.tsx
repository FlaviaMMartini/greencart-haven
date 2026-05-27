import React from 'react';

const HeroSection: React.FC = () => (
  <section className="hero-section">
    <div className="hero-section__inner">
      <div className="hero-section__content">
        <p className="hero-section__subtitle">
          WE PROVIDE EXTREMELY CLEAN &amp; ORGANIC PRODUCTS THAT HAVE A HEALTHY LIFESTYLE
        </p>
        <h1 className="hero-section__title">HEALTHY AND FRESH GROCERY</h1>
        <button className="hero-section__btn">LEARN MORE</button>
      </div>
      <div className="hero-section__img-wrap">
        <img
          src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=560&h=420&fit=crop&q=80"
          alt="Fresh grocery products"
          className="hero-section__img"
          width={560}
          height={420}
        />
      </div>
    </div>
  </section>
);

export default HeroSection;
