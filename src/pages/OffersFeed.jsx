import {
  ArrowUp,
  Flame,
  Users,
} from "lucide-react";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import FeedPost from "../components/feed/FeedPost";

import { feedPosts } from "../data/feedPosts";
import { products } from "../data/products";
import { useFeed } from "../context/FeedContext";
const POSTS_PER_LOAD = 5;

function OffersFeed() {
  const [activeTab, setActiveTab] =
    useState("for-you");

const [visibleCount, setVisibleCount] =
  useState({
    tab: "for-you",
    count: POSTS_PER_LOAD,
  });

const currentVisibleCount =
  visibleCount.tab === activeTab
    ? visibleCount.count
    : POSTS_PER_LOAD;

  const loaderRef = useRef(null);

  const {
    followedStores,
  } = useFeed();
    const postsWithProducts = useMemo(() => {
    return feedPosts
      .map((post) => {
        const product = products.find(
          (item) =>
            item.id === post.productId
        );

        return {
          ...post,
          product,
        };
      })
      .filter((post) => post.product);
  }, []);
    const filteredPosts = useMemo(() => {
    if (activeTab === "following") {
      return postsWithProducts.filter(
        (post) =>
          followedStores.includes(
            post.store
          )
      );
    }

    return postsWithProducts;
  }, [
    activeTab,
    followedStores,
    postsWithProducts,
  ]);
    const visiblePosts = filteredPosts.slice(
  0,
  currentVisibleCount
);

  
  useEffect(() => {
    const loader = loaderRef.current;

    if (!loader) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];

        if (
          firstEntry.isIntersecting &&
          currentVisibleCount < filteredPosts.length
        ) {
          setVisibleCount((current) => {
            const countForActiveTab =
              current.tab === activeTab
                ? current.count
                : POSTS_PER_LOAD;

            return {
              tab: activeTab,
              count: Math.min(
                countForActiveTab + POSTS_PER_LOAD,
                filteredPosts.length
              ),
            };
          });
        }
      },
      {
        rootMargin: "300px",
      }
    );

    observer.observe(loader);

    return () => {
      observer.disconnect();
    };
  }, [
    activeTab,
    currentVisibleCount,
    filteredPosts.length,
  ]);

  

    return (
    <main className="offers-feed-page">
      <header className="feed-page-header">
        <div>
          <span className="feed-eyebrow">
            <Flame size={18} />
            Descobrir ofertas
          </span>

          <h1>Feed de ofertas</h1>

          <p>
            Descubra produtos, acompanhe lojas
            e encontre oportunidades de compra.
          </p>
        </div>
      </header>

      <nav
        className="feed-tabs"
        aria-label="Tipos de feed"
      >
        <button
          type="button"
          className={
            activeTab === "for-you"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("for-you")
          }
        >
          <Flame size={18} />
          Para você
        </button>

        <button
          type="button"
          className={
            activeTab === "following"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("following")
          }
        >
          <Users size={18} />
          Seguindo
        </button>
      </nav>
            {visiblePosts.length === 0 ? (
        <section className="empty-feed">
          <Users size={48} />

          <h2>
            Você ainda não segue nenhuma
            loja com publicações.
          </h2>

          <p>
            Volte para "Para você" e siga
            as lojas que mais interessam.
          </p>

          <button
            type="button"
            onClick={() =>
              setActiveTab("for-you")
            }
          >
            Explorar ofertas
          </button>
        </section>
      ) : (
        <section className="feed-stream">
          {visiblePosts.map((post) => (
            <FeedPost
              key={post.id}
              post={post}
              product={post.product}
            />
          ))}

          <div
            ref={loaderRef}
            className="feed-loader"
          >
            {currentVisibleCount < filteredPosts.length
  ? "Carregando mais ofertas..."
  : "Você chegou ao fim das ofertas disponíveis."}
          </div>
        </section>
      )}
            <button
        type="button"
        className="back-to-top-button"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
        aria-label="Voltar ao topo"
      >
        <ArrowUp size={20} />
      </button>
    </main>
  );
}

export default OffersFeed;