import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { initialFeedComments } from "../data/feedComments";

/* eslint-disable react-refresh/only-export-components */

const FeedContext = createContext();

export function FeedProvider({ children }) {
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

  const [comments, setComments] =
    useState(initialFeedComments);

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
    setFollowedStores((current) => {
      if (current.includes(store)) {
        return current.filter(
          (item) => item !== store
        );
      }

      return [...current, store];
    });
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