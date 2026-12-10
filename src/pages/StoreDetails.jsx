import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { MapPin, ExternalLink, AtSign } from "lucide-react";

import FollowShopButton from "../components/store/FollowShopButton";
import ProductCard from "../components/ui/ProductCard";
import { supabase } from "../services/supabase";
import { getMediaUrl } from "../services/mediaService";
import { normalizeProduct } from "../utils/normalizeProduct";

function StoreDetails() {
  const { slug } = useParams();

  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStore() {
      setLoading(true);

      const { data: shopData, error: shopError } =
        await supabase
          .from("marketplace_shops")
          .select("*")
          .eq("slug", slug)
          .eq("status", "approved")
          .single();

      if (shopError || !shopData) {
        setShop(null);
        setLoading(false);
        return;
      }

      const { data: productData } = await supabase
        .from("marketplace_products")
        .select(`
          *,
          shop:marketplace_shops!inner(*),
          media:marketplace_product_media(*)
        `)
        .eq("shop_id", shopData.id)
        .eq("status", "approved")
        .order("created_at", {
          ascending: false,
        });

      setShop(shopData);

      setProducts(
        (productData || []).map((item) =>
          normalizeProduct(item, getMediaUrl)
        )
      );

      setLoading(false);
    }

    loadStore();
  }, [slug]);

  if (loading) {
    return (
      <main className="pech-store-details">
        <p>Carregando loja...</p>
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="pech-store-details">
        <h1>Loja não encontrada</h1>
        <Link to="/lojas">Voltar para lojas</Link>
      </main>
    );
  }

  const address = shop.show_address
    ? [
        shop.address_line,
        shop.neighborhood,
        shop.city,
        shop.state,
        shop.postal_code,
      ]
        .filter(Boolean)
        .join(", ")
    : `${shop.city} - ${shop.state}`;

  return (
    <main className="pech-store-details">
      <header className="pech-store-header-card">
        {shop.cover_path && (
          <img
            className="pech-store-cover"
            src={getMediaUrl(shop.cover_path)}
            alt=""
          />
        )}

        <div className="pech-store-profile">
          {shop.logo_path && (
            <img
              className="pech-store-avatar"
              src={getMediaUrl(shop.logo_path)}
              alt={`Logo de ${shop.name}`}
            />
          )}

          <div className="pech-store-meta">
            <h1>{shop.name}</h1>

            {shop.description && (
              <p className="pech-store-description">{shop.description}</p>
            )}

            <p className="pech-store-address">
              <MapPin size={15} />
              <span>{address}</span>
            </p>

            <div className="pech-store-actions-bar">
              <FollowShopButton shopId={shop.id} />

              {shop.website_url && (
                <a
                  href={shop.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pech-store-link-btn"
                >
                  <ExternalLink size={15} />
                  <span>Visitar site da loja</span>
                </a>
              )}

              {shop.instagram_url && (
                <a
                  href={shop.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pech-store-link-btn"
                >
                  <AtSign size={15} />
                  <span>Instagram</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="pech-store-products-section">
        <h2>Produtos da loja</h2>

        {products.length === 0 ? (
          <p>
            Esta loja ainda não possui produtos publicados.
          </p>
        ) : (
          <div className="pech-product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default StoreDetails;