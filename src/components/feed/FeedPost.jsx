import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MessageCircle, Scale, Share2, ShoppingBag, Store, Eye } from "lucide-react";
import CommentsPanel from "./CommentsPanel";
import FeedMedia from "./FeedMedia";
import FollowShopButton from "../store/FollowShopButton";
import { useComparator } from "../../context/ComparatorContext";
import { useFeed } from "../../context/FeedContext";
import { useWishlist } from "../../context/useWishlist";
import { formatCurrency } from "../../utils/formatCurrency";

export default function FeedPost({ post, product, isActive = false }) {
  const navigate = useNavigate();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const { addProduct } = useComparator();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { comments, isFollowing, toggleFollowStore, isLiked, toggleLike } = useFeed();

  const saved = product ? isInWishlist(product.id) : false;
  const liked = isLiked(post.id);
  const following = isFollowing(post.store);
  const commentCount = comments[post.id]?.length || 0;
  const shopId = post.shop?.id || product?.shop?.id;

  function handleFavorite() {
    if (!product) return;
    if (saved) removeFromWishlist(product.id);
    else addToWishlist(product, { source: "feed" });
  }

  function handleCompare() {
    if (!product) return;
    const result = addProduct(product);
    if (result.success) navigate("/comparador");
    else window.alert(result.message);
  }

  async function handleShare() {
    if (!product) return;
    const url = `${window.location.origin}/produto/${product.id}`;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        window.alert("Link copiado!");
      }
    } catch (error) {
      if (error?.name !== "AbortError") window.alert("Não foi possível compartilhar este link.");
    }
  }

  if (!product) return null;

  return (
    <article className={`feed-post ${isActive ? "is-active" : ""}`} data-feed-id={post.id}>
      <FeedMedia key={post.id} post={post} product={product} isActive={isActive} />
      <div className="feed-vignette" />
      <header className="feed-overlay-header">
        <div className="feed-store-avatar"><Store size={19} /></div>
        <div className="feed-store-info">
          <strong>{post.store}</strong>
          <span>{post.storeUsername} · {post.publishedAt}</span>
        </div>
        {shopId ? (
          <FollowShopButton shopId={shopId} className="follow-store-button" />
        ) : (
          <button
            type="button"
            className={`follow-store-button ${following ? "following" : ""}`}
            onClick={() => toggleFollowStore(post.store)}
          >
            {following ? "Seguindo" : "Seguir"}
          </button>
        )}
      </header>
      <div className="feed-side-actions" aria-label="Ações da publicação">
        <button type="button" className={liked ? "active liked" : ""} onClick={() => toggleLike(post.id)} aria-label="Curtir oferta">
          <Heart fill={liked ? "currentColor" : "none"} />
          <span>{(Number(post.likes || 0) + (liked ? 1 : 0)).toLocaleString("pt-BR")}</span>
        </button>
        <button type="button" onClick={() => setCommentsOpen(true)} aria-label="Comentários">
          <MessageCircle />
          <span>{commentCount}</span>
        </button>
        <button type="button" className={saved ? "active" : ""} onClick={handleFavorite} aria-label="Salvar produto">
          <ShoppingBag />
          <span>{saved ? "Salvo" : "Salvar"}</span>
        </button>
        <button type="button" onClick={handleCompare} aria-label="Comparar produto">
          <Scale />
          <span>Comparar</span>
        </button>
        <button type="button" onClick={handleShare} aria-label="Compartilhar oferta">
          <Share2 />
          <span>Enviar</span>
        </button>
      </div>
      <div className="feed-bottom-overlay">
        <div className="feed-engagement">
          <span><Eye size={14} /> {Number(post.views || 0).toLocaleString("pt-BR")} visualizações</span>
          {post.sponsored && <span className="sponsored-label">Patrocinado</span>}
        </div>
        <p className="feed-caption"><strong>{post.store}</strong> {post.caption}</p>
        <button type="button" className="feed-product-summary" onClick={() => navigate(`/produto/${product.id}`)}>
          <img src={product.image} alt="" />
          <span className="feed-product-name">{product.name}<strong>{formatCurrency(product.price)}</strong></span>
          {product.discount > 0 && <span className="feed-discount">-{product.discount}%</span>}
        </button>
        <button type="button" className="feed-offer-button" onClick={() => navigate(`/produto/${product.id}`)}>
          <ShoppingBag size={18} /> Ver oferta
        </button>
      </div>
      <CommentsPanel postId={post.id} isOpen={commentsOpen} onClose={() => setCommentsOpen(false)} />
    </article>
  );
}