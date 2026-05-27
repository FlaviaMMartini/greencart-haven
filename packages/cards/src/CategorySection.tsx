import React from 'react';

interface Category {
  label: string;
  slug: string;
  img: string;
}

const CATEGORIES: Category[] = [
  {
    label: 'VEGETABLES',
    slug: 'vegetables-and-fruits',
    img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=150&h=150&fit=crop&q=80',
  },
  {
    label: 'FRUITS',
    slug: 'fruits',
    img: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=150&h=150&fit=crop&q=80',
  },
  {
    label: 'DRINKS',
    slug: 'beverages',
    img: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=150&h=150&fit=crop&q=80',
  },
  {
    label: 'FRESH NUTS',
    slug: 'nuts',
    img: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=150&h=150&fit=crop&q=80',
  },
  {
    label: 'FRESH FISH',
    slug: 'seafood',
    img: 'https://images.unsplash.com/photo-1534482421-64566f976cfa?w=150&h=150&fit=crop&q=80',
  },
  {
    label: 'MEAT',
    slug: 'meat',
    img: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=150&h=150&fit=crop&q=80',
  },
];

interface Props {
  selected: string;
  onSelect: (slug: string) => void;
}

const CategorySection: React.FC<Props> = ({ selected, onSelect }) => (
  <section className="cat-section">
    <div className="cat-section__inner">
      <h2 className="cat-section__heading">CATEGORY</h2>
      <div className="cat-section__grid">
        <button
          className={`cat-tile${selected === '' ? ' cat-tile--active' : ''}`}
          onClick={() => onSelect('')}
          aria-pressed={selected === ''}
        >
          <div className="cat-tile__img-wrap cat-tile__img-wrap--all">
            <svg width="52" height="52" viewBox="0 0 52 52" fill="none" aria-hidden="true">
              <circle cx="26" cy="26" r="26" fill="#DEF9EC" />
              <path d="M14 20h24M14 26h24M14 32h24" stroke="#0b6434" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <span className="cat-tile__label">ALL</span>
        </button>

        {CATEGORIES.map((cat) => (
          <button
            key={cat.slug}
            className={`cat-tile${selected === cat.slug ? ' cat-tile--active' : ''}`}
            onClick={() => onSelect(cat.slug)}
            aria-pressed={selected === cat.slug}
          >
            <div className="cat-tile__img-wrap">
              <img
                src={cat.img}
                alt={cat.label}
                className="cat-tile__img"
                width={100}
                height={100}
                loading="lazy"
              />
            </div>
            <span className="cat-tile__label">{cat.label}</span>
          </button>
        ))}
      </div>
      <div className="cat-section__dots" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`cat-dot${i === 0 ? ' cat-dot--active' : ''}`} />
        ))}
      </div>
    </div>
  </section>
);

export default CategorySection;
