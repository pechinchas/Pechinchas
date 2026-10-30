
import { useAuth } from "./useAuth";
import { useNotifications } from "./NotificationContext";

import {
  useEffect,
  useState,
} from "react";

import { WishlistContext } from "./WishlistContextValue";

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { logActivity } = useNotifications();

  const wishlistStorageKey =
    `pechinchas-wishlist:${user?.id ?? "guest"}`;

  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem(
        wishlistStorageKey
      );

      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      wishlistStorageKey,
      JSON.stringify(wishlistItems)
    );
  }, [wishlistItems, wishlistStorageKey]);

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

        void logActivity({
          action: "wishlist_added",
          summary:
            `Salvou na Lista de Desejos: ${product.name}`,
          targetPath: `/produto/${product.id}`,
        }).catch(console.error);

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

    void logActivity({
      action: "wishlist_added",
      summary:
        `Salvou na Lista de Desejos: ${product.name}`,
      targetPath: `/produto/${product.id}`,
    }).catch(console.error);

    return {
      success: true,
      message: planned
        ? "Produto salvo como compra planejada."
        : "Produto salvo na Lista de Desejos.",
    };
  }

  function removeFromWishlist(productId) {
    const removedItem = wishlistItems.find(
      (item) => item.product.id === productId
    );

    setWishlistItems((current) =>
      current.filter(
        (item) => item.product.id !== productId
      )
    );

    if (removedItem) {
      void logActivity({
        action: "wishlist_removed",
        summary:
          `Removeu da Lista de Desejos: ${removedItem.product.name}`,
        targetPath: "/lista-de-desejos",
      }).catch(console.error);
    }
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
