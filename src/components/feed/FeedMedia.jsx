import { Pause, Play, Volume2, VolumeX, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function FeedMedia({ post, product, isActive = false }) {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [imageSrc, setImageSrc] = useState(
    post.mediaType === "image" ? post.media : post.poster || product?.image
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isActive) {
      video.pause();
      return;
    }

    video.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => setPlaying(false));
    }
  }, [isActive, post.media]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  if (post.mediaType === "video" && !mediaFailed) {
    return (
      <div className="feed-media">
        <video
          ref={videoRef}
          src={post.media}
          poster={post.poster || product?.image || undefined}
          muted={muted}
          loop
          playsInline
          preload={isActive ? "auto" : "none"}
          onError={() => setMediaFailed(true)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button
          type="button"
          className="feed-video-center-button"
          onClick={toggleVideo}
          aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
        >
          {playing ? <Pause size={25} /> : <Play size={25} />}
        </button>
        <button
          type="button"
          className="feed-video-sound-button"
          onClick={toggleMute}
          aria-label={muted ? "Ativar som" : "Desativar som"}
        >
          {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
      </div>
    );
  }

  return (
    <div className="feed-media">
      <img
        src={imageSrc || product?.image}
        alt={product?.name || "Mídia da oferta"}
        onError={() => setImageSrc(product?.image || "")}
      />
      <button
        type="button"
        className="feed-media-product-link"
        onClick={() => product?.id && navigate(`/produto/${product.id}`)}
      >
        <ShoppingBag size={16} /> Ver produto
      </button>
    </div>
  );
}