import { useEffect, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Link } from "react-router-dom";

const slides = [
  {
    id: "ofertas",
    image: "/banners/banner-ofertas.jpg",
    title: "Pechinchas de todo o Brasil",
    description:
      "Descubra produtos com preços interessantes e compare antes de comprar.",
    button: "Explorar ofertas",
    href: "/ofertas",
  },

  {
    id: "lojas",
    image: "/banners/banner-lojas.jpg",
    title: "Valorize os negócios brasileiros",
    description:
      "Conheça pequenos lojistas, marcas nacionais e diferentes oportunidades.",
    button: "Conhecer lojas",
    href: "/lojas",
  },

  {
    id: "brechos",
    image: "/banners/banner-brechos.jpg",
    title: "Preço bom também é consumo consciente",
    description:
      "Descubra brechós e produtos de segunda mão em bom estado.",
    button: "Explorar brechós",
    href: "/lojas?tipo=brecho",
  },
];

function HomeCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const [paused, setPaused] = useState(false);

  const activeSlide = slides[activeIndex];

  function previousSlide() {
    setActiveIndex(
      (current) =>
        (current - 1 + slides.length) %
        slides.length
    );
  }

  function nextSlide() {
    setActiveIndex(
      (current) =>
        (current + 1) % slides.length
    );
  }

  useEffect(() => {
    if (paused) return;

    const prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex(
        (current) =>
          (current + 1) % slides.length
      );
    }, 5500);

    return () => {
      window.clearInterval(timer);
    };
  }, [paused]);

  return (
    <section
      className="home-carousel"
      aria-label="Destaques do Pechincha$"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (
          !event.currentTarget.contains(
            event.relatedTarget
          )
        ) {
          setPaused(false);
        }
      }}
    >
      <div
        className="home-carousel-slide"
        key={activeSlide.id}
      >
{/*         <img 
          className="home-carousel-background"
          src={activeSlide.image}
          alt=""
        /> COMENTEI ISSO POR AINDA NÃO TER AS IMAGENS, MAS DEIXEI O CÓDIGO AQUI PARA QUANDO TIVER
 */}
        <div className="home-carousel-content">
          <span>PECHINCHA$ PELO BRASIL</span>

          <h1>{activeSlide.title}</h1>

          <p>{activeSlide.description}</p>

          <Link to={activeSlide.href}>
            {activeSlide.button}
          </Link>
        </div>
      </div>

      <button
        type="button"
        className="home-carousel-arrow previous"
        onClick={previousSlide}
        aria-label="Banner anterior"
      >
        <ChevronLeft size={23} />
      </button>

      <button
        type="button"
        className="home-carousel-arrow next"
        onClick={nextSlide}
        aria-label="Próximo banner"
      >
        <ChevronRight size={23} />
      </button>

      <div
        className="home-carousel-dots"
        aria-label="Escolher banner"
      >
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={
              index === activeIndex
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveIndex(index)
            }
            aria-label={`Ir para o banner ${index + 1}`}
            aria-current={
              index === activeIndex
                ? "true"
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}

export default HomeCarousel;