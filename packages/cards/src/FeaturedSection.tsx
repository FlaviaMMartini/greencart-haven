import React from 'react';

const FeaturedSection: React.FC = () => (
  <section className="featured-section">
    <div className="featured-section__inner">
      <h2 className="featured-section__heading">FEATURED PRODUCTS</h2>
      <div className="featured-section__grid">
        {/* Left — large vegetables banner */}
        <div className="featured-banner featured-banner--veg">
          <div className="featured-banner__content">
            <p className="featured-banner__eyebrow">FRESH VEGETABLES</p>
            <h3 className="featured-banner__title">BIG SALE</h3>
          </div>
          <img
            src="https://images.unsplash.com/photo-1597362925123-77861d3fbac7?w=380&h=300&fit=crop&q=80"
            alt="Fresh vegetables big sale"
            className="featured-banner__img"
            loading="lazy"
          />
        </div>

        {/* Right column — fruit banner + discount banner */}
        <div className="featured-section__right">
          <div className="featured-banner featured-banner--fruit">
            <div className="featured-banner__content">
              <p className="featured-banner__eyebrow">FRESH FRUIT</p>
              <h3 className="featured-banner__title">SUPER SALE</h3>
              <button className="featured-banner__btn">SHOP NOW</button>
            </div>
            <img
              src="https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=280&h=180&fit=crop&q=80"
              alt="Fresh fruit super sale"
              className="featured-banner__img"
              loading="lazy"
            />
          </div>

          <div className="featured-banner featured-banner--discount">
            <div className="featured-banner__content">
              <p className="featured-banner__eyebrow">UP TO</p>
              <h3 className="featured-banner__title">
                <span className="featured-banner__pct">20%</span>
                <br />DISCOUNT
              </h3>
            </div>
            <img
              src="https://images.unsplash.com/photo-1622597467836-f3e65d1a0bed?w=280&h=160&fit=crop&q=80"
              alt="Up to 20% discount"
              className="featured-banner__img"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default FeaturedSection;
