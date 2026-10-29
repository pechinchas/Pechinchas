import { Link } from "react-router-dom";

import {
  formatCents,
  formatDate,
} from "../../utils/money";

function PurchaseHistory({
  purchases,
  onDelete,
}) {
  async function handleDelete(purchase) {
    const confirmed = window.confirm(
      `Excluir o registro de compra de "${purchase.product_name}"?`
    );

    if (!confirmed) return;

    try {
      await onDelete(purchase.id);
    } catch (error) {
      window.alert(error.message);
    }
  }

  if (purchases.length === 0) {
    return (
      <section className="finance-panel">
        <h2>Histórico de compras</h2>

        <p>
          Nenhuma compra registrada neste mês.
        </p>
      </section>
    );
  }

  return (
    <section className="finance-panel">
      <h2>Histórico de compras</h2>

      <div className="finance-history">
        {purchases.map((purchase) => {
          const hasReference =
            purchase.reference_price_cents !== null;

          const difference = hasReference
            ? purchase.reference_price_cents -
              purchase.paid_cents
            : null;

          return (
            <article
              key={purchase.id}
              className="finance-history-item"
            >
              <div className="finance-history-details">
                <strong>
                  {purchase.product_name}
                </strong>

                <span>
                  {purchase.store || "Loja não informada"}
                  {" • "}
                  {formatDate(purchase.purchased_on)}
                </span>

                {purchase.category && (
                  <small>
                    {purchase.category}
                  </small>
                )}

                {purchase.product_id && (
                  <Link
                    to={`/produto/${purchase.product_id}`}
                  >
                    Ver detalhes do produto
                  </Link>
                )}

                {purchase.notes && (
                  <p>{purchase.notes}</p>
                )}
              </div>

              <div className="finance-history-values">
                <strong>
                  {formatCents(purchase.paid_cents)}
                </strong>

                {difference !== null && (
                  <span>
                    Diferença vs. referência:{" "}
                    {formatCents(difference)}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() =>
                    handleDelete(purchase)
                  }
                >
                  Excluir registro
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default PurchaseHistory;