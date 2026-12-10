import {
  ChevronDown,
  ChevronUp,
  Flame,
  Users,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import FeedPost from "../components/feed/FeedPost";
import { getCommunityFeed } from "../services/feedService";
import { useFeed } from "../context/FeedContext";

const PAGE_SIZE = 10;

function OffersFeed() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("for-you");
  const [activePostId, setActivePostId] = useState(null);

  const [communityPosts, setCommunityPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loaderRef = useRef(null);
  const viewportRef = useRef(null);

  const { followedStores } = useFeed();

  // Carregamento inicial
  useEffect(() => {
    async function loadInitialPosts() {
      try {
        const posts = await getCommunityFeed({
          from: 0,
          to: PAGE_SIZE - 1,
        });

        setCommunityPosts(posts);
        setHasMore(posts.length === PAGE_SIZE);
        setLoadError("");
      } catch (error) {
        console.error("Erro ao carregar Feed:", error);
        setLoadError("Não foi possível carregar as publicações. Atualize a página e tente novamente.");
      } finally {
        setLoading(false);
      }
    }

    loadInitialPosts();
  }, []);

  // Carregamento das próximas publicações
  const loadMoreCommunityPosts = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);

    try {
      const nextPosts = await getCommunityFeed({
        from: communityPosts.length,
        to: communityPosts.length + PAGE_SIZE - 1,
      });

      setCommunityPosts((previous) => [
        ...previous,
        ...nextPosts,
      ]);

      if (nextPosts.length < PAGE_SIZE) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Erro ao carregar mais ofertas:", error);
    } finally {
      setLoadingMore(false);
    }
  }, [communityPosts.length, hasMore, loadingMore]);

  // Navegação pelo teclado (setas para cima e para baixo)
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

  const visiblePosts = useMemo(() => {
    const validPosts = communityPosts.filter((post) => post.product);

    if (activeTab === "following") {
      return validPosts.filter((post) =>
        followedStores.includes(post.store)
      );
    }

    return validPosts;
  }, [activeTab, followedStores, communityPosts]);

  // Carregamento progressivo dentro do contêiner
  useEffect(() => {
    const loader = loaderRef.current;
    const viewport = viewportRef.current;

    if (!loader || !viewport || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];

        if (firstEntry.isIntersecting && !loadingMore) {
          loadMoreCommunityPosts();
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
  }, [hasMore, loadingMore, loadMoreCommunityPosts]);

  // Identifica a publicação predominante na área de rolagem
  useEffect(() => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const elements = viewport.querySelectorAll("[data-feed-id]");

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
          setActivePostId(mostVisible.target.dataset.feedId);
        }
      },
      {
        root: viewport,
        threshold: [0.6, 0.8, 1],
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
    };
  }, [visiblePosts, activeTab]);

  if (loading) {
    return (
      <main className="offers-feed-page">
        <p>Carregando feed de ofertas...</p>
      </main>
    );
  }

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
          className={activeTab === "for-you" ? "active" : ""}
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
          className={activeTab === "following" ? "active" : ""}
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
            {loadError
              ? "O feed não pôde ser carregado."
              : activeTab === "following"
                ? "Você ainda não segue nenhuma loja com publicações."
                : "Nenhuma oferta publicada no feed ainda."}
          </h2>

          <p>
            {loadError || (activeTab === "following"
              ? 'Volte para "Para você" e siga as lojas que mais interessam.'
              : "Volte em breve para conferir as novidades.")}
          </p>

          {loadError && (
            <button type="button" onClick={() => window.location.reload()}>
              Tentar novamente
            </button>
          )}

          {activeTab === "following" && (
            <button
              type="button"
              onClick={() => setActiveTab("for-you")}
            >
              Explorar ofertas
            </button>
          )}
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
              isActive={String(activePostId) === String(post.id)}
            />
          ))}

          <div
            ref={loaderRef}
            className="feed-loader"
          >
            {hasMore
              ? "Carregando mais ofertas..."
              : "Você chegou ao fim das ofertas disponíveis."}
          </div>
        </section>
      )}

      <div className="feed-step-controls" aria-label="Navegar pelas ofertas">
        <button
          type="button"
          onClick={() =>
            viewportRef.current?.scrollBy({
              top: -viewportRef.current.clientHeight,
              behavior: "smooth",
            })
          }
          aria-label="Oferta anterior"
          title="Oferta anterior"
        >
          <ChevronUp size={22} />
        </button>
        <button
          type="button"
          onClick={() =>
            viewportRef.current?.scrollBy({
              top: viewportRef.current.clientHeight,
              behavior: "smooth",
            })
          }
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