
import "./AdSlots.css";

function AdSlot({ placement = "default" }) {
  const placementLabels = {
    product: "Espaço publicitário na página do produto",
    home: "Espaço publicitário na página inicial",
    default: "Espaço publicitário",
  };

  return (
    <aside
      className={`pech-ad-slot pech-ad-slot--${placement}`}
      aria-label="Publicidade"
    >
      <span className="pech-ad-slot-label">
        PUBLICIDADE
      </span>

      <div className="pech-ad-slot-content">
        <strong>
          Espaço reservado para anúncios
        </strong>

        <p>
          {placementLabels[placement] ||
            placementLabels.default}
        </p>
      </div>
    </aside>
  );
}

export default AdSlot;
