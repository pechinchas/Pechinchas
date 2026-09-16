import { ArrowRight, BadgePercent } from "lucide-react";
import { useNavigate } from "react-router-dom";

function HeroBanner() {
  const navigate = useNavigate();

  return (
    <section className="hero-banner">
      <div className="hero-content">
        <span className="hero-label">
          <BadgePercent size={18} />
          Ofertas selecionadas
        </span>

        <h1>
          Pesquise menos.
          <br />
          Economize mais.
        </h1>

        <p>
          Compare preços e encontre ofertas de diferentes lojas
          em um só lugar.
        </p>

        <button
          type="button"
          onClick={() => navigate("/categoria/eletronicos")}
        >
          Ver ofertas
          <ArrowRight size={18} />
        </button>
      </div>

      <div className="hero-highlight">
        <strong>Até 50% OFF</strong>
        <span>em ofertas selecionadas</span>
      </div>
    </section>
  );
}

export default HeroBanner;