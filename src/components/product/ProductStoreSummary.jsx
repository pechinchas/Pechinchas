import { Link } from "react-router-dom";

import {
  MapPin,
  Store,
  ExternalLink,
} from "lucide-react";

function ProductStoreSummary({ product }) {
  const shop = product.shop;

  const legacyStorePath =
    `/loja/${encodeURIComponent(product.store)}`;

  const storePath = shop?.slug
    ? `/lojas/${shop.slug}`
    : legacyStorePath;

  return (
    <section className="pech-store-summary">
      <div className="pech-store-heading">
        {shop?.logoUrl ? (
          <img
            className="pech-store-logo"
            src={shop.logoUrl}
            alt={`Logo da loja ${shop.name}`}
          />
        ) : (
          <div className="pech-store-logo-placeholder">
            <Store size={24} />
          </div>
        )}

        <div>
          <h2>
            {shop?.name || product.store}
          </h2>

          <p>
            Informações da loja
          </p>
        </div>
      </div>

      {(shop?.city || shop?.state) && (
        <p className="pech-store-location">
          <MapPin size={17} />

          {[shop.city, shop.state]
            .filter(Boolean)
            .join(" - ")}
        </p>
      )}

      {shop?.publicAddress && (
        <p>
          Endereço informado pela loja:{" "}
          {shop.publicAddress}
        </p>
      )}

      <div className="pech-store-links">
        <Link to={storePath}>
          Conhecer a loja
        </Link>

        {shop?.website && (
          <a
            href={shop.website}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visitar site
            <ExternalLink size={15} />
          </a>
        )}
      </div>

      {!shop && (
        <small>
          Informações adicionais serão disponibilizadas
          quando a loja possuir cadastro na plataforma.
        </small>
      )}
    </section>
  );
}

export default ProductStoreSummary;