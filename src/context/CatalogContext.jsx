import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getCatalogProducts } from "../services/catalogService";
import { supabase } from "../services/supabase";
import { products as demoProducts } from "../data/products";
import { normalizeProduct } from "../utils/normalizeProduct";

const CatalogContext = createContext(null);

const demoCatalog = demoProducts.map((product) =>
  normalizeProduct({
    ...product,
    source: "demo",
  })
);

function attachReviewStats(productList, reviewRows = []) {
  const statsMap = new Map();

  for (const row of reviewRows) {
    const key = String(row.product_id);
    const current = statsMap.get(key) || { sum: 0, count: 0 };

    current.sum += Number(row.rating) || 0;
    current.count += 1;
    statsMap.set(key, current);
  }

  return productList.map((product) => {
    const stats = statsMap.get(String(product.id));

    if (!stats || stats.count === 0) {
      return product;
    }

    return {
      ...product,
      rating: Number((stats.sum / stats.count).toFixed(1)),
      reviews: stats.count,
    };
  });
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(demoCatalog);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [source, setSource] = useState("demo");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [realProducts, reviewsResponse] = await Promise.all([
        getCatalogProducts(),
        supabase
          .from("marketplace_product_reviews")
          .select("product_id, rating")
          .eq("status", "published"),
      ]);

      const reviewRows = reviewsResponse.error
        ? []
        : reviewsResponse.data || [];

      if (realProducts.length > 0) {
        setProducts(attachReviewStats(realProducts, reviewRows));
        setSource("supabase");
      } else if (
        import.meta.env.DEV ||
        import.meta.env.VITE_USE_DEMO_CATALOG === "true"
      ) {
        setProducts(attachReviewStats(demoCatalog, reviewRows));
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

  const updateProductReviews = useCallback((productId, productReviews) => {
    const count = productReviews.length;
    const sum = productReviews.reduce(
      (acc, item) => acc + Number(item.rating || 0),
      0
    );
    const average = count > 0 ? Number((sum / count).toFixed(1)) : 0;

    setProducts((prev) =>
      prev.map((product) =>
        Number(product.id) === Number(productId)
          ? {
              ...product,
              rating: average,
              reviews: count,
            }
          : product
      )
    );
  }, []);

  const value = useMemo(
    () => ({
      products,
      loading,
      error,
      source,
      refresh,
      getProductById,
      updateProductReviews,
    }),
    [
      products,
      loading,
      error,
      source,
      refresh,
      getProductById,
      updateProductReviews,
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