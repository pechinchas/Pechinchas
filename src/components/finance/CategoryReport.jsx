import { formatCents } from "../../utils/money";

function CategoryReport({ purchases }) {
  const categoryTotals = purchases.reduce(
    (result, purchase) => {
      const category =
        purchase.category?.trim() ||
        "Sem categoria";

      result[category] =
        (result[category] || 0) +
        purchase.paid_cents;

      return result;
    },
    {}
  );

  const entries = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  const total = entries.reduce(
    (sum, [, value]) => sum + value,
    0
  );

  return (
    <section className="finance-panel">
      <h2>Gastos por categoria</h2>

      {entries.length === 0 ? (
        <p>
          Registre compras para visualizar a distribuição
          de seus gastos.
        </p>
      ) : (
        <div className="finance-category-list">
          {entries.map(([category, value]) => {
            const percentage =
              total > 0
                ? Math.round(
                    (value / total) * 100
                  )
                : 0;

            return (
              <div
                className="finance-category-item"
                key={category}
              >
                <div className="finance-category-heading">
                  <strong>{category}</strong>

                  <span>
                    {formatCents(value)}
                    {" • "}
                    {percentage}%
                  </span>
                </div>

                <div className="finance-progress-track">
                  <div
                    className="finance-progress-fill"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default CategoryReport;