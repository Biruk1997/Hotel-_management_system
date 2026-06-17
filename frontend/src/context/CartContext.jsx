// CartContext.jsx — Global food cart state for menu orders

import { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]); // [{ menu_item_id, name, price, quantity }]

  // Add item to cart or increase quantity if already exists
  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.menu_item_id === item.menu_item_id);
      if (existing) {
        return prev.map(i =>
          i.menu_item_id === item.menu_item_id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Remove one quantity or remove item entirely
  const removeFromCart = (menu_item_id) => {
    setCart(prev => {
      const existing = prev.find(i => i.menu_item_id === menu_item_id);
      if (existing.quantity === 1) {
        return prev.filter(i => i.menu_item_id !== menu_item_id);
      }
      return prev.map(i =>
        i.menu_item_id === menu_item_id
          ? { ...i, quantity: i.quantity - 1 }
          : i
      );
    });
  };

  // Clear cart after order is placed
  const clearCart = () => setCart([]);

  // Total price of all items in cart
  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  // Total number of items in cart (for badge on cart icon)
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

// Custom hook — use this in any component
export const useCart = () => useContext(CartContext);