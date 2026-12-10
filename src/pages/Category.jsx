import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import ProductCard from "../components/ui/ProductCard";
import { useCatalog } from "../context/CatalogContext";
import { categories } from "../data/categories";

function normalizeText(text = "") {
  return String(text)
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function Category() {
  const { category } = useParams();
  const { products, loading } = useCatalog();
  const [sortBy, setSortBy] = useState("relevance");

  const normalizedParam = normalizeText(category);

  const matchedCategory = useMemo(() => {
    return categories.find(
      (item) =>
        normalizeText(item.slug) === normalizedParam ||
        normalizeText(item.name) === normalizedParam
    );
  }, [normalizedParam]);

  const categoryProducts = useMemo(() => {
    const filtered = products.filter(
      (product) =>
        normalizeText(product.category) === normalizedParam ||
        (matchedCategory &&
          normalizeText(product.category) ===
            normalizeText(matchedCategory.name))
    );

    return [...filtered].sort((a, b) => {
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
  }, [products, normalizedParam, matchedCategory, sortBy]);

  const displayTitle =
    matchedCategory?.name ||
    categoryProducts[0]?.category ||
    category;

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
          <span>Categoria</span>
          <h1>{displayTitle}</h1>
          <p>
            {categoryProducts.length} produto(s) encontrado(s)
          </p>
        </div>

        <div className="sort-control">
          <label htmlFor="category-sort">Ordenar por</label>

          <select
            id="category-sort"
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

      <section className="search-results">
        {categoryProducts.length > 0 ? (
          <div className="search-product-grid">
            {categoryProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <h2>Nenhum produto nesta categoria</h2>
            <p>
              Ainda não encontramos ofertas cadastradas em{" "}
              <strong>{displayTitle}</strong>.
            </p>
            <Link to="/">Voltar para Home</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default Category;