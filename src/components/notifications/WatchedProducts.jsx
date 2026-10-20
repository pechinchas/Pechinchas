import { Link } from "react-router-dom";

import { useWishlist } from
  "../../context/WishlistContext";

import { products } from "../../data/products";

import { formatCurrency } from
  "../../utils/formatCurrency";

function WatchedProducts() {
  const { wishlistItems } = useWishlist();

  const watchedItems = wishlistItems
    .filter(
      (item) =>
        Number(item.targetPrice) > 0
    )
    .map((item) => {
      const currentProduct = products.find(
        (product) =>
          product.id === item.product.id
      );

      return {
        ...item,
        currentProduct,
      };
    });

  return (
    <section className="watched-products-section">
      <div className="watched-products-heading">
        <div>
          <h2>Produtos acompanhados</h2>

          <p>
            Compare os preços do catálogo com
            os valores que você deseja pagar.
          </p>
        </div>

        <Link to="/desejos">
          Gerenciar na Lista de Desejos
        </Link>
      </div>

      {watchedItems.length === 0 ? (
        <div className="notification-empty-small">
          <p>
            Você ainda não definiu preços desejados
            para produtos da sua Lista de Desejos.
          </p>
        </div>
      ) : (
        <div className="watched-products-grid">
          {watchedItems.map((item) => {
            const product = item.currentProduct;

            const targetPrice =
              Number(item.targetPrice);

            const hasCurrentPrice =
              product &&
              Number.isFinite(product.price);

            const reached =
              hasCurrentPrice &&
              product.price <= targetPrice;

            return (
              <article
                className="watched-product-card"
                key={item.product.id}
              >
                <Link
                  to={`/produto/${item.product.id}`}
                  className="watched-product-image"
                >
                  <img
                    src={
                      product?.image ||
                      item.product.image
                    }
                    alt={item.product.name}
                  />
                </Link>

                <div>
                  <strong>
                    {item.product.name}
                  </strong>

                  <span>
                    Preço desejado:{" "}
                    {formatCurrency(targetPrice)}
                  </span>

                  <span>
                    Preço no catálogo:{" "}
                    {hasCurrentPrice
                      ? formatCurrency(product.price)
                      : "Indisponível"}
                  </span>

                  <small>
                    {!hasCurrentPrice
                      ? "Sem preço atualizado no catálogo"
                      : reached
                        ? "Meta de preço atingida"
                        : "Aguardando atingir a meta"}
                  </small>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default WatchedProducts;