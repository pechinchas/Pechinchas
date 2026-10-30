import {
  Heart,
  Scale,
  ShoppingBag,
  Target,
  History,
  Store,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function ActivityHistory({ activities }) {
  const navigate = useNavigate();

  const actionIcons = {
    wishlist_added: Heart,
    wishlist_removed: Heart,
    comparator_added: Scale,

    plan_created: Target,

    purchase_registered: ShoppingBag,
    purchase_deleted: ShoppingBag,

    store_followed: Store,
    store_unfollowed: Store,
  };

  if (activities.length === 0) {
    return (
      <section className="notification-empty">
        <History size={44} />

        <h2>Nenhuma atividade registrada</h2>

        <p>
          Quando você salvar produtos, comparar ou
          registrar compras, as atividades poderão
          aparecer aqui.
        </p>
      </section>
    );
  }

  return (
    <div className="activity-list">
      {activities.map((activity) => {
        const Icon =
          actionIcons[activity.action] || History;

        const date = new Date(
          activity.created_at
        ).toLocaleString("pt-BR");

        const path = activity.target_path;

        const safePath =
          typeof path === "string" &&
          path.startsWith("/") &&
          !path.startsWith("//")
            ? path
            : "/";

        return (
          <article
            className="activity-item"
            key={activity.id}
          >
            <div className="activity-icon">
              <Icon size={20} />
            </div>

            <div className="activity-content">
              <strong>{activity.summary}</strong>

              <span>{date}</span>

              <button
                type="button"
                onClick={() =>
                  navigate(safePath)
                }
              >
                Abrir funcionalidade
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default ActivityHistory;