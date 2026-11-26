import { useState } from "react";

import {
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

function SearchFiltersLayout({
  sidebar,
  children,
}) {
  const [showFilters, setShowFilters] =
    useState(() =>
      !window.matchMedia(
        "(max-width: 900px)"
      ).matches
    );

  return (
    <div className="search-filters-layout">
      <div className="search-filters-toolbar">
        <button
          type="button"
          aria-expanded={showFilters}
          aria-controls="search-filters-panel"
          onClick={() =>
            setShowFilters((current) => !current)
          }
        >
          {showFilters ? (
            <PanelLeftClose size={18} />
          ) : (
            <PanelLeftOpen size={18} />
          )}

          {showFilters
            ? "Ocultar filtros"
            : "Mostrar filtros"}
        </button>
      </div>

      <div
        className={`pech-search-shell ${
          showFilters
            ? ""
            : "filters-hidden"
        }`}
      >
        <aside
          id="search-filters-panel"
          className="pech-filters-sidebar"
          hidden={!showFilters}
        >
          {sidebar}
        </aside>

        <section className="pech-search-results">
          {children}
        </section>
      </div>
    </div>
  );
}

export default SearchFiltersLayout;