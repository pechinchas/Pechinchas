import {
  CheckCircle2,
  ExternalLink,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useComparator } from "../../context/ComparatorContext";

function ComparisonProducts({
  selectedProducts,
  chosenProductId,
  onChooseProduct,
}) {
  const navigate = useNavigate();

  const { removeProduct } = useComparator();

  return (
    <div
      className="comparison-products"
      style={{
        "--product-count": selectedProducts.length,
      }}
    >
      <div className="comparison-label-cell">
        Produtos
      </div>

      {selectedProducts.map((product) => {
        const isChosen =
          chosenProductId === product.id;

        return (
          <article
            className={`comparison-product-header ${
              isChosen ? "chosen-product" : ""
            }`}
            key={product.id}
          >
            <button
              type="button"
              className="remove-comparison-product"
              onClick={() =>
                removeProduct(product.id)
              }
              aria-label={`Remover ${product.name}`}
            >
              <X size={18} />
            </button>

            {isChosen && (
              <span className="chosen-badge">
                <CheckCircle2 size={15} />
                Minha escolha
              </span>
            )}

            <button
              type="button"
              className="comparison-image-button"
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

            <strong>{product.name}</strong>

            <button
              type="button"
              className="details-comparison-button"
              onClick={() =>
                navigate(`/produto/${product.id}`)
              }
            >
              Ver detalhes
              <ExternalLink size={15} />
            </button>

            <button
              type="button"
              className="choose-product-button"
              onClick={() =>
                onChooseProduct(product.id)
              }
            >
              {isChosen
                ? "Produto escolhido"
                : "Escolher este produto"}
            </button>
          </article>
        );
      })}
    </div>
  );
}

export default ComparisonProducts;