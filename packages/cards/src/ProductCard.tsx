import React, { memo, useCallback } from 'react';
import { useAppDispatch } from 'shell/hooks';
import { addToCart } from 'shell/cartSlice';
import type { Product } from './types';

interface Props {
  product: Product;
  isLoading?: boolean;
}

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="product-card__rating" aria-label={`Rating: ${rating.toFixed(1)} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <span
        key={star}
        className={`product-card__star ${star <= Math.round(rating) ? 'product-card__star--filled' : ''}`}
        aria-hidden="true"
      >
        ★
      </span>
    ))}
    <span className="product-card__rating-value">{rating.toFixed(1)}</span>
  </div>
);

const ProductCardSkeleton: React.FC = () => (
  <article className="product-card product-card--skeleton" aria-busy="true" aria-label="Loading product">
    <div className="product-card__img-wrapper skeleton-box" />
    <div className="product-card__body">
      <div className="skeleton-line skeleton-line--title" />
      <div className="skeleton-line skeleton-line--price" />
      <div className="skeleton-line skeleton-line--btn" />
    </div>
  </article>
);

const ProductCard: React.FC<Props> = ({ product, isLoading = false }) => {
  const dispatch = useAppDispatch();

  const handleAddToCart = useCallback(() => {
    dispatch(
      addToCart({
        id: product.id,
        name: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
      })
    );
  }, [dispatch, product]);

  if (isLoading) return <ProductCardSkeleton />;

  return (
    <article className="product-card">
      <div className="product-card__img-wrapper">
        <img
          src={product.thumbnail}
          alt={product.title}
          width={213}
          height={161}
          loading="lazy"
          className="product-card__img"
        />
      </div>
      <div className="product-card__body">
        <h2 className="product-card__title">{product.title}</h2>
        <StarRating rating={product.rating} />
        <p className="product-card__price">${product.price.toFixed(2)}</p>
        <button
          className="product-card__btn"
          onClick={handleAddToCart}
          aria-label={`Add ${product.title} to cart`}
        >
          Add to Cart
        </button>
      </div>
    </article>
  );
};

export { ProductCardSkeleton };
export default memo(ProductCard);
