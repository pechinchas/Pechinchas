function SearchFilters({
  filters,
  setFilters,
  categories,
  stores,
  onClear,
}) {
  function updateFilter(name, value) {
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value,
    }));
  }

  return (
    <aside className="search-filters">
      <div className="filter-heading">
        <h2>Filtros</h2>

        <button
          type="button"
          onClick={onClear}
        >
          Limpar
        </button>
      </div>

      <div className="filter-group">
        <label htmlFor="category-filter">
          Categoria
        </label>

        <select
          id="category-filter"
          value={filters.category}
          onChange={(event) =>
            updateFilter("category", event.target.value)
          }
        >
          <option value="">Todas</option>

          {categories.map((category) => (
            <option
              key={category}
              value={category}
            >
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="store-filter">
          Loja
        </label>

        <select
          id="store-filter"
          value={filters.store}
          onChange={(event) =>
            updateFilter("store", event.target.value)
          }
        >
          <option value="">Todas</option>

          {stores.map((store) => (
            <option
              key={store}
              value={store}
            >
              {store}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="max-price">
          Preço máximo
        </label>

        <input
          id="max-price"
          type="number"
          min="0"
          placeholder="Ex.: 1000"
          value={filters.maxPrice}
          onChange={(event) =>
            updateFilter("maxPrice", event.target.value)
          }
        />
      </div>

      <div className="filter-group">
        <label htmlFor="min-discount">
          Desconto mínimo
        </label>

        <select
          id="min-discount"
          value={filters.minDiscount}
          onChange={(event) =>
            updateFilter("minDiscount", event.target.value)
          }
        >
          <option value="0">Qualquer desconto</option>
          <option value="10">10% ou mais</option>
          <option value="20">20% ou mais</option>
          <option value="30">30% ou mais</option>
          <option value="40">40% ou mais</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="min-rating">
          Avaliação mínima
        </label>

        <select
          id="min-rating"
          value={filters.minRating}
          onChange={(event) =>
            updateFilter("minRating", event.target.value)
          }
        >
          <option value="0">Todas</option>
          <option value="3">3 estrelas ou mais</option>
          <option value="4">4 estrelas ou mais</option>
          <option value="4.5">4,5 estrelas ou mais</option>
        </select>
      </div>

      <label className="checkbox-filter">
        <input
          type="checkbox"
          checked={filters.freeShipping}
          onChange={(event) =>
            updateFilter(
              "freeShipping",
              event.target.checked
            )
          }
        />

        Somente frete grátis
      </label>
    </aside>
  );
}

export default SearchFilters;