
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Users,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("for-you");

  const [activePostId, setActivePostId] = useState(null);

  const [visibleCount, setVisibleCount] = useState({
    tab: "for-you",
    count: POSTS_PER_LOAD,
  });

  const currentVisibleCount =
    visibleCount.tab === activeTab
      ? visibleCount.count
      : POSTS_PER_LOAD;

  const loaderRef = useRef(null);
  const viewportRef = useRef(null);

  const { followedStores } = useFeed();

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      const viewport = viewportRef.current;
      if (!viewport) return;
      event.preventDefault();
      viewport.scrollBy({
        top: (event.key === "ArrowDown" ? 1 : -1) * viewport.clientHeight,
        behavior: "smooth",
      });
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const postsWithProducts = useMemo(() => {
    return feedPosts
      .map((post) => {
        const product = products.find(
          (item) => item.id === post.productId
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
      return postsWithProducts.filter((post) =>
        followedStores.includes(post.store)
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

  // Carregamento progressivo dentro do contêiner
  useEffect(() => {
    const loader = loaderRef.current;
    const viewport = viewportRef.current;

    if (!loader || !viewport) {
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
        root: viewport,
        rootMargin: "200px",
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

  // Identifica a publicação predominante na área de rolagem
  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const elements = viewport.querySelectorAll(
      "[data-feed-id]"
    );

    if (elements.length === 0) {
      setActivePostId(null);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const mostVisible = entries
          .filter(
            (entry) =>
              entry.isIntersecting &&
              entry.intersectionRatio >= 0.6
          )
          .sort(
            (a, b) =>
              b.intersectionRatio -
              a.intersectionRatio
          )[0];

        if (mostVisible) {
          setActivePostId(
            Number(mostVisible.target.dataset.feedId)
          );
        }
      },
      {
        root: viewport,
        threshold: [0.6, 0.8, 1],
      }
    );

    elements.forEach((element) =>
      observer.observe(element)
    );

    return () => {
      observer.disconnect();
    };
  }, [visiblePosts, activeTab]);

  return (
    <main className="offers-feed-page">
      <button
        type="button"
        className="feed-exit-button"
        onClick={() => navigate("/")}
        aria-label="Sair do feed de ofertas"
        title="Sair do feed"
      >
        <X size={22} />
      </button>

      <header className="feed-page-header">
        <div>
          <span className="feed-eyebrow">
            <Flame size={18} />
            Descobrir ofertas
          </span>

          <h1>Feed de ofertas</h1>

          <p>Deslize para descobrir a próxima oferta</p>
        </div>
      </header>

      <nav
        className="feed-tabs"
        aria-label="Tipos de feed"
      >
        <button
          type="button"
          className={
            activeTab === "for-you" ? "active" : ""
          }
          onClick={() => {
            setActiveTab("for-you");
            setActivePostId(null);
          }}
        >
          <Flame size={18} />
          Para você
        </button>

        <button
          type="button"
          className={
            activeTab === "following" ? "active" : ""
          }
          onClick={() => {
            setActiveTab("following");
            setActivePostId(null);
          }}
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
            onClick={() => setActiveTab("for-you")}
          >
            Explorar ofertas
          </button>
        </section>
      ) : (
        <section
          className="feed-stream pech-reels-viewport"
          ref={viewportRef}
          aria-label="Feed vertical de ofertas"
        >
          {visiblePosts.map((post) => (
            <FeedPost
              key={post.id}
              post={post}
              product={post.product}
              isActive={activePostId === post.id}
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

      <div className="feed-step-controls" aria-label="Navegar pelas ofertas">
        <button
          type="button"
          onClick={() => viewportRef.current?.scrollBy({ top: -viewportRef.current.clientHeight, behavior: "smooth" })}
          aria-label="Oferta anterior"
          title="Oferta anterior"
        >
          <ChevronUp size={22} />
        </button>
        <button
          type="button"
          onClick={() => viewportRef.current?.scrollBy({ top: viewportRef.current.clientHeight, behavior: "smooth" })}
          aria-label="Próxima oferta"
          title="Próxima oferta"
        >
          <ChevronDown size={22} />
        </button>
      </div>

    </main>
  );
}

export default OffersFeed;
