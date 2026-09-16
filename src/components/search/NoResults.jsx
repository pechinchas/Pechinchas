import { SearchX } from "lucide-react";

function NoResults({ searchTerm, onClearFilters }) {
  return (
    <div className="no-results">
      <SearchX size={48} />

      <h2>Nenhum resultado encontrado</h2>

      <p>
        Não encontramos produtos para
        {searchTerm && (
          <>
            {" "}
            <strong>"{searchTerm}"</strong>
          </>
        )}
        .
      </p>

      <p>
        Tente outro termo ou remova alguns filtros.
      </p>

      <button
        type="button"
        onClick={onClearFilters}
      >
        Limpar filtros
      </button>
    </div>
  );
}

export default NoResults;