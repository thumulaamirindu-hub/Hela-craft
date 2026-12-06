import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'hela_cart_v1';

const readStoredCart = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — cart stays in memory */
    }
  }, [items]);

  const addItem = (product, quantity = 1) => {
    const max = Number(product.stock ?? 99);
    setItems((current) => {
      const existing = current.find((item) => item.product_id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, max) }
            : item
        );
      }
      return [
        ...current,
        {
          product_id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images?.[0] || '',
          artisan_name: product.artisan_name,
          stock: max,
          quantity: Math.min(quantity, max),
        },
      ];
    });
  };

  const removeItem = (productId) =>
    setItems((current) => current.filter((item) => item.product_id !== productId));

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    setItems((current) =>
      current.map((item) =>
        item.product_id === productId
          ? { ...item, quantity: Math.min(quantity, item.stock || 99) }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const value = useMemo(() => {
    const cartCount = items.reduce((total, item) => total + item.quantity, 0);
    const cartTotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
    return { items, addItem, removeItem, updateQuantity, clearCart, cartCount, cartTotal };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}