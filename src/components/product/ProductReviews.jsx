import { useCallback, useEffect, useState } from "react";

import { useCatalog } from "../../context/CatalogContext";
import { supabase } from "../../services/supabase";

function ProductReviews({ productId }) {
  const { updateProductReviews } = useCatalog();

  const [reviews, setReviews] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const loadReviews = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setCurrentUserId(user?.id || null);

    const { data, error } = await supabase
      .from("marketplace_product_reviews")
      .select(`
        id,
        user_id,
        rating,
        title,
        body,
        created_at
      `)
      .eq("product_id", productId)
      .eq("status", "published")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      setMessage("Não foi possível carregar as avaliações.");
      setLoading(false);
      return;
    }

    const userIds = [
      ...new Set((data || []).map((item) => item.user_id)),
    ];

    let profiles = [];

    if (userIds.length > 0) {
      const { data: profileData } = await supabase
        .from("marketplace_public_profiles")
        .select("user_id, display_name, avatar_path")
        .in("user_id", userIds);

      profiles = profileData || [];
    }

    const profileMap = new Map(
      profiles.map((profile) => [
        profile.user_id,
        profile,
      ])
    );

    const currentUserFallbackName =
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      user?.email?.split("@")[0] ||
      "Usuário";

    const currentUserAvatar =
      user?.user_metadata?.avatar_url ||
      user?.user_metadata?.picture ||
      null;

    const formattedReviews = (data || []).map((review) => {
      const profile = profileMap.get(review.user_id);
      const isCurrentUser = user?.id === review.user_id;

      const resolvedName =
        profile?.display_name &&
        profile.display_name !== "Usuário"
          ? profile.display_name
          : isCurrentUser
            ? currentUserFallbackName
            : profile?.display_name || "Usuário";

      const resolvedAvatar =
        profile?.avatar_path ||
        (isCurrentUser ? currentUserAvatar : null);

      return {
        ...review,
        author: {
          display_name: resolvedName,
          avatar_path: resolvedAvatar,
        },
      };
    });

    setReviews(formattedReviews);
    updateProductReviews(productId, formattedReviews);
    setLoading(false);
  }, [productId, updateProductReviews]);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await loadReviews();
    }

    init();

    return () => {
      active = false;
    };
  }, [loadReviews]);

  async function handleSubmit(event) {
    event.preventDefault();

    setSending(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error(
          "Entre na sua conta para avaliar este produto."
        );
      }

      const displayName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split("@")[0] ||
        "Usuário";

      const avatarUrl =
        user.user_metadata?.avatar_url ||
        user.user_metadata?.picture ||
        null;

      const { error: profileError } = await supabase
        .from("marketplace_public_profiles")
        .upsert(
          {
            user_id: user.id,
            display_name: displayName,
            ...(avatarUrl ? { avatar_path: avatarUrl } : {}),
          },
          {
            onConflict: "user_id",
          }
        );

      if (profileError) throw profileError;

      const { error } = await supabase
        .from("marketplace_product_reviews")
        .upsert(
          {
            product_id: productId,
            user_id: user.id,
            rating: Number(rating),
            title: title.trim(),
            body: body.trim(),
          },
          {
            onConflict: "product_id,user_id",
          }
        );

      if (error) throw error;

      setTitle("");
      setBody("");
      setRating(5);

      setMessage("Sua avaliação foi salva!");

      await loadReviews();
    } catch (error) {
      setMessage(
        error.message ||
          "Não foi possível enviar sua avaliação."
      );
    } finally {
      setSending(false);
    }
  }

  async function deleteReview(reviewId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("marketplace_product_reviews")
      .delete()
      .eq("id", reviewId)
      .eq("user_id", user.id);

    if (error) {
      setMessage("Não foi possível excluir a avaliação.");
      return;
    }

    await loadReviews();
  }

  const average =
    reviews.length > 0
      ? reviews.reduce(
          (sum, review) => sum + review.rating,
          0
        ) / reviews.length
      : 0;

  return (
    <section className="pech-product-reviews">
      <header>
        <h2>Avaliações dos consumidores</h2>

        <div>
          <strong>
            {average.toFixed(1)} / 5
          </strong>

          <span>
            {reviews.length} avaliação(ões)
          </span>
        </div>
      </header>

      <form onSubmit={handleSubmit}>
        <h3>Conte sua experiência</h3>

        <label>
          Sua nota
          <select
            value={rating}
            onChange={(event) =>
              setRating(Number(event.target.value))
            }
          >
            <option value={5}>5 estrelas</option>
            <option value={4}>4 estrelas</option>
            <option value={3}>3 estrelas</option>
            <option value={2}>2 estrelas</option>
            <option value={1}>1 estrela</option>
          </select>
        </label>

        <label>
          Título
          <input
            value={title}
            onChange={(event) =>
              setTitle(event.target.value)
            }
            maxLength={100}
            placeholder="Resuma sua avaliação"
          />
        </label>

        <label>
          Comentário
          <textarea
            value={body}
            onChange={(event) =>
              setBody(event.target.value)
            }
            maxLength={1500}
            rows={4}
            placeholder="Conte o que achou do produto..."
          />
        </label>

        {message && (
          <p role="status">{message}</p>
        )}

        <button
          type="submit"
          disabled={
            sending ||
            (!title.trim() && !body.trim())
          }
        >
          {sending
            ? "Enviando..."
            : "Publicar avaliação"}
        </button>
      </form>

      <div className="pech-reviews-list">
        {loading ? (
          <p>Carregando avaliações...</p>
        ) : reviews.length === 0 ? (
          <p>
            Este produto ainda não recebeu avaliações.
            Seja o primeiro a compartilhar sua experiência!
          </p>
        ) : (
          reviews.map((review) => {
            const authorName =
              review.author?.display_name || "Usuário";
            const initial = authorName
              .trim()
              .charAt(0)
              .toUpperCase();
            const avatarUrl = review.author?.avatar_path;

            return (
              <article key={review.id}>
                <header>
                  <div className="pech-review-author">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={authorName}
                        className="pech-review-avatar-img"
                      />
                    ) : (
                      <span
                        className="pech-review-avatar"
                        aria-hidden="true"
                      >
                        {initial}
                      </span>
                    )}
                    <strong>{authorName}</strong>
                  </div>

                  <span className="pech-review-stars">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </header>

                {review.title && (
                  <h3>{review.title}</h3>
                )}

                <p>{review.body}</p>

                <small>
                  {new Date(
                    review.created_at
                  ).toLocaleDateString("pt-BR")}
                </small>

                {currentUserId === review.user_id && (
                  <button
                    type="button"
                    onClick={() => deleteReview(review.id)}
                  >
                    Excluir minha avaliação
                  </button>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default ProductReviews;