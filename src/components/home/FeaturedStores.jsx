import { BadgeCheck } from "lucide-react";
import { stores } from "../../data/stores";

function FeaturedStores() {
  return (
    <section className="home-section">
      <div className="section-heading">
        <h2>Lojas em destaque</h2>
        <p>Conheça lojas presentes no Pechincha$.</p>
      </div>

      <div className="store-grid">
        {stores.map((store) => (
          <article className="store-card" key={store.id}>
            <div className="store-placeholder">
              {store.name.charAt(0)}
            </div>

            <strong>{store.name}</strong>

            {store.verified && (
              <span>
                <BadgeCheck size={16} />
                Verificada
              </span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeaturedStores;