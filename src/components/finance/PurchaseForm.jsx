import {
  useState,
} from "react";

import {
  centsToInput,
  localToday,
  toCents,
} from "../../utils/money";

function emptyPurchase() {
  return {
    name: "",
    store: "",
    category: "",
    paid: "",
    reference: "",
    date: localToday(),
    notes: "",
  };
}

function PurchaseForm({
  selectedPlan,
  onCreate,
  onCancelPlan,
}) {
  const [form, setForm] = useState(() =>
  selectedPlan
    ? {
        name: selectedPlan.product_name,
        store: selectedPlan.store,
        category: selectedPlan.category,
        paid: centsToInput(
          selectedPlan.target_price_cents
        ),
        reference: "",
        date: localToday(),
        notes: "",
      }
    : emptyPurchase()
);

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
      const paidCents = toCents(form.paid);

      if (paidCents <= 0) {
        throw new Error(
          "O valor pago precisa ser maior que zero."
        );
      }

      if (!form.name.trim()) {
        throw new Error(
          "Informe o produto comprado."
        );
      }

      if (!form.date || form.date > localToday()) {
        throw new Error(
          "Informe uma data de compra válida, até hoje."
        );
      }

      let referenceCents = null;

      if (form.reference.trim() !== "") {
        referenceCents = toCents(form.reference);

        if (referenceCents <= 0) {
          throw new Error(
            "O preço de referência deve ser maior que zero."
          );
        }
      }

      setSaving(true);

      await onCreate({
        plan_id: selectedPlan?.id || null,

        product_id:
          selectedPlan?.product_id ?? null,

        product_name: form.name.trim(),

        store: form.store.trim(),
        category: form.category.trim(),

        paid_cents: paidCents,

        reference_price_cents:
          referenceCents,

        purchased_on: form.date,

        notes: form.notes.trim(),
      });

      setForm(emptyPurchase());
      onCancelPlan();
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      className="finance-panel"
      id="finance-purchase-form"
    >
      <h2>
        {selectedPlan
          ? "Registrar compra planejada"
          : "Registrar compra realizada"}
      </h2>

      <p>
        Preencha os dados de uma compra já realizada
        fora do Pechincha$.
      </p>

      {selectedPlan && (
        <div className="finance-selected-plan">
          <strong>
            {selectedPlan.product_name}
          </strong>

          <button
            type="button"
            onClick={onCancelPlan}
          >
            Cancelar seleção
          </button>
        </div>
      )}

      <form
        className="finance-form"
        onSubmit={handleSubmit}
      >
        <label>
          Produto comprado

          <input
            type="text"
            value={form.name}
            readOnly={Boolean(selectedPlan)}
            onChange={(event) =>
              updateField("name", event.target.value)
            }
            required
          />
        </label>

        <div className="finance-form-row">
          <label>
            Loja

            <input
              type="text"
              value={form.store}
              onChange={(event) =>
                updateField("store", event.target.value)
              }
              placeholder="Onde você comprou?"
            />
          </label>

          <label>
            Categoria

            <input
              type="text"
              value={form.category}
              onChange={(event) =>
                updateField("category", event.target.value)
              }
              placeholder="Ex.: Eletrônicos"
            />
          </label>
        </div>

        <div className="finance-form-row">
          <label>
            Preço realmente pago (R$)

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.paid}
              onChange={(event) =>
                updateField("paid", event.target.value)
              }
              required
            />
          </label>

          <label>
            Preço de referência (R$) — opcional

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.reference}
              onChange={(event) =>
                updateField(
                  "reference",
                  event.target.value
                )
              }
              placeholder="Ex.: 499.00"
            />
          </label>
        </div>

        <label>
          Data da compra

          <input
            type="date"
            max={localToday()}
            value={form.date}
            onChange={(event) =>
              updateField("date", event.target.value)
            }
            required
          />
        </label>

        <label>
          Observações (opcional)

          <textarea
            rows={3}
            maxLength={500}
            placeholder="Ex.: comprei com cupom e retirei na loja."
            value={form.notes}
            onChange={(event) =>
              updateField("notes", event.target.value)
            }
          />
        </label>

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
            ? "Registrando..."
            : "Confirmar compra realizada"}
        </button>
      </form>
    </section>
  );
}

export default PurchaseForm;