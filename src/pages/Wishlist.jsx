import {
  Heart,
  Trash2,
} from "lucide-react";

import { useWishlist } from "../context/useWishlist";
import WishlistCard from "../components/wishlist/WishlistCard";

function Wishlist() {
  const {
    wishlistItems,
    clearWishlist,
  } = useWishlist();

  const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1,
};

const orderedItems = [...wishlistItems].sort(
  (a, b) => {
    if (a.planned !== b.planned) {
      return Number(b.planned) - Number(a.planned);
    }

    return (
      priorityWeight[b.priority] -
      priorityWeight[a.priority]
    );
  }
);

  const plannedItems = wishlistItems.filter(
    (item) => item.planned
  );

  return (
    <main className="wishlist-page">
      <header className="wishlist-header">
        <div>
          <span className="wishlist-eyebrow">
            <Heart size={18} />
            Lista de Desejos
          </span>

          <h1>Produtos que você quer acompanhar</h1>

          <p>
            Organize seus produtos favoritos, defina
            prioridades e acompanhe quando o preço chegar
            ao valor que você deseja pagar.
          </p>
        </div>

        {wishlistItems.length > 0 && (
          <button
            type="button"
            className="clear-wishlist-button"
            onClick={clearWishlist}
          >
            <Trash2 size={17} />
            Limpar lista
          </button>
        )}
      </header>
            {wishlistItems.length > 0 && (
        <section className="wishlist-summary">
          <div>
            <strong>{wishlistItems.length}</strong>
            <span>produtos salvos</span>
          </div>

          <div>
            <strong>{plannedItems.length}</strong>
            <span>compras planejadas</span>
          </div>
        </section>
      )}

      {wishlistItems.length === 0 ? (
        <section className="empty-wishlist">
          <Heart size={52} />

          <h2>Sua Lista de Desejos está vazia</h2>

          <p>
            Salve produtos para acompanhar preços e
            planejar futuras compras.
          </p>
        </section>
      ) : (
        <section className="wishlist-grid">
          {orderedItems.map((item) => (
            <WishlistCard
              key={item.product.id}
              item={item}
            />
          ))}
        </section>
      )}
    </main>
  );
}

export default Wishlist;