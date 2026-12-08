
import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);

const createCartItem = (item, restaurantId) => ({
  id: item.id,
  menuName: item.menuName,
  description: item.description,
  category: item.category,
  price: Number(item.price),
  image: item.image,
  isVeg: item.isVeg,
  restaurantId,
  quantity: 1,
});

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("rms-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Pending restaurant switch
  const [pendingItem, setPendingItem] = useState(null);
  const [pendingRestaurantId, setPendingRestaurantId] = useState(null);

  useEffect(() => {
    localStorage.setItem("rms-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Add item to cart
  const addToCart = (item, restaurantId) => {
    const differentRestaurant = cartItems.some(
      (cartItem) => cartItem.restaurantId !== restaurantId
    );

    // If a different restaurant is already in the cart,
    // ask the user before switching.
    if (differentRestaurant) {
      setPendingItem(item);
      setPendingRestaurantId(restaurantId);
      return;
    }

    const existingItem = cartItems.find(
      (cartItem) =>
        cartItem.id === item.id &&
        cartItem.restaurantId === restaurantId
    );

    if (existingItem) {
      setCartItems((prevItems) =>
        prevItems.map((cartItem) =>
          cartItem.id === item.id &&
          cartItem.restaurantId === restaurantId
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      );
    } else {
      setCartItems((prevItems) => [
        ...prevItems,
        createCartItem(item, restaurantId),
      ]);
    }
  };

  // Confirm restaurant switch
  // const confirmRestaurantSwitch = () => {
  //   if (!pendingItem || pendingRestaurantId === null) return;

  //   setCartItems([
  //     createCartItem(pendingItem, pendingRestaurantId),
  //   ]);

  //   setPendingItem(null);
  //   setPendingRestaurantId(null);
  // };

  const confirmRestaurantSwitch = () => {
  if (pendingReorderItems && pendingRestaurantId !== null) {
    setCartItems(pendingReorderItems);

    setPendingReorderItems(null);
    setPendingItem(null);
    setPendingRestaurantId(null);
    return;
  }

  if (!pendingItem || pendingRestaurantId === null) return;

  setCartItems([
    createCartItem(pendingItem, pendingRestaurantId),
  ]);

  setPendingItem(null);
  setPendingRestaurantId(null);
};

  // Cancel restaurant switch
  // const cancelRestaurantSwitch = () => {
  //   setPendingItem(null);
  //   setPendingRestaurantId(null);
  // };

  const cancelRestaurantSwitch = () => {
  setPendingItem(null);
  setPendingReorderItems(null);
  setPendingRestaurantId(null);
};

  // Increase quantity
  const increaseQuantity = (itemId, restaurantId) => {
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId && item.restaurantId === restaurantId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (itemId, restaurantId) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === itemId && item.restaurantId === restaurantId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove item
  const removeFromCart = (itemId, restaurantId) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) =>
          !(item.id === itemId && item.restaurantId === restaurantId)
      )
    );
  };

  // Reorder multiple items from a previous order
const [pendingReorderItems, setPendingReorderItems] = useState(null);

const reorderItems = (orderItems, restaurantId) => {
  const differentRestaurant = cartItems.some(
    (cartItem) => cartItem.restaurantId !== restaurantId
  );

  const itemsToReorder = orderItems.map((item) => ({
    id: item.menuItemId,
    menuName: item.menuName,
    price: Number(item.price),
    quantity: item.quantity,
    restaurantId,
  }));

  if (differentRestaurant) {
    setPendingReorderItems(itemsToReorder);
    setPendingRestaurantId(restaurantId);
    return;
  }

  setCartItems((prevItems) => {
    const updatedItems = [...prevItems];

    itemsToReorder.forEach((newItem) => {
      const existingIndex = updatedItems.findIndex(
        (cartItem) =>
          cartItem.id === newItem.id &&
          cartItem.restaurantId === restaurantId
      );

      if (existingIndex !== -1) {
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity:
            updatedItems[existingIndex].quantity + newItem.quantity,
        };
      } else {
        updatedItems.push(newItem);
      }
    });

    return updatedItems;
  });
};

  // Clear cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Cart count
  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Subtotal
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = {
    cartItems,
    cartCount,
    subtotal,
    addToCart,
    reorderItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    pendingItem,
    pendingReorderItems,
    pendingRestaurantId,
    confirmRestaurantSwitch,
    cancelRestaurantSwitch,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};
