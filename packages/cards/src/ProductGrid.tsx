import React, { useEffect, useRef, useCallback, memo } from 'react';
import { useProducts } from './hooks/useProducts';
import ProductCard, { ProductCardSkeleton } from './ProductCard';

interface Props {
  category: string;
}

const ProductGrid: React.FC<Props> = ({ category }) => {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useProducts(category || undefined);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [handleObserver]);

  const allProducts = data?.pages.flatMap((page) => page.products) ?? [];

  return (
    <section aria-label="Products">
      <div className="product-grid">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : allProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
        {isFetchingNextPage &&
          Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={`more-${i}`} />)}
      </div>
      <div ref={sentinelRef} className="product-grid__sentinel" aria-hidden="true" />
    </section>
  );
};

export default memo(ProductGrid);
