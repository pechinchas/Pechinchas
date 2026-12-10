import { Heart, Star, Scale } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import { useComparator } from "../../context/ComparatorContext";
import { useWishlist } from "../../context/useWishlist";
import "../../styles/productCard.css";

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const saved = isInWishlist(product.id);
  const savings = product.oldPrice - product.price;
  const { addProduct } = useComparator();

  function handleFavorite(event) {
    event.stopPropagation();

    if (saved) {
      removeFromWishlist(product.id);
      return;
    }

    addToWishlist(product, {
      source: "card",
    });
  }

  function handleAddToComparator(event) {
    event.stopPropagation();
    const result = addProduct(product);
    window.alert(result.message);
  }

  function openProduct() {
    navigate(`/produto/${product.id}`);
  }

  return (
    <article
      className="product-card"
      onClick={openProduct}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProduct();
        }
      }}
    >
      <div className="product-image-area">
        <span className="discount-badge">-{product.discount}%</span>

        <button
          type="button"
          className={`favorite-button ${saved ? "saved" : ""}`}
          onClick={handleFavorite}
          aria-label={
            saved
              ? `Remover ${product.name} da Lista de Desejos`
              : `Salvar ${product.name} na Lista de Desejos`
          }
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>

        <img
          src={product.image}
          alt={product.name}
          className="product-image"
        />
      </div>

      <div className="product-info">
        <div className="product-header-meta">
          <span className="product-store">{product.store}</span>

          <div className="product-rating">
            <Star size={13} fill="currentColor" />
            <span>
              {product.rating} ({product.reviews.toLocaleString("pt-BR")})
            </span>
          </div>
        </div>

        <h3 title={product.name}>{product.name}</h3>

        <div className="product-price-block">
          <div className="old-price-row">
            <span className="old-price">{formatCurrency(product.oldPrice)}</span>
            <span className="product-savings">
              Economize {formatCurrency(savings)}
            </span>
          </div>

          <strong className="current-price">
            {formatCurrency(product.price)}
          </strong>
        </div>

        {product.freeShipping && (
          <span className="free-shipping">✓ Frete grátis</span>
        )}

        <button
          type="button"
          className="compare-card-button"
          onClick={handleAddToComparator}
        >
          <Scale size={16} />
          <span>Comparar</span>
        </button>
      </div>
    </article>
  );
}

export default ProductCard;