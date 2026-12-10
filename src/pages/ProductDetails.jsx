import {
  ExternalLink,
  Heart,
  Scale,
  Star,
  Truck,
} from "lucide-react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import ProductStoreSummary from "../components/product/ProductStoreSummary";
import ProductGallery from "../components/product/ProductGallery";
import ProductReviews from "../components/product/ProductReviews";
import ProductSpecifications from "../components/product/ProductSpecifications";
import SimilarProducts from "../components/product/SimilarProducts";
import AdSlot from "../components/ads/AdSlots.jsx";

import { useCatalog } from "../context/CatalogContext";

import { formatCurrency } from "../utils/formatCurrency";

import { useComparator } from "../context/ComparatorContext";
import { useWishlist } from "../context/useWishlist";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    products,
    getProductById,
    loading,
  } = useCatalog();

  const { addProduct } = useComparator();

  const {
    addToWishlist,
    isInWishlist,
  } = useWishlist();

  if (loading) {
    return (
      <main className="product-details-page">
        <p>Carregando produto...</p>
      </main>
    );
  }

  const product = getProductById(id);

  if (!product) {
    return (
      <main className="product-not-found">
        <h1>Produto não encontrado</h1>

        <p>
          O produto solicitado não existe ou não está disponível.
        </p>

        <Link to="/">
          Voltar para Home
        </Link>
      </main>
    );
  }

  const savings = product.oldPrice - product.price;
  const reviewCount = Number(product.reviews ?? 0);

  const similarProducts = products
    .filter(
      (item) =>
        item.category === product.category &&
        item.id !== product.id
    )
    .slice(0, 4);

  function handleSave() {
    const result = addToWishlist(product, {
      source: "product",
    });

    window.alert(result.message);
  }

  function handleCompare() {
    const result = addProduct(product);

    window.alert(result.message);

    if (result.success) {
      navigate("/comparador");
    }
  }

  function handleGoToStore() {
    window.alert(
      `Em uma integração real, você seria encaminhado para a oferta de ${product.store}.`
    );
  }

  return (
    <main className="product-details-page">
      <nav className="breadcrumb">
        <Link to="/">Home</Link>

        <span>/</span>

        <Link to={`/categoria/${product.category.toLowerCase()}`}>
          {product.category}
        </Link>

        <span>/</span>

        <span>{product.name}</span>
      </nav>

      <section className="product-main">
        <ProductGallery product={product} />

        <div className="product-summary">
          <div className="product-meta">
            <span>{product.category}</span>
            <span>•</span>
            <span>{product.brand}</span>
          </div>

          <h1>{product.name}</h1>

          <div className="details-rating">
            <Star size={19} fill="currentColor" />

            <strong>{product.rating}</strong>

            <span>
              ({reviewCount.toLocaleString("pt-BR")} avaliações)
            </span>
          </div>

          <div className="details-store">
            Vendido por <strong>{product.store}</strong>
          </div>

          <div className="details-price">
            <span className="details-old-price">
              {formatCurrency(product.oldPrice)}
            </span>

            <div>
              <strong>
                {formatCurrency(product.price)}
              </strong>

              <span className="details-discount">
                -{product.discount}%
              </span>
            </div>

            <span className="details-savings">
              Economia de {formatCurrency(savings)}
            </span>
          </div>

          {product.freeShipping && (
            <div className="delivery-highlight">
              <Truck size={21} />

              <div>
                <strong>Frete grátis</strong>

                <span>
                  Consulte condições e disponibilidade na loja.
                </span>
              </div>
            </div>
          )}

          <div className="product-actions">
            <button
              type="button"
              className="store-button"
              onClick={handleGoToStore}
            >
              Ir para loja
              <ExternalLink size={18} />
            </button>

            <button
              type="button"
              className="secondary-product-button"
              onClick={handleSave}
              disabled={isInWishlist(product.id)}
            >
              <Heart
                size={19}
                fill={
                  isInWishlist(product.id)
                    ? "currentColor"
                    : "none"
                }
              />

              {isInWishlist(product.id)
                ? "Salvo"
                : "Salvar"}
            </button>

            <button
              type="button"
              className="secondary-product-button"
              onClick={handleCompare}
            >
              <Scale size={19} />
              Comparar
            </button>
          </div>

          <p className="external-purchase-note">
            A compra é realizada diretamente no site da loja.
            O Pechincha$ ajuda você a pesquisar e comparar a oferta.
          </p>
        </div>
      </section>

      <section className="product-section">
        <h2>Sobre o produto</h2>

        <p className="product-description">
          {product.description}
        </p>
      </section>

      <ProductSpecifications
        specifications={product.specifications}
      />

      {/* Espaço publicitário da página de produto */}
      <AdSlot placement="product" />

      <ProductReviews productId={product.id} />

      <SimilarProducts products={similarProducts} />
      
      <ProductStoreSummary product={product} />
      
    </main>
  );
}

export default ProductDetails;
