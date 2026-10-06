import {
  useEffect,
  useState,
} from "react";

import { WishlistContext } from "./WishlistContextValue";

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const savedWishlist = localStorage.getItem(
        "pechinchas-wishlist"
      );

      return savedWishlist
        ? JSON.parse(savedWishlist)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "pechinchas-wishlist",
      JSON.stringify(wishlistItems)
    );
  }, [wishlistItems]);

  function isInWishlist(productId) {
    return wishlistItems.some(
      (item) => item.product.id === productId
    );
  }

  function addToWishlist(
    product,
    {
      source = "product",
      planned = false,
    } = {}
  ) {
    const existingItem = wishlistItems.find(
      (item) => item.product.id === product.id
    );

    if (existingItem) {
      if (planned && !existingItem.planned) {
        setWishlistItems((current) =>
          current.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  planned: true,
                  source,
                }
              : item
          )
        );

        return {
          success: true,
          message:
            "Produto atualizado como compra planejada.",
        };
      }

      return {
        success: false,
        message:
          "Este produto já está na sua Lista de Desejos.",
      };
    }

    const newItem = {
      product,
      priority: "medium",
      targetPrice: "",
      planned,
      source,
      addedAt: new Date().toISOString(),
    };

    setWishlistItems((current) => [
      ...current,
      newItem,
    ]);

    return {
      success: true,
      message:
        planned
          ? "Produto salvo como compra planejada."
          : "Produto salvo na Lista de Desejos.",
    };
  }

  function removeFromWishlist(productId) {
    setWishlistItems((current) =>
      current.filter(
        (item) => item.product.id !== productId
      )
    );
  }

  function updateWishlistItem(
    productId,
    updates
  ) {
    setWishlistItems((current) =>
      current.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              ...updates,
            }
          : item
      )
    );
  }

  function clearWishlist() {
    setWishlistItems([]);
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        updateWishlistItem,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
