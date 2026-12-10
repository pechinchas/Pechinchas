import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, LoaderCircle, Video } from "lucide-react";

import { supabase } from "../services/supabase";
import { getMediaUrl, uploadShopMedia } from "../services/mediaService";
import { formatCurrency } from "../utils/formatCurrency";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 25 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];

function ShopFeedPostForm() {
  const { shopId } = useParams();
  const navigate = useNavigate();

  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFormData() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error("Faça login para publicar no feed.");
        }

        const { data: shopData, error: shopError } = await supabase
          .from("marketplace_shops")
          .select("id, name, status, owner_id")
          .eq("id", shopId)
          .eq("owner_id", user.id)
          .eq("status", "approved")
          .single();

        if (shopError || !shopData) {
          throw new Error("Loja não encontrada ou ainda não aprovada.");
        }

        const { data: productData, error: productError } = await supabase
          .from("marketplace_products")
          .select(`
            id,
            name,
            price,
            compare_at_price,
            cover_image_path,
            external_image_url,
            media:marketplace_product_media(
              media_type,
              storage_path,
              sort_order
            )
          `)
          .eq("shop_id", shopData.id)
          .eq("status", "approved")
          .order("name", { ascending: true });

        if (productError) throw productError;

        if (active) {
          setShop(shopData);
          setProducts(productData || []);
          if (productData?.length) {
            setProductId(String(productData[0].id));
          }
        }
      } catch (error) {
        if (active) setMessage(error.message || "Não foi possível carregar os dados da loja.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadFormData();

    return () => {
      active = false;
    };
  }, [shopId]);

  const previewUrlRef = useRef("");

  useEffect(() => () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
  }, []);

  function updateSelectedFile(selectedFile) {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextPreviewUrl = selectedFile
      ? URL.createObjectURL(selectedFile)
      : "";

    previewUrlRef.current = nextPreviewUrl;
    setPreviewUrl(nextPreviewUrl);
    setFile(selectedFile);
  }

  const selectedProduct = products.find(
    (product) => String(product.id) === productId
  );

  function handleFileChange(event) {
    const selected = event.target.files?.[0] || null;
    setMessage("");

    if (!selected) {
      updateSelectedFile(null);
      return;
    }

    const isImage = IMAGE_TYPES.includes(selected.type);
    const isVideo = VIDEO_TYPES.includes(selected.type);
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

    if (!isImage && !isVideo) {
      updateSelectedFile(null);
      setMessage("Use uma imagem JPG, PNG ou WebP, ou um vídeo MP4/WebM.");
      event.target.value = "";
      return;
    }

    if (selected.size > maxSize) {
      updateSelectedFile(null);
      setMessage(isVideo
        ? "O vídeo deve ter no máximo 25 MB."
        : "A imagem deve ter no máximo 5 MB."
      );
      event.target.value = "";
      return;
    }

    updateSelectedFile(selected);
  }

  function getProductPoster(product) {
    if (product?.cover_image_path) return product.cover_image_path;

    const cover = (product?.media || [])
      .slice()
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .find((item) => item.media_type === "image");

    return cover?.storage_path || null;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!shop || !selectedProduct) {
      setMessage("Selecione um produto aprovado da sua loja.");
      return;
    }

    if (!file) {
      setMessage("Selecione uma imagem ou vídeo para a publicação.");
      return;
    }

    if (!caption.trim()) {
      setMessage("Escreva uma legenda para a publicação.");
      return;
    }

    setSubmitting(true);
    let uploadedPath = null;

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Sua sessão expirou. Entre novamente para continuar.");
      }

      const mediaType = file.type.startsWith("video/") ? "video" : "image";

      uploadedPath = await uploadShopMedia({
        userId: user.id,
        shopId: shop.id,
        productId: selectedProduct.id,
        file,
      });

      const { error: insertError } = await supabase
        .from("marketplace_feed_posts")
        .insert({
          author_id: user.id,
          shop_id: shop.id,
          product_id: selectedProduct.id,
          caption: caption.trim(),
          media_type: mediaType,
          media_path: uploadedPath,
          poster_path: mediaType === "video"
            ? getProductPoster(selectedProduct)
            : null,
        });

      if (insertError) throw insertError;

      navigate("/painel-lojista", {
        state: {
          message: "Publicação enviada para o feed com sucesso!",
          messageType: "success",
        },
      });
    } catch (error) {
      if (uploadedPath) {
        try {
          await supabase.storage
            .from("pechinchas-media")
            .remove([uploadedPath]);
        } catch (cleanupError) {
          console.error("Não foi possível remover a mídia temporária:", cleanupError);
        }
      }

      setMessage(error.message || "Não foi possível publicar no feed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="pech-feed-post-form-page">
        <p>Carregando produtos aprovados...</p>
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="pech-feed-post-form-page">
        <p className="pech-feed-form-message error">
          {message || "Não foi possível acessar esta loja."}
        </p>
        <Link to="/painel-lojista">Voltar ao painel</Link>
      </main>
    );
  }

  return (
    <main className="pech-feed-post-form-page">
      <Link className="pech-feed-form-back" to="/painel-lojista">
        <ArrowLeft size={18} /> Voltar ao painel
      </Link>

      <header className="pech-feed-form-header">
        <span>PUBLICAÇÃO DA LOJA</span>
        <h1>Publicar no feed</h1>
        <p>
          Destaque um produto aprovado de {shop.name} com uma foto ou vídeo.
          A publicação não cria um novo produto no catálogo.
        </p>
      </header>

      {products.length === 0 ? (
        <section className="pech-feed-no-products">
          <h2>Nenhum produto aprovado disponível</h2>
          <p>
            Para publicar no feed, primeiro cadastre um produto e aguarde a aprovação.
          </p>
          <Link to={`/painel-lojista/loja/${shop.id}/produtos/novo`}>
            Cadastrar produto
          </Link>
        </section>
      ) : (
        <form className="pech-feed-post-form" onSubmit={handleSubmit}>
          <label className="pech-feed-field">
            Produto da publicação
            <select
              value={productId}
              onChange={(event) => setProductId(event.target.value)}
              required
            >
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name} — {formatCurrency(product.price)}
                </option>
              ))}
            </select>
          </label>

          {selectedProduct && (
            <div className="pech-feed-selected-product">
              {(() => {
                const productImagePath = getProductPoster(selectedProduct);
                const productImage = productImagePath
                  ? getMediaUrl(productImagePath)
                  : selectedProduct.external_image_url || "";
                return productImage ? <img src={productImage} alt="" /> : null;
              })()}
              <div>
                <strong>{selectedProduct.name}</strong>
                <span>{formatCurrency(selectedProduct.price)}</span>
              </div>
            </div>
          )}

          <label className="pech-feed-field">
            Legenda
            <textarea
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder="Conte por que essa oferta vale a pena..."
              rows={4}
              maxLength={500}
              required
            />
            <small>{caption.length}/500 caracteres</small>
          </label>

          <div className="pech-feed-field">
            <span className="pech-feed-field-label">Imagem ou vídeo</span>
            <label className="pech-feed-upload" htmlFor="feed-media-file">
              <span className="pech-feed-upload-icon">
                {file?.type.startsWith("video/") ? <Video size={24} /> : <ImagePlus size={24} />}
              </span>
              <strong>{file ? file.name : "Escolher mídia da publicação"}</strong>
              <small>JPG, PNG ou WebP até 5 MB · MP4 ou WebM até 25 MB</small>
              <input
                id="feed-media-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                onChange={handleFileChange}
                required
              />
            </label>
          </div>

          {previewUrl && (
            <div className="pech-feed-media-preview">
              <span>Pré-visualização</span>
              {file.type.startsWith("video/") ? (
                <video src={previewUrl} controls playsInline />
              ) : (
                <img src={previewUrl} alt="Prévia da mídia selecionada" />
              )}
            </div>
          )}

          {message && (
            <p className="pech-feed-form-message error" role="alert">
              {message}
            </p>
          )}

          <button type="submit" disabled={submitting || !selectedProduct || !file}>
            {submitting ? (
              <><LoaderCircle className="pech-feed-submit-spinner" size={18} /> Publicando...</>
            ) : (
              "Publicar no feed"
            )}
          </button>
        </form>
      )}
    </main>
  );
}

export default ShopFeedPostForm;
