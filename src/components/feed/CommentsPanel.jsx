import {
  Send,
  X,
} from "lucide-react";

import { useState } from "react";

import { useFeed } from "../../context/FeedContext";

function CommentsPanel({
  postId,
  isOpen,
  onClose,
}) {
  const [commentText, setCommentText] =
    useState("");

  const {
    comments,
    addComment,
  } = useFeed();

  const postComments =
    comments[postId] || [];

  function handleSubmit(event) {
    event.preventDefault();

    if (!commentText.trim()) {
      return;
    }

    addComment(postId, commentText);

    setCommentText("");
  }

  if (!isOpen) {
    return null;
  }

  return (
    <aside className="comments-panel">
      <header>
        <div>
          <strong>Comentários</strong>

          <span>
            {postComments.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar comentários"
        >
          <X size={20} />
        </button>
      </header>

      <div className="comments-list">
        {postComments.length === 0 ? (
          <p className="empty-comments">
            Seja a primeira pessoa a comentar.
          </p>
        ) : (
          postComments.map((comment) => (
            <article key={comment.id}>
              <strong>
                {comment.author}
              </strong>

              <p>{comment.text}</p>
            </article>
          ))
        )}
      </div>
            <form
        className="comment-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          placeholder="Escreva um comentário..."
          value={commentText}
          onChange={(event) =>
            setCommentText(event.target.value)
          }
          maxLength={180}
        />

        <button
          type="submit"
          aria-label="Enviar comentário"
        >
          <Send size={18} />
        </button>
      </form>
    </aside>
  );
}

export default CommentsPanel;
