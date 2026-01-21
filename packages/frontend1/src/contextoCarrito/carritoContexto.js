import { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Cargar carrito desde localStorage al iniciar y normalizar cantidades
  useEffect(() => {
    const savedCart = localStorage.getItem('tienda-sol-cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        const normalized = parsed.map(item => {
          const stock = typeof item.stock === 'number' ? item.stock : Infinity;
          const qty = Math.max(1, Math.min(item.quantity || 1, stock));
          return { ...item, quantity: qty, stock };
        });
        setCartItems(normalized);
      } catch (error) {
        console.error('Error al cargar el carrito:', error);
      }
    }
  }, []);

  // Guardar carrito en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('tienda-sol-cart', JSON.stringify(cartItems));
  }, [cartItems]);

  
  // Devuelve la cantidad del producto en el carrito para el usuario actual
  const getQuantityInCart = (productId) => {
    const item = cartItems.find(i => i._id === productId);
    return item ? item.quantity : 0;
  };
  
  // Añadir producto respetando stock (stock puede venir en productToAdd.stock)
  const addProductToCart = (productToAdd, quantity = 1) => {
    setCartItems(currentItems => {
      const existingItem = currentItems.find(item => item._id === productToAdd._id);

      const stock = typeof productToAdd.stock === 'number'
        ? productToAdd.stock
        : (existingItem && typeof existingItem.stock === 'number' ? existingItem.stock : Infinity);

      const existingQty = existingItem ? existingItem.quantity : 0;
      const maxCanAdd = Math.max(0, stock - existingQty);
      const toAdd = Math.min(quantity, maxCanAdd);

      if (toAdd <= 0) {
        // No hay stock disponible para este usuario
        return currentItems;
      }

      if (existingItem) {
        return currentItems.map(item =>
          item._id === productToAdd._id
            ? { ...item, quantity: item.quantity + toAdd, stock }
            : item
        );
      } else {
        return [...currentItems, { ...productToAdd, quantity: toAdd, stock }];
      }
    });
  };

  const removeProductFromCart = (productId) => {
    setCartItems(currentItems => {
      return currentItems.filter(item => item._id !== productId);
    });
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeProductFromCart(productId);
      return;
    }
    
setCartItems(currentItems => {
      return currentItems.map(item => {
        if (item._id !== productId) return item;
        const stock = typeof item.stock === 'number' ? item.stock : Infinity;
        const qty = Math.min(newQuantity, stock);
        return { ...item, quantity: qty };
      });
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addProductToCart,
      removeProductFromCart,
      updateQuantity,
      clearCart,
      getQuantityInCart
    }}>
      {children}
    </CartContext.Provider>
  );
};