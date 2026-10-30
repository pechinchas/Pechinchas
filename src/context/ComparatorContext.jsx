
import { useAuth } from "./useAuth";
import { useNotifications } from "./NotificationContext";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

/* eslint-disable react-refresh/only-export-components */

const ComparatorContext = createContext();

export function ComparatorProvider({ children }) {
  const { user } = useAuth();
  const { logActivity } = useNotifications();

  const comparatorStorageKey =
    `pechinchas-comparator:${user?.id ?? "guest"}`;

  const [selectedProducts, setSelectedProducts] = useState(() => {
    try {
      const saved = localStorage.getItem(comparatorStorageKey);

      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      comparatorStorageKey,
      JSON.stringify(selectedProducts)
    );
  }, [selectedProducts, comparatorStorageKey]);

  function addProduct(product) {
    const alreadySelected = selectedProducts.some(
      (item) => item.id === product.id
    );

    if (alreadySelected) {
      return {
        success: false,
        message: "Este produto já está no comparador.",
      };
    }

    if (selectedProducts.length >= 4) {
      return {
        success: false,
        message: "Você pode comparar no máximo 4 produtos.",
      };
    }

    if (
      selectedProducts.length > 0 &&
      selectedProducts[0].category !== product.category
    ) {
      return {
        success: false,
        message:
          "Escolha produtos da mesma categoria para fazer uma comparação útil.",
      };
    }

    setSelectedProducts((current) => [
      ...current,
      product,
    ]);

    void logActivity({
      action: "comparator_added",
      summary: `Adicionou ao Comparador: ${product.name}`,
      targetPath: "/comparador",
    }).catch(console.error);

    return {
      success: true,
      message: "Produto adicionado ao comparador.",
    };
  }

  function removeProduct(productId) {
    setSelectedProducts((current) =>
      current.filter(
        (product) => product.id !== productId
      )
    );
  }

  function clearComparator() {
    setSelectedProducts([]);
  }

  return (
    <ComparatorContext.Provider
      value={{
        selectedProducts,
        addProduct,
        removeProduct,
        clearComparator,
      }}
    >
      {children}
    </ComparatorContext.Provider>
  );
}

export function useComparator() {
  return useContext(ComparatorContext);
}