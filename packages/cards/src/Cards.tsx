import React, { useState } from 'react';
import ProductGrid from './ProductGrid';
import CategoryFilter from './CategoryFilter';
import './cards.css';

const Cards: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('');

  return (
    <section className="cards-section">
      <div className="cards-section__inner">
        <h1 className="cards-section__heading">Fresh Picks</h1>
        <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />
        <ProductGrid category={selectedCategory} />
      </div>
    </section>
  );
};

export default Cards;
