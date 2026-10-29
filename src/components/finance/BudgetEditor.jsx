import { useState } from "react";

import {
  centsToInput,
  formatCents,
  toCents,
} from "../../utils/money";

function BudgetEditor({
  month,
  budget,
  onSave,
  onRemove,
}) {
  const [amount, setAmount] = useState(() =>
  budget ? centsToInput(budget.budget_cents) : ""
);
const [saving, setSaving] = useState(false);
const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSaving(true);

    try {
      const cents = toCents(amount);

      if (cents <= 0) {
        throw new Error(
          "O orçamento precisa ser maior que zero."
        );
      }

      await onSave(month, cents);
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    if (!window.confirm(
      "Remover o orçamento deste mês?"
    )) {
      return;
    }

    setError("");

    try {
      await onRemove(month);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  return (
    <section className="finance-panel">
      <h2>Meu orçamento mensal</h2>

      <p>
        Defina quanto pretende gastar em compras
        durante este mês.
      </p>

      <form
        className="finance-inline-form"
        onSubmit={handleSubmit}
      >
        <label>
          Orçamento (R$)

          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ex.: 2000.00"
            value={amount}
            onChange={(event) =>
              setAmount(event.target.value)
            }
            required
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving
            ? "Salvando..."
            : "Salvar orçamento"}
        </button>
      </form>

      {budget && (
        <div className="finance-budget-saved">
          <span>
            Orçamento definido:{" "}
            <strong>
              {formatCents(budget.budget_cents)}
            </strong>
          </span>

          <button
            type="button"
            onClick={handleRemove}
          >
            Remover orçamento
          </button>
        </div>
      )}

      {error && (
        <p className="finance-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default BudgetEditor;