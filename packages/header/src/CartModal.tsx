import React, { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from 'shell/hooks';
import { removeFromCart, clearCart, selectTotalPrice } from 'shell/cartSlice';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CartModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const total = useAppSelector(selectTotalPrice);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  return (
    <div
      className={`cart-modal-overlay ${isOpen ? 'cart-modal-overlay--open' : ''}`}
      onClick={onClose}
      aria-hidden={!isOpen}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className={`cart-modal ${isOpen ? 'cart-modal--open' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-modal__header">
          <h2 className="cart-modal__title">Your Cart</h2>
          <button
            className="cart-modal__close"
            onClick={onClose}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <p className="cart-modal__empty">Your cart is empty.</p>
        ) : (
          <>
            <ul className="cart-modal__list" aria-label="Cart items">
              {items.map((item) => (
                <li key={item.id} className="cart-modal__item">
                  <img
                    src={item.thumbnail}
                    alt={item.name}
                    width={64}
                    height={64}
                    loading="lazy"
                    className="cart-modal__item-img"
                  />
                  <div className="cart-modal__item-info">
                    <span className="cart-modal__item-name">{item.name}</span>
                    <span className="cart-modal__item-price">
                      ${item.price.toFixed(2)} × {item.quantity}
                    </span>
                  </div>
                  <button
                    className="cart-modal__item-remove"
                    onClick={() => dispatch(removeFromCart(item.id))}
                    aria-label={`Remove ${item.name}`}
                  >
                    🗑
                  </button>
                </li>
              ))}
            </ul>
            <div className="cart-modal__footer">
              <span className="cart-modal__total">
                Total: <strong>${total.toFixed(2)}</strong>
              </span>
              <button
                className="cart-modal__clear"
                onClick={() => dispatch(clearCart())}
              >
                Clear Cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default React.memo(CartModal);
