import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ExternalLink,
  Package,
  Megaphone,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react";

import ShopBrandingUploader from "../components/store/ShopBrandingUploader";
import { supabase } from "../services/supabase";
import { getMediaUrl } from "../services/mediaService";
import { formatCurrency } from "../utils/formatCurrency";

const STATUS_LABELS = {
  approved: "Aprovado",
  pending: "Em análise",
  rejected: "Recusado",
};

function MerchantDashboard() {
  const [shops, setShops] = useState([]);
  const [productsByShop, setProductsByShop] = useState({});
  const [postsByShop, setPostsByShop] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  // Estado do modal de confirmação
  const [confirmModal, setConfirmModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const location = useLocation();

  useEffect(() => {
    if (location.state?.message) {
      setFeedback({
        text: location.state.message,
        type: location.state.messageType || "success",
      });
    }
  }, [location.state]);

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: shopsData, error: shopsError } = await supabase
        .from("marketplace_shops")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", {
          ascending: false,
        });

      if (shopsError || !shopsData) {
        setLoading(false);
        return;
      }

      setShops(shopsData);

      const shopIds = shopsData.map((shop) => shop.id);

      if (shopIds.length > 0) {
        const [{ data: productsData }, { data: postsData }] =
          await Promise.all([
            supabase
              .from("marketplace_products")
              .select("*")
              .in("shop_id", shopIds)
              .order("created_at", { ascending: false }),
            supabase
              .from("marketplace_feed_posts")
              .select("*")
              .in("shop_id", shopIds)
              .order("created_at", { ascending: false }),
          ]);

        const groupedProducts = {};
        (productsData || []).forEach((prod) => {
          if (!groupedProducts[prod.shop_id]) {
            groupedProducts[prod.shop_id] = [];
          }
          groupedProducts[prod.shop_id].push(prod);
        });

        const groupedPosts = {};
        (postsData || []).forEach((post) => {
          if (!groupedPosts[post.shop_id]) {
            groupedPosts[post.shop_id] = [];
          }
          groupedPosts[post.shop_id].push(post);
        });

        setProductsByShop(groupedProducts);
        setPostsByShop(groupedPosts);
      }

      setLoading(false);
    }

    loadDashboard();
  }, []);

  async function handleConfirmDelete() {
    if (!confirmModal) return;
    setDeleting(true);

    const { type, shopId, item } = confirmModal;

    if (type === "product") {
      const { error } = await supabase
        .from("marketplace_products")
        .delete()
        .eq("id", item.id);

      if (error) {
        setFeedback({
          text: "Não foi possível excluir o produto.",
          type: "error",
        });
      } else {
        setProductsByShop((prev) => ({
          ...prev,
          [shopId]: (prev[shopId] || []).filter((p) => p.id !== item.id),
        }));
        setFeedback({
          text: `Produto "${item.name}" removido com sucesso.`,
          type: "success",
        });
      }
    } else if (type === "post") {
      const { error } = await supabase
        .from("marketplace_feed_posts")
        .delete()
        .eq("id", item.id);

      if (error) {
        setFeedback({
          text: "Não foi possível excluir a publicação.",
          type: "error",
        });
      } else {
        setPostsByShop((prev) => ({
          ...prev,
          [shopId]: (prev[shopId] || []).filter((p) => p.id !== item.id),
        }));
        setFeedback({
          text: "Publicação removida do feed com sucesso.",
          type: "success",
        });
      }
    }

    setDeleting(false);
    setConfirmModal(null);
  }

  if (loading) {
    return (
      <main className="pech-merchant-dashboard">
        <p>Carregando suas lojas...</p>
      </main>
    );
  }

  return (
    <main className="pech-merchant-dashboard">
      <header className="pech-merchant-top-header">
        <div>
          <h1>Área do lojista</h1>
          <p>Gerencie suas lojas, produtos e ofertas publicadas.</p>
        </div>

        <Link
          to="/painel-lojista/loja/nova"
          className="pech-merchant-new-shop-btn"
        >
          Cadastrar uma loja
        </Link>
      </header>

      {feedback && (
        <p
          className={`pech-merchant-feedback ${feedback.type}`}
          role="status"
        >
          {feedback.text}
        </p>
      )}

      {shops.length === 0 ? (
        <section>
          <h2>Você ainda não possui lojas cadastradas.</h2>
          <p>Comece cadastrando seu negócio no Pechincha$.</p>
        </section>
      ) : (
        <div className="pech-merchant-shops">
          {shops.map((shop) => {
            const shopProducts = productsByShop[shop.id] || [];
            const shopPosts = postsByShop[shop.id] || [];

            return (
              <article key={shop.id} className="pech-merchant-shop-card">
                <div className="pech-merchant-shop-header">
                  <div>
                    <div className="pech-merchant-title-row">
                      <h2>{shop.name}</h2>
                      <span className={`pech-status-pill is-${shop.status}`}>
                        {STATUS_LABELS[shop.status] || shop.status}
                      </span>
                    </div>
                  </div>

                  {shop.status === "approved" && shop.slug && (
                    <Link
                      to={`/lojas/${shop.slug}`}
                      className="pech-merchant-public-link"
                    >
                      <ExternalLink size={15} />
                      <span>Ver página pública da loja</span>
                    </Link>
                  )}
                </div>

                {shop.status === "approved" ? (
                  <>
                    <div className="pech-merchant-actions">
                      <Link
                        to={`/painel-lojista/loja/${shop.id}/produtos/novo`}
                      >
                        Adicionar produto
                      </Link>

                      <Link
                        to={`/painel-lojista/loja/${shop.id}/feed/nova`}
                      >
                        Publicar no feed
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
                            item.id === updatedShop.id ? updatedShop : item
                          )
                        );
                      }}
                    />

                    {/* Lista de Produtos da Loja */}
                    <section className="pech-merchant-inventory">
                      <h3>
                        <Package size={18} />
                        <span>Meus produtos ({shopProducts.length})</span>
                      </h3>

                      {shopProducts.length === 0 ? (
                        <p className="pech-merchant-empty-text">
                          Nenhum produto cadastrado nesta loja ainda.
                        </p>
                      ) : (
                        <div className="pech-merchant-items-grid">
                          {shopProducts.map((product) => (
                            <div
                              key={product.id}
                              className="pech-merchant-item-card"
                            >
                              {product.cover_image_path && (
                                <img
                                  src={getMediaUrl(product.cover_image_path)}
                                  alt={product.name}
                                />
                              )}

                              <div className="pech-merchant-item-body">
                                <span
                                  className={`pech-status-pill is-${product.status}`}
                                >
                                  {STATUS_LABELS[product.status] ||
                                    product.status}
                                </span>

                                <strong>{product.name}</strong>

                                <span className="pech-merchant-item-price">
                                  {formatCurrency(product.price)}
                                </span>

                                                                <div className="pech-merchant-item-footer">
                                  {product.status === "approved" && (
                                    <Link to={`/produto/${product.id}`}>
                                      Ver página
                                    </Link>
                                  )}

                                  <button
                                    type="button"
                                    className="pech-merchant-delete-btn"
                                    onClick={() =>
                                      setConfirmModal({
                                        type: "product",
                                        shopId: shop.id,
                                        item: product,
                                      })
                                    }
                                    title="Excluir produto"
                                    aria-label={`Excluir ${product.name}`}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>

                    {/* Lista de Ofertas / Posts no Feed */}
                    <section className="pech-merchant-inventory">
                      <h3>
                        <Megaphone size={18} />
                        <span>
                          Minhas ofertas no feed ({shopPosts.length})
                        </span>
                      </h3>

                      {shopPosts.length === 0 ? (
                        <p className="pech-merchant-empty-text">
                          Nenhuma oferta publicada no feed ainda.
                        </p>
                      ) : (
                        <div className="pech-merchant-items-grid">
                          {shopPosts.map((post) => (
                            <div
                              key={post.id}
                              className="pech-merchant-item-card"
                            >
                              {post.media_path &&
                                post.media_type !== "video" && (
                                  <img
                                    src={getMediaUrl(post.media_path)}
                                    alt={post.title || "Oferta"}
                                  />
                                )}

                              <div className="pech-merchant-item-body">
                                <span
                                  className={`pech-status-pill is-${post.status}`}
                                >
                                  {STATUS_LABELS[post.status] || post.status}
                                </span>

                                <strong>
                                  {post.title ||
                                    post.caption ||
                                    "Publicação no feed"}
                                </strong>

                                <div className="pech-merchant-item-footer">
                                  <Link to="/feed">Ver no feed</Link>

                                  <button
                                    type="button"
                                    className="pech-merchant-delete-btn"
                                    onClick={() =>
                                      setConfirmModal({
                                        type: "post",
                                        shopId: shop.id,
                                        item: post,
                                      })
                                    }
                                    title="Excluir oferta"
                                    aria-label="Excluir publicação"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </>
                ) : (
                  <p>
                    Aguarde a análise do cadastro antes de publicar produtos.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal estilizado de confirmação de exclusão */}
      {confirmModal && (
        <div
          className="pech-modal-backdrop"
          onClick={() => !deleting && setConfirmModal(null)}
        >
          <div
            className="pech-modal-card"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pech-modal-close"
              onClick={() => setConfirmModal(null)}
              disabled={deleting}
              aria-label="Fechar janela"
            >
              <X size={18} />
            </button>

            <div className="pech-modal-icon">
              <AlertTriangle size={24} />
            </div>

            <h3>
              {confirmModal.type === "product"
                ? "Excluir produto?"
                : "Excluir publicação do feed?"}
            </h3>

            <p>
              Tem certeza que deseja excluir{" "}
              <strong>
                {confirmModal.item.name ||
                  confirmModal.item.title ||
                  confirmModal.item.caption ||
                  "este item"}
              </strong>
              ? Essa ação não pode ser desfeita.
            </p>

            <div className="pech-modal-actions">
              <button
                type="button"
                className="pech-modal-cancel-btn"
                onClick={() => setConfirmModal(null)}
                disabled={deleting}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="pech-modal-confirm-btn"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MerchantDashboard;