import { useState } from "react";
import { toCents } from "../../utils/money";

const emptyForm = {
  name: "",
  store: "",
  category: "",
  price: "",
  date: "",
};

function GoalForm({ onCreate }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");

    try {
      const targetCents = toCents(form.price);

      if (targetCents <= 0) {
        throw new Error(
          "Informe o valor da meta."
        );
      }

      if (!form.name.trim()) {
        throw new Error(
          "Informe o produto desejado."
        );
      }

      setSaving(true);

      await onCreate({
        product_id: null,
        product_name: form.name.trim(),

        store: form.store.trim(),
        category: form.category.trim(),

        target_price_cents: targetCents,
        saved_cents: 0,

        target_date: form.date || null,
        source: "manual",
      });

      setForm(emptyForm);
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="finance-panel">
      <h2>Criar nova meta de compra</h2>

      <p>
        Planeje a compra de um produto mesmo que ele
        ainda não esteja na sua Lista de Desejos.
      </p>

      <form
        className="finance-form"
        onSubmit={handleSubmit}
      >
        <label>
          Produto que deseja comprar

          <input
            type="text"
            maxLength={120}
            placeholder="Ex.: Notebook para estudar"
            value={form.name}
            onChange={(event) =>
              updateField("name", event.target.value)
            }
            required
          />
        </label>

        <div className="finance-form-row">
          <label>
            Loja (opcional)

            <input
              type="text"
              placeholder="Ex.: Amazon"
              value={form.store}
              onChange={(event) =>
                updateField("store", event.target.value)
              }
            />
          </label>

          <label>
            Categoria (opcional)

            <input
              type="text"
              placeholder="Ex.: Informática"
              value={form.category}
              onChange={(event) =>
                updateField("category", event.target.value)
              }
            />
          </label>
        </div>

        <div className="finance-form-row">
          <label>
            Quanto pretende pagar? (R$)

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Ex.: 2500.00"
              value={form.price}
              onChange={(event) =>
                updateField("price", event.target.value)
              }
              required
            />
          </label>

          <label>
            Data desejada (opcional)

            <input
              type="date"
              value={form.date}
              onChange={(event) =>
                updateField("date", event.target.value)
              }
            />
          </label>
        </div>

        {error && (
          <p className="finance-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="finance-primary-button"
          disabled={saving}
        >
          {saving
            ? "Criando meta..."
            : "Criar meta"}
        </button>
      </form>
    </section>
  );
}

export default GoalForm;