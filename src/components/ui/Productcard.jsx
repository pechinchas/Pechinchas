import { Heart, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";

function ProductCard({ product }) {
  const navigate = useNavigate();

  const savings = product.oldPrice - product.price;

  function openProduct() {
    navigate(`/produto/${product.id}`);
  }

  return (
    <article className="product-card">
      <div className="product-image-area">
        <span className="discount-badge">
          -{product.discount}%
        </span>

        <button
          className="favorite-button"
          type="button"
          aria-label={`Salvar ${product.name} na lista de desejos`}
        >
          <Heart size={20} />
        </button>

        <img
          src={product.image}
          alt={product.name}
          className="product-image"
        />
      </div>

      <div className="product-info">
        <span className="product-store">{product.store}</span>

        <h3>{product.name}</h3>

        <div className="product-rating">
          <Star size={17} fill="currentColor" />

          <span>
            {product.rating} ({product.reviews.toLocaleString("pt-BR")})
          </span>
        </div>

        <span className="old-price">
          {formatCurrency(product.oldPrice)}
        </span>

        <strong className="current-price">
          {formatCurrency(product.price)}
        </strong>

        <span className="product-savings">
          Economize {formatCurrency(savings)}
        </span>

        {product.freeShipping && (
          <span className="free-shipping">
            ✓ Frete grátis
          </span>
        )}

        <button
          className="view-product-button"
          type="button"
          onClick={openProduct}
        >
          Ver produto
        </button>
      </div>
    </article>
  );
}

export default ProductCard;