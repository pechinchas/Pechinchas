import {
  Eye,
  Heart,
  MessageCircle,
  Scale,
  Share2,
  ShoppingBag,
  Store,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import CommentsPanel from "./CommentsPanel";
import FeedMedia from "./FeedMedia";

import { useComparator } from "../../context/ComparatorContext";
import { useFeed } from "../../context/FeedContext";
import { useWishlist } from "../../context/useWishlist";
import { formatCurrency } from "../../utils/formatCurrency";

function FeedPost({
  post,
  product,
}) {
  const navigate = useNavigate();

  const [commentsOpen, setCommentsOpen] =
    useState(false);

  const {
    addProduct,
  } = useComparator();

  const {
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useWishlist();

  const {
    comments,
    isFollowing,
    toggleFollowStore,
  } = useFeed();

  const saved =
    isInWishlist(product.id);

  const following =
    isFollowing(post.store);

  const commentCount =
    comments[post.id]?.length || 0;

      function handleFavorite() {
    if (saved) {
      removeFromWishlist(product.id);
      return;
    }

    addToWishlist(product, {
      source: "feed",
    });
  }

  function handleCompare() {
    const result = addProduct(product);

    window.alert(result.message);

    if (result.success) {
      navigate("/comparador");
    }
  }

  function handleShare() {
    const productUrl =
      `${window.location.origin}/produto/${product.id}`;

    navigator.clipboard
      ?.writeText(productUrl)
      .then(() => {
        window.alert(
          "Link do produto copiado."
        );
      })
      .catch(() => {
        window.alert(
          "Não foi possível copiar o link."
        );
      });
  }

    return (
    <article className="feed-post">
      <header className="feed-post-header">
        <button
          type="button"
          className="feed-store-avatar"
          onClick={() =>
            navigate(
              `/loja/${encodeURIComponent(post.store)}`
            )
          }
        >
          <Store size={21} />
        </button>

        <button
          type="button"
          className="feed-store-info"
          onClick={() =>
            navigate(
              `/loja/${encodeURIComponent(post.store)}`
            )
          }
        >
          <strong>{post.store}</strong>

          <span>
            {post.storeUsername} ·{" "}
            {post.publishedAt}
          </span>
        </button>

        <button
          type="button"
          className={`follow-store-button ${
            following ? "following" : ""
          }`}
          onClick={() =>
            toggleFollowStore(post.store)
          }
        >
          {following
            ? "Seguindo"
            : "Seguir"}
        </button>
      </header>
          <FeedMedia
        post={post}
        product={product}
      />
            <div className="feed-actions">
        <button
          type="button"
          className={saved ? "active" : ""}
          onClick={handleFavorite}
        >
          <Heart
            size={22}
            fill={
              saved
                ? "currentColor"
                : "none"
            }
          />

          <span>
            {saved
              ? "Salvo"
              : "Salvar"}
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            setCommentsOpen(true)
          }
        >
          <MessageCircle size={22} />

          <span>
            {commentCount}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCompare}
        >
          <Scale size={22} />

          <span>Comparar</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
        >
          <Share2 size={22} />

          <span>Compartilhar</span>
        </button>
      </div>
            <div className="feed-post-content">
        <div className="feed-engagement">
          <span>
            <Heart size={15} />
            {post.likes.toLocaleString("pt-BR")}
          </span>

          <span>
            <Eye size={15} />
            {post.views.toLocaleString("pt-BR")}
          </span>
        </div>

        {post.sponsored && (
          <span className="sponsored-label">
            Patrocinado
          </span>
        )}

        <p className="feed-caption">
          <strong>{post.store}</strong>{" "}
          {post.caption}
        </p>

        <button
          type="button"
          className="feed-product-summary"
          onClick={() =>
            navigate(`/produto/${product.id}`)
          }
        >
          <div>
            <span>{product.name}</span>

            <strong>
              {formatCurrency(product.price)}
            </strong>
          </div>

          {product.discount > 0 && (
            <span className="feed-discount">
              -{product.discount}%
            </span>
          )}
        </button>

        <button
          type="button"
          className="feed-offer-button"
          onClick={() =>
            navigate(`/produto/${product.id}`)
          }
        >
          <ShoppingBag size={18} />
          Ver oferta
        </button>
      </div>
            <CommentsPanel
        postId={post.id}
        isOpen={commentsOpen}
        onClose={() =>
          setCommentsOpen(false)
        }
      />
    </article>
  );
}

export default FeedPost;