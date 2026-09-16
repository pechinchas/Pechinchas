import { Search } from "lucide-react";

function SearchBar() {
  return (
    <form className="search-bar">
      <Search size={20} />

      <input
        type="search"
        placeholder="Buscar produtos, categorias, lojas..."
        aria-label="Buscar produtos"
      />

      <button type="submit">
        Buscar
      </button>
    </form>
  );
}

export default SearchBar;