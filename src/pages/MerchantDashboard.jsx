import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ShopBrandingUploader from "../components/store/ShopBrandingUploader";
import { supabase } from "../services/supabase";

function MerchantDashboard() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadShops() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("marketplace_shops")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (!error) {
        setShops(data || []);
      }

      setLoading(false);
    }

    loadShops();
  }, []);

  if (loading) {
    return <p>Carregando suas lojas...</p>;
  }

  return (
    <main className="pech-merchant-dashboard">
      <header>
        <h1>Área do lojista</h1>

        <p>
          Gerencie suas lojas e seus produtos.
        </p>

        <Link to="/painel-lojista/loja/nova">
          Cadastrar uma loja
        </Link>
      </header>

      {shops.length === 0 ? (
        <section>
          <h2>Você ainda não possui lojas cadastradas.</h2>

          <p>
            Comece cadastrando seu negócio no Pechincha$.
          </p>
        </section>
      ) : (
        <div className="pech-merchant-shops">
          {shops.map((shop) => (
            <article key={shop.id}>
              <h2>{shop.name}</h2>

              <p>
                Situação: {shop.status}
              </p>

              {shop.status === "approved" ? (
                <>
                  <div className="pech-merchant-actions">
                    <Link
                      to={`/painel-lojista/loja/${shop.id}/produtos/novo`}
                    >
                      Adicionar produto
                    </Link>

                    <Link
                      to={`/painel-lojista/loja/${shop.id}/importar`}
                    >
                      Importar catálogo
                    </Link>

                    <Link
                      to={`/painel-lojista/loja/${shop.id}/anuncios/novo`}
                    >
                      Criar anúncio
                    </Link>
                  </div>

                  <ShopBrandingUploader
                    shop={shop}
                    onUpdated={(updatedShop) => {
                      setShops((previous) =>
                        previous.map((item) =>
                          item.id === updatedShop.id
                            ? updatedShop
                            : item
                        )
                      );
                    }}
                  />
                </>
              ) : (
                <p>
                  Aguarde a análise do cadastro
                  antes de publicar produtos.
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default MerchantDashboard;