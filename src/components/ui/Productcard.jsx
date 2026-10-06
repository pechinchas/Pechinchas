import { Heart, Star, Scale } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import { useComparator } from "../../context/ComparatorContext";
import { useWishlist } from "../../context/useWishlist";

function ProductCard({ product }) {
  const navigate = useNavigate();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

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
    <article className="product-card">
      <div className="product-image-area">
        <span className="discount-badge">
          -{product.discount}%
        </span>

        <button
  type="button"
  className={`favorite-button ${
    saved ? "saved" : ""
  }`}
  onClick={handleFavorite}
  aria-label={
    saved
      ? `Remover ${product.name} da Lista de Desejos`
      : `Salvar ${product.name} na Lista de Desejos`
  }
>
  <Heart
    size={20}
    fill={saved ? "currentColor" : "none"}
  />
</button>

        <button
          type="button"
          className="product-image-button"
          onClick={openProduct}
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
          />
        </button>
      </div>

      <div className="product-info">
        <span className="product-store">
          {product.store}
        </span>

        <h3>{product.name}</h3>

        <div className="product-rating">
          <Star size={16} fill="currentColor" />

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
          type="button"
          className="compare-card-button"
          onClick={handleAddToComparator}
        >
          <Scale size={17} />
          Comparar
        </button>

        <button
          type="button"
          className="view-product-button"
          onClick={openProduct}
        >
          Ver produto
        </button>
      </div>
    </article>
  );
}

export default ProductCard;