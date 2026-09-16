import { useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedSearch = searchTerm.trim();

    if (!trimmedSearch) {
      return;
    }

    navigate(
      `/pesquisa?q=${encodeURIComponent(trimmedSearch)}`
    );
  }

  return (
    <form
      className="search-bar"
      onSubmit={handleSubmit}
    >
      <Search size={20} />

      <input
        type="search"
        placeholder="Buscar produtos, categorias, lojas..."
        aria-label="Buscar produtos"
        value={searchTerm}
        onChange={(event) =>
          setSearchTerm(event.target.value)
        }
      />

      <button type="submit">
        Buscar
      </button>
    </form>
  );
}

export default SearchBar;