import { ArrowRight, Scale } from "lucide-react";
import { useNavigate } from "react-router-dom";

function CompareBanner() {
  const navigate = useNavigate();

  return (
    <section className="compare-banner">
      <Scale size={38} />

      <div>
        <h2>Está em dúvida entre dois produtos?</h2>

        <p>
          Coloque as opções lado a lado e descubra qual combina
          melhor com o que você procura.
        </p>
      </div>

      <button
        type="button"
        onClick={() => navigate("/comparador")}
      >
        Ir para o comparador
        <ArrowRight size={18} />
      </button>
    </section>
  );
}

export default CompareBanner;