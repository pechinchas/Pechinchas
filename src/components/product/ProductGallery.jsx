import { useState } from "react";
import { Play } from "lucide-react";

function ProductGallery({ product }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevProductId, setPrevProductId] = useState(product.id);

  if (product.id !== prevProductId) {
    setPrevProductId(product.id);
    setActiveIndex(0);
  }

  const media =
    Array.isArray(product.media) &&
    product.media.length > 0
      ? product.media
      : [
          {
            type: "image",
            src: product.image,
            alt: product.name,
          },
        ];

  const activeMedia =
    media[activeIndex] || media[0];

  return (
    <div className="pech-product-gallery">
      <div className="pech-gallery-main">
        {activeMedia.type === "video" ? (
          <video
            key={activeMedia.src}
            src={activeMedia.src}
            poster={activeMedia.poster}
            controls
            playsInline
            preload="metadata"
          />
        ) : (
          <img
            key={activeMedia.src}
            src={activeMedia.src}
            alt={
              activeMedia.alt ||
              product.name
            }
          />
        )}
      </div>

      {media.length > 1 && (
        <div
          className="pech-gallery-thumbnails"
          aria-label="Mídias do produto"
        >
          {media.map((item, index) => (
            <button
              key={`${item.src}-${index}`}
              type="button"
              className={
                activeIndex === index
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveIndex(index)
              }
              aria-label={
                item.type === "video"
                  ? `Ver vídeo ${index + 1}`
                  : `Ver imagem ${index + 1}`
              }
              aria-pressed={
                activeIndex === index
              }
            >
              <img
                src={
                  item.type === "video"
                    ? item.poster
                    : item.src
                }
                alt=""
              />

              {item.type === "video" && (
                <span className="pech-gallery-play">
                  <Play size={16} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;