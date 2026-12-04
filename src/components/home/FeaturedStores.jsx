
import { BadgeCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { stores } from "../../data/stores";

function FeaturedStores() {
  return (
    <section className="home-section">
      <div className="section-heading">
        <h2>Valorize quem empreende no Brasil.</h2>
        <p>
          Conheça lojas independentes, brechós e marcas brasileiras.
        </p>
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

      <div className="section-heading">
        <Link to="/lojas">
          Encontre negócios brasileiros →
        </Link>
      </div>
    </section>
  );
}

export default FeaturedStores;