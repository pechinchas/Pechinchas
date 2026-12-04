import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { supabase } from "../../services/supabase";

function FeedComments({ postId }) {
  const [comments, setComments] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [body, setBody] = useState("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  const loadComments = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    setCurrentUserId(user?.id || null);

    const { data, error } = await supabase
      .from("marketplace_feed_comments")
      .select(`
        id,
        user_id,
        body,
        created_at
      `)
      .eq("post_id", postId)
      .eq("status", "published")
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      setMessage("Não foi possível carregar os comentários.");
      setLoading(false);
      return;
    }

    const userIds = [
      ...new Set(
        (data || []).map((item) => item.user_id)
      ),
    ];

    let profiles = [];

    if (userIds.length > 0) {
      const { data: profileData } = await supabase
        .from("marketplace_public_profiles")
        .select("user_id, display_name")
        .in("user_id", userIds);

      profiles = profileData || [];
    }

    const profileMap = new Map(
      profiles.map((profile) => [
        profile.user_id,
        profile,
      ])
    );

    setComments(
      (data || []).map((comment) => ({
        ...comment,
        author:
          profileMap.get(comment.user_id) || {
            display_name: "Usuário",
          },
      }))
    );

    setLoading(false);
  }, [postId]);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) await loadComments();
    }

    init();

    const channel = supabase
      .channel(`comments-${postId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "marketplace_feed_comments",
          filter: `post_id=eq.${postId}`,
        },
        () => {
          if (active) loadComments();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [postId, loadComments]);


  async function handleSubmit(event) {
    event.preventDefault();

    if (!body.trim()) return;

    setSending(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error(
          "Entre na sua conta para comentar."
        );
      }

      const displayName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        "Usuário";

      const { data: profile } = await supabase
        .from("marketplace_public_profiles")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) {
        const { error: profileError } = await supabase
          .from("marketplace_public_profiles")
          .insert({
            user_id: user.id,
            display_name: displayName,
          });

        if (profileError) throw profileError;
      }

      const { error } = await supabase
        .from("marketplace_feed_comments")
        .insert({
          post_id: postId,
          user_id: user.id,
          body: body.trim(),
        });

      if (error) throw error;

      setBody("");

      await loadComments();
    } catch (error) {
      setMessage(
        error.message ||
        "Não foi possível publicar o comentário."
      );
    } finally {
      setSending(false);
    }
  }

  async function deleteComment(commentId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("marketplace_feed_comments")
      .delete()
      .eq("id", commentId)
      .eq("user_id", user.id);

    if (error) {
      setMessage("Não foi possível excluir o comentário.");
      return;
    }

    await loadComments();
  }

  return (
    <section className="pech-feed-comments">
      <h3>Comentários</h3>

      {loading ? (
        <p>Carregando...</p>
      ) : comments.length === 0 ? (
        <p>Seja a primeira pessoa a comentar!</p>
      ) : (
        comments.map((comment) => (
          <article key={comment.id}>
            <strong>
              {comment.author.display_name}
            </strong>

            <p>{comment.body}</p>

            <small>
              {new Date(
                comment.created_at
              ).toLocaleString("pt-BR")}
            </small>

            {currentUserId === comment.user_id && (
              <button
                type="button"
                onClick={() =>
                  deleteComment(comment.id)
                }
              >
                Excluir
              </button>
            )}
          </article>
        ))
      )}

      <form onSubmit={handleSubmit}>
        <textarea
          value={body}
          onChange={(event) =>
            setBody(event.target.value)
          }
          placeholder="Escreva um comentário..."
          maxLength={1000}
          rows={2}
        />

        <button
          type="submit"
          disabled={sending || !body.trim()}
        >
          {sending ? "Enviando..." : "Comentar"}
        </button>
      </form>

      {message && (
        <p role="status">{message}</p>
      )}
    </section>
  );
}

export default FeedComments;