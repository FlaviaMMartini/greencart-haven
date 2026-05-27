import React, { memo } from 'react';
import { useCategories } from './hooks/useProducts';

interface Props {
  selected: string;
  onChange: (category: string) => void;
}

const formatSlug = (slug: string) =>
  slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const CategoryFilter: React.FC<Props> = ({ selected, onChange }) => {
  const { data: categories, isLoading } = useCategories();

  if (isLoading) {
    return (
      <div className="category-filter" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="category-filter__chip skeleton-box" style={{ width: 80 }} />
        ))}
      </div>
    );
  }

  return (
    <nav className="category-filter" aria-label="Product categories">
      <button
        className={`category-filter__chip ${selected === '' ? 'category-filter__chip--active' : ''}`}
        onClick={() => onChange('')}
      >
        All
      </button>
      {categories?.map((cat) => (
        <button
          key={cat}
          className={`category-filter__chip ${selected === cat ? 'category-filter__chip--active' : ''}`}
          onClick={() => onChange(cat)}
          aria-pressed={selected === cat}
        >
          {formatSlug(cat)}
        </button>
      ))}
    </nav>
  );
};

export default memo(CategoryFilter);
