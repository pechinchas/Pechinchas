import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getCatalogProducts } from "../services/catalogService";
import { products as demoProducts } from "../data/products";
import { normalizeProduct } from "../utils/normalizeProduct";

const CatalogContext = createContext(null);

const demoCatalog = demoProducts.map((product) =>
  normalizeProduct({
    ...product,
    source: "demo",
  })
);

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(demoCatalog);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState("demo");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const realProducts = await getCatalogProducts();

      if (realProducts.length > 0) {
        setProducts(realProducts);
        setSource("supabase");
      } else if (
        import.meta.env.DEV ||
        import.meta.env.VITE_USE_DEMO_CATALOG === "true"
      ) {
        setProducts(demoCatalog);
        setSource("demo");
      } else {
        setProducts([]);
        setSource("empty");
      }
    } catch (err) {
      console.error("Erro ao carregar catálogo:", err);

      setError(err.message);

      if (
        import.meta.env.DEV ||
        import.meta.env.VITE_USE_DEMO_CATALOG === "true"
      ) {
        setProducts(demoCatalog);
        setSource("demo");
      } else {
        setProducts([]);
        setSource("error");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await refresh();
    }

    init();

    return () => {
      active = false;
    };
  }, [refresh]);

  const getProductById = useCallback(
    (id) =>
      products.find(
        (product) => Number(product.id) === Number(id)
      ) || null,
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      loading,
      error,
      source,
      refresh,
      getProductById,
    }),
    [
      products,
      loading,
      error,
      source,
      refresh,
      getProductById,
    ]
  );

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCatalog() {
  const context = useContext(CatalogContext);

  if (!context) {
    throw new Error(
      "useCatalog deve ser usado dentro de CatalogProvider."
    );
  }

  return context;
}