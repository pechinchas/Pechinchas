import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import FollowShopButton from "../components/store/FollowShopButton";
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
    return <p>Carregando loja...</p>;
  }

  if (!shop) {
    return (
      <main>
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
      <header>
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
              src={getMediaUrl(shop.logo_path)}
              alt={`Logo de ${shop.name}`}
            />
          )}

          <div>
            <h1>{shop.name}</h1>

            <p>{shop.description}</p>

            <p>{address}</p>

            <FollowShopButton shopId={shop.id} />
          </div>
        </div>

        {shop.website_url && (
          <a
            href={shop.website_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visitar site da loja
          </a>
        )}

        {shop.instagram_url && (
          <a
            href={shop.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
        )}
      </header>

      <section>
        <h2>Produtos da loja</h2>

        {products.length === 0 ? (
          <p>
            Esta loja ainda não possui produtos publicados.
          </p>
        ) : (
          <div className="pech-products-grid">
            {products.map((product) => (
              <article key={product.id}>
                <Link to={`/produto/${product.id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <h3>{product.name}</h3>
                </Link>

                <strong>
                  R$ {product.price.toFixed(2)}
                </strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default StoreDetails;