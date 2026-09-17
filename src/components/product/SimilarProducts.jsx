import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";

function SimilarProducts({ products }) {
  const navigate = useNavigate();

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="product-section">
      <h2>Produtos semelhantes</h2>

      <div className="similar-products-grid">
        {products.map((product) => (
          <article
            className="similar-product-card"
            key={product.id}
          >
            <button
              type="button"
              className="similar-product-image-button"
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

            <span>{product.store}</span>

            <h3>{product.name}</h3>

            <strong>
              {formatCurrency(product.price)}
            </strong>

            <button
              type="button"
              className="similar-product-link"
              onClick={() =>
                navigate(`/produto/${product.id}`)
              }
            >
              Ver produto
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SimilarProducts;