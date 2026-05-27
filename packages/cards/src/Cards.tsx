import React, { useState } from 'react';
import ProductGrid from './ProductGrid';
import HeroSection from './HeroSection';
import CategorySection from './CategorySection';
import FeaturedSection from './FeaturedSection';
import './cards.css';

const Cards: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <>
      <HeroSection />
      <CategorySection selected={selectedCategory} onSelect={setSelectedCategory} />
      <FeaturedSection />
      <section className="cards-section">
        <div className="cards-section__inner">
          <h2 className="cards-section__heading">ALL PRODUCTS</h2>
          <ProductGrid category={selectedCategory} />
        </div>
      </section>
    </>
  );
};

export default Cards;
