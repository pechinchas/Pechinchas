import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ComparatorContext = createContext();

export function ComparatorProvider({ children }) {
  const [selectedProducts, setSelectedProducts] = useState(() => {
    const savedProducts =
      localStorage.getItem("pechinchas-comparator");

    return savedProducts
      ? JSON.parse(savedProducts)
      : [];
  });

  useEffect(() => {
    localStorage.setItem(
      "pechinchas-comparator",
      JSON.stringify(selectedProducts)
    );
  }, [selectedProducts]);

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