import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useNotifications } from
  "./NotificationContext";
import { initialFeedComments } from "../data/feedComments";

/* eslint-disable react-refresh/only-export-components */

const FeedContext = createContext();

export function FeedProvider({ children }) {
  const { logActivity } = useNotifications();

  const [followedStores, setFollowedStores] =
    useState(() => {
      try {
        const saved = localStorage.getItem(
          "pechinchas-followed-stores"
        );

        return saved
          ? JSON.parse(saved)
          : [];
      } catch {
        return [];
      }
    });

  const [comments, setComments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pechinchas-feed-comments") || "null") || initialFeedComments;
    } catch { return initialFeedComments; }
  });
  const [likedPosts, setLikedPosts] = useState(() => {
    try { return JSON.parse(localStorage.getItem("pechinchas-feed-likes") || "[]"); }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("pechinchas-feed-comments", JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem("pechinchas-feed-likes", JSON.stringify(likedPosts));
  }, [likedPosts]);

  function isLiked(postId) { return likedPosts.includes(postId); }

  function toggleLike(postId) {
    setLikedPosts((current) => current.includes(postId)
      ? current.filter((id) => id !== postId)
      : [...current, postId]);
  }

  useEffect(() => {
    localStorage.setItem(
      "pechinchas-followed-stores",
      JSON.stringify(followedStores)
    );
  }, [followedStores]);

  function isFollowing(store) {
    return followedStores.includes(store);
  }

  function toggleFollowStore(store) {
    const following =
      followedStores.includes(store);

    setFollowedStores((current) => {
      if (current.includes(store)) {
        return current.filter(
          (item) => item !== store
        );
      }

      return [...current, store];
    });

    void logActivity({
      action: following
        ? "store_unfollowed"
        : "store_followed",

      summary: following
        ? `Deixou de seguir a loja ${store}`
        : `Começou a seguir a loja ${store}`,

      targetPath:
        `/loja/${encodeURIComponent(store)}`,
    }).catch(console.error);
  }

  function addComment(postId, text) {
    const trimmedText = text.trim();

    if (!trimmedText) {
      return;
    }

    const newComment = {
      id: Date.now(),
      author: "Você",
      text: trimmedText,
    };

    setComments((current) => ({
      ...current,

      [postId]: [
        ...(current[postId] || []),
        newComment,
      ],
    }));
  }

  return (
    <FeedContext.Provider
      value={{
        followedStores,
        comments,
        likedPosts,
        isLiked,
        toggleLike,
        isFollowing,
        toggleFollowStore,
        addComment,
      }}
    >
      {children}
    </FeedContext.Provider>
  );
}

export function useFeed() {
  return useContext(FeedContext);
}