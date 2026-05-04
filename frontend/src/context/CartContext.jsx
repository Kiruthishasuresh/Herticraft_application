import { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [totalItems, setTotalItems] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const { user } = useAuth();

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await cartAPI.get();
      setCart(res.data.cart);
      setTotalItems(res.data.totalItems);
      setTotalPrice(res.data.totalPrice);
    } catch (err) { console.error('Cart fetch error:', err); }
  };

  useEffect(() => { fetchCart(); }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await cartAPI.add(productId, quantity);
    await fetchCart();
    return res.data;
  };

  const updateItem = async (productId, quantity) => {
    await cartAPI.update(productId, quantity);
    await fetchCart();
  };

  const removeItem = async (productId) => {
    await cartAPI.remove(productId);
    await fetchCart();
  };

  const clearCart = async () => {
    await cartAPI.clear();
    setCart({ items: [] });
    setTotalItems(0);
    setTotalPrice(0);
  };

  return (
    <CartContext.Provider value={{ cart, totalItems, totalPrice, addToCart, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};
