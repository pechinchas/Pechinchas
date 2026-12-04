import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { useCatalog } from "../../context/CatalogContext";
import { useComparator } from "../../context/ComparatorContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { useNavigate } from "react-router-dom";

function ProductSelector() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const {
    selectedProducts,
    addProduct,
  } = useComparator();

  const { products } = useCatalog();

  const availableProducts = useMemo(() => {
    const normalizedSearch = search
      .toLowerCase()
      .trim();

    return products.filter((product) => {
      const alreadySelected = selectedProducts.some(
        (selected) => selected.id === product.id
      );

      if (alreadySelected) {
        return false;
      }

      if (
        selectedProducts.length > 0 &&
        product.category !== selectedProducts[0].category
      ) {
        return false;
      }

      return product.name
        .toLowerCase()
        .includes(normalizedSearch);
    });
  }, [products, search, selectedProducts]);

  function handleAdd(product) {
    const result = addProduct(product);

    if (!result.success) {
      window.alert(result.message);
    }
  }

  return (
    <section className="product-selector">
      <div className="selector-header">
        <div>
          <h2>Adicionar produto</h2>

          <p>
            Escolha até 4 produtos da mesma categoria.
          </p>
        </div>

        <div className="selector-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Buscar produto..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>
      </div>

      <div className="selector-products">
        {availableProducts.map((product) => (
          <article
            className="selector-product"
            key={product.id}
          >
            <button
                type="button"
                className="selector-image-button"
                onClick={() =>
                    navigate(`/produto/${product.id}`)
                }
                aria-label={`Ver detalhes de ${product.name}`}
            >
                <img
                    src={product.image}
                    alt={product.name}
                />
            </button>

            <div>
              <strong>{product.name}</strong>

              <span>
                {formatCurrency(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(product)}
              aria-label={`Adicionar ${product.name} ao comparador`}
            >
              <Plus size={18} />
              Adicionar
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ProductSelector;