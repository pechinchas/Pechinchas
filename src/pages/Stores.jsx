import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Store, MapPin } from "lucide-react";

import { supabase } from "../services/supabase";
import { getMediaUrl } from "../services/mediaService";

function Stores() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadStores() {
      const { data, error } = await supabase
        .from("marketplace_shops")
        .select(`
          id,
          name,
          slug,
          description,
          business_type,
          logo_path,
          city,
          state
        `)
        .eq("status", "approved")
        .order("name");

      if (!error) {
        setShops(data || []);
      }

      setLoading(false);
    }

    loadStores();
  }, []);

  const filteredShops = shops.filter((shop) => {
    const searchText = search.toLowerCase();

    return (
      shop.name.toLowerCase().includes(searchText) ||
      shop.city.toLowerCase().includes(searchText) ||
      shop.state.toLowerCase().includes(searchText)
    );
  });

  return (
    <main className="pech-stores-page">
      <header>
        <span>NEGÓCIOS BRASILEIROS</span>

        <h1>Descubra lojas e brechós</h1>

        <p>
          Encontre produtos de pequenos negócios,
          marcas independentes e comerciantes regionais.
        </p>
      </header>

      <input
        className="pech-stores-search"
        type="search"
        placeholder="Buscar loja, cidade ou estado..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {loading ? (
        <p>Carregando lojas...</p>
      ) : filteredShops.length === 0 ? (
        <p>Nenhuma loja encontrada.</p>
      ) : (
        <section className="pech-stores-grid">
          {filteredShops.map((shop) => (
            <article key={shop.id}>
              <div className="pech-store-card-logo">
                {shop.logo_path ? (
                  <img
                    src={getMediaUrl(shop.logo_path)}
                    alt={`Logo de ${shop.name}`}
                  />
                ) : (
                  <Store size={36} />
                )}
              </div>

              <div>
                <h2>{shop.name}</h2>

                <p>
                  {shop.description ||
                    "Conheça os produtos desta loja."}
                </p>

                <span>
                  <MapPin size={15} />

                  {shop.city} - {shop.state}
                </span>
              </div>

              <Link to={`/lojas/${shop.slug}`}>
                Conhecer loja
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}

export default Stores;