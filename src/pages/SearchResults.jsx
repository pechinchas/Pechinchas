import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import NoResults from "../components/search/NoResults";
import SearchFilters from "../components/search/SearchFilters";
import SearchFiltersLayout from "../components/search/SearchFiltersLayout";
import ProductCard from "../components/ui/ProductCard";
import { useCatalog } from "../context/CatalogContext";

const initialFilters = {
  category: "",
  store: "",
  maxPrice: "",
  minDiscount: "0",
  minRating: "0",
  freeShipping: false,
};

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function SearchResults() {
  const [searchParams] = useSearchParams();

  const searchTerm = searchParams.get("q") || "";

  const [filters, setFilters] = useState(initialFilters);
  const [sortBy, setSortBy] = useState("relevance");
  const { products, loading } = useCatalog();

  const categories = [
    ...new Set(products.map((product) => product.category)),
  ];

  const stores = [
    ...new Set(products.map((product) => product.store)),
  ];

  const filteredProducts = useMemo(() => {
    const normalizedSearch = normalizeText(searchTerm.trim());

    const result = products.filter((product) => {
      const searchableText = normalizeText(`
        ${product.name}
        ${product.category}
        ${product.store}
      `);

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      const matchesCategory =
        !filters.category ||
        product.category === filters.category;

      const matchesStore =
        !filters.store ||
        product.store === filters.store;

      const matchesMaxPrice =
        !filters.maxPrice ||
        product.price <= Number(filters.maxPrice);

      const matchesDiscount =
        product.discount >= Number(filters.minDiscount);

      const matchesRating =
        product.rating >= Number(filters.minRating);

      const matchesShipping =
        !filters.freeShipping || product.freeShipping;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStore &&
        matchesMaxPrice &&
        matchesDiscount &&
        matchesRating &&
        matchesShipping
      );
    });

    return [...result].sort((a, b) => {
      if (sortBy === "lowest-price") {
        return a.price - b.price;
      }

      if (sortBy === "highest-price") {
        return b.price - a.price;
      }

      if (sortBy === "highest-rating") {
        return b.rating - a.rating;
      }

      if (sortBy === "highest-discount") {
        return b.discount - a.discount;
      }

      return 0;
    });
  }, [products, searchTerm, filters, sortBy]);

  function clearFilters() {
    setFilters(initialFilters);
  }

  if (loading) {
    return (
      <main className="search-page">
        <p>Carregando produtos...</p>
      </main>
    );
  }

  return (
    <main className="search-page">
      <header className="search-page-header">
        <div>
          <span>Resultados da pesquisa</span>

          <h1>
            {searchTerm
              ? `Resultados para "${searchTerm}"`
              : "Todos os produtos"}
          </h1>

          <p>
            {filteredProducts.length} produto(s) encontrado(s)
          </p>
        </div>

        <div className="sort-control">
          <label htmlFor="sort">Ordenar por</label>

          <select
            id="sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="relevance">Relevância</option>
            <option value="lowest-price">Menor preço</option>
            <option value="highest-price">Maior preço</option>
            <option value="highest-rating">Melhor avaliação</option>
            <option value="highest-discount">Maior desconto</option>
          </select>
        </div>
      </header>

      <SearchFiltersLayout
        sidebar={
          <SearchFilters
            filters={filters}
            setFilters={setFilters}
            categories={categories}
            stores={stores}
            onClear={clearFilters}
          />
        }
      >
        <section className="search-results">
          {filteredProducts.length > 0 ? (
            <div className="search-product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <NoResults
              searchTerm={searchTerm}
              onClearFilters={clearFilters}
            />
          )}
        </section>
      </SearchFiltersLayout>
    </main>
  );
}

export default SearchResults;
