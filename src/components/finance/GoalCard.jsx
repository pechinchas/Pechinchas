import { useState } from "react";

import { Link } from "react-router-dom";

import {
  centsToInput,
  formatCents,
  formatDate,
  toCents,
} from "../../utils/money";

function GoalCard({
  plan,
  purchase,
  onUpdateSaved,
  onRemove,
  onRegisterPurchase,
}) {
  const [savedAmount, setSavedAmount] =
    useState(() => centsToInput(plan.saved_cents));

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const completed = Boolean(purchase);

  const remaining = Math.max(
    plan.target_price_cents - plan.saved_cents,
    0
  );

  const progress = Math.min(
    100,
    Math.round(
      (plan.saved_cents / plan.target_price_cents) * 100
    )
  );

  async function handleSaveReserved() {
    setError("");
    setSaving(true);

    try {
      const cents = toCents(savedAmount);

      await onUpdateSaved(plan.id, cents);
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    if (!window.confirm(
      `Remover a meta "${plan.product_name}"?`
    )) {
      return;
    }

    try {
      await onRemove(plan.id);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  const sourceLabels = {
    manual: "Criada nas Finanças",
    wishlist: "Veio da Lista de Desejos",
    comparator: "Veio do Comparador",
  };

  return (
    <article className="finance-goal-card">
      <div className="finance-goal-top">
        {plan.image_url && plan.product_id ? (
          <Link
            to={`/produto/${plan.product_id}`}
            className="finance-goal-image"
          >
            <img
              src={plan.image_url}
              alt={plan.product_name}
            />
          </Link>
        ) : (
          <div className="finance-goal-image">
            <span>Meta</span>
          </div>
        )}

        <div>
          <span className="finance-goal-origin">
            {sourceLabels[plan.source] ||
              "Compra planejada"}
          </span>

          <h3>{plan.product_name}</h3>

          {plan.store && (
            <span>{plan.store}</span>
          )}

          {plan.target_date && (
            <small>
              Data desejada:{" "}
              {formatDate(plan.target_date)}
            </small>
          )}
        </div>
      </div>

      <div className="finance-goal-values">
        <div>
          <span>Valor da meta</span>

          <strong>
            {formatCents(plan.target_price_cents)}
          </strong>
        </div>

        <div>
          <span>Valor reservado</span>

          <strong>
            {formatCents(plan.saved_cents)}
          </strong>
        </div>
      </div>

      <div className="finance-progress-header">
        <span>{progress}% da meta</span>

        <span>
          {remaining === 0
            ? "Meta de valor atingida"
            : `Faltam ${formatCents(remaining)}`}
        </span>
      </div>

      <div
        className="finance-progress-track"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progresso da meta ${plan.product_name}`}
      >
        <div
          className="finance-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      {completed ? (
        <p className="finance-completed-label">
          ✓ Compra registrada
        </p>
      ) : (
        <>
          <label className="finance-saved-field">
            Atualizar valor reservado (R$)

            <input
              type="number"
              min="0"
              step="0.01"
              value={savedAmount}
              onChange={(event) =>
                setSavedAmount(event.target.value)
              }
            />
          </label>

          <div className="finance-goal-actions">
            <button
              type="button"
              onClick={handleSaveReserved}
              disabled={saving}
            >
              Salvar reserva
            </button>

            <button
              type="button"
              className="finance-primary-button"
              onClick={() =>
                onRegisterPurchase(plan)
              }
            >
              Registrar compra
            </button>

            <button
              type="button"
              onClick={handleRemove}
            >
              Remover meta
            </button>
          </div>
        </>
      )}

      {error && (
        <p className="finance-error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}

export default GoalCard;