import {
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

function FeedMedia({ post, product }) {
  const navigate = useNavigate();

  const videoRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  function openProduct() {
    navigate(`/produto/${product.id}`);
  }

  function toggleVideo() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    if (video.paused) {
      video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  function toggleMute() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.muted = !video.muted;
    setMuted(video.muted);
  }

    if (post.mediaType === "video") {
    return (
      <div className="feed-media">
        <video
          ref={videoRef}
          src={post.media}
          poster={post.poster}
          muted={muted}
          loop
          playsInline
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />

        <button
          type="button"
          className="feed-video-center-button"
          onClick={toggleVideo}
          aria-label={
            playing
              ? "Pausar vídeo"
              : "Reproduzir vídeo"
          }
        >
          {playing ? (
            <Pause size={28} />
          ) : (
            <Play size={28} />
          )}
        </button>

        <button
          type="button"
          className="feed-video-sound-button"
          onClick={toggleMute}
          aria-label={
            muted
              ? "Ativar som"
              : "Desativar som"
          }
        >
          {muted ? (
            <VolumeX size={20} />
          ) : (
            <Volume2 size={20} />
          )}
        </button>

        <button
          type="button"
          className="feed-product-hotspot"
          onClick={openProduct}
        >
          Ver produto
        </button>
      </div>
    );
  }

    return (
    <div className="feed-media">
      <button
        type="button"
        className="feed-image-button"
        onClick={openProduct}
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <img
          src={post.media}
          alt={product.name}
        />
      </button>
    </div>
  );
}

export default FeedMedia;
