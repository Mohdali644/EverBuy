import { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('everbuy_manifest');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartIconRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('everbuy_manifest', JSON.stringify(cart));
  }, [cart]);

  const showToast = useCallback((message, type = 'success') => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `fixed bottom-8 right-8 bg-[#131a22] text-white p-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold border-l-4 translate-x-[120%] transition-transform duration-300 z-[999999] ${
      type === 'success' ? 'border-[#10b981]' : 'border-[#ef4444]'
    }`;
    toast.innerHTML = `<i class="fa-solid ${
      type === 'success' ? 'fa-circle-check text-[#10b981]' : 'fa-circle-xmark text-[#ef4444]'
    } text-lg"></i> <span></span>`;
    toast.querySelector('span').textContent = message;

    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0)';
    });
    setTimeout(() => {
      toast.style.transform = 'translateX(120%)';
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  }, []);

  const addToCart = useCallback(
    (product) => {
      setCart((prev) => {
        const existingItemIndex = prev.findIndex((item) => item.title === product.title);

        if (existingItemIndex >= 0) {
          const newCart = [...prev];
          const currentQty = newCart[existingItemIndex].quantity || 1;
          newCart[existingItemIndex] = {
            ...newCart[existingItemIndex],
            quantity: currentQty + 1,
          };
          return newCart;
        }
        return [...prev, { ...product, quantity: 1 }];
      });
      showToast(`${product.title} added to your manifest!`, 'success');
    },
    [showToast]
  );

  const removeFromCart = useCallback((indexToRemove) => {
    setCart((prev) => prev.filter((_, index) => index !== indexToRemove));
  }, []);

  const updateQuantity = useCallback((index, amount) => {
    setCart((prevCart) =>
      prevCart.map((item, idx) =>
        idx === index
          ? { ...item, quantity: Math.max(1, (item.quantity || 1) + amount) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + item.price * (item.quantity || 1), 0),
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((count, item) => count + (item.quantity || 1), 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      setCart,
      clearCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      cartTotal,
      cartCount,
      isCartOpen,
      setIsCartOpen,
      cartIconRef,
      showToast,
    }),
    [cart, clearCart, addToCart, removeFromCart, updateQuantity, cartTotal, cartCount, isCartOpen, showToast]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};