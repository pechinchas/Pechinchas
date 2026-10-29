import { useState } from "react";

import { useFinance } from
  "../context/FinanceContext";

import { useWishlist } from
  "../context/WishlistContext";

import { useAuth } from
  "../context/AuthContext";

import BudgetEditor from
  "../components/finance/BudgetEditor";

import GoalForm from
  "../components/finance/GoalForm";

import GoalCard from
  "../components/finance/GoalCard";

import PurchaseForm from
  "../components/finance/PurchaseForm";

import PurchaseHistory from
  "../components/finance/PurchaseHistory";

import CategoryReport from
  "../components/finance/CategoryReport";

import {
  currentMonth,
  formatCents,
  formatMonth,
} from "../utils/money";

function FinanceDashboard() {
  const { profile } = useAuth();

  const {
    budgets,
    plans,
    purchases,

    loading,
    error,

    refreshFinance,
    saveBudget,
    deleteBudget,

    addPlan,
    updatePlanSaved,
    deletePlan,
    addFromWishlist,

    addPurchase,
    deletePurchase,
  } = useFinance();

  const { wishlistItems } = useWishlist();

  const [month, setMonth] = useState(
    currentMonth()
  );

  const [selectedPlan, setSelectedPlan] =
    useState(null);

  const [importing, setImporting] =
    useState(false);

  const [importMessage, setImportMessage] =
    useState("");

  const [importError, setImportError] =
    useState("");

      const selectedBudget = budgets.find(
    (budget) => budget.month === month
  );

  const monthlyPurchases = purchases.filter(
    (purchase) =>
      purchase.purchased_on.startsWith(month)
  );

  const totalSpent = monthlyPurchases.reduce(
    (sum, purchase) =>
      sum + purchase.paid_cents,
    0
  );

  const budgetAmount =
    selectedBudget?.budget_cents ?? null;

  const remainingBudget =
    budgetAmount !== null
      ? budgetAmount - totalSpent
      : null;

  const budgetPercentage =
    budgetAmount !== null && budgetAmount > 0
      ? Math.round(
          (totalSpent / budgetAmount) * 100
        )
      : 0;

    const referenceDifference =
    monthlyPurchases.reduce(
      (sum, purchase) => {
        if (
          purchase.reference_price_cents === null
        ) {
          return sum;
        }

        return (
          sum +
          purchase.reference_price_cents -
          purchase.paid_cents
        );
      },
      0
    );

      const purchasesByPlan = new Map(
    purchases
      .filter((purchase) => purchase.plan_id)
      .map((purchase) => [
        purchase.plan_id,
        purchase,
      ])
  );

  const activePlans = plans.filter(
    (plan) => !purchasesByPlan.has(plan.id)
  );

  const completedPlans = plans.filter(
    (plan) => purchasesByPlan.has(plan.id)
  );

  const importableWishlistItems =
    wishlistItems.filter((item) => {
      if (!item.planned) return false;

      return !plans.some(
        (plan) =>
          plan.product_id === item.product.id
      );
    });

      async function handleImportWishlist() {
    setImporting(true);
    setImportError("");
    setImportMessage("");

    let imported = 0;

    try {
      for (const item of importableWishlistItems) {
        const result = await addFromWishlist(item);

        if (!result.alreadyExists) {
          imported += 1;
        }
      }

      setImportMessage(
        `${imported} compra(s) planejada(s) importada(s).`
      );
    } catch (caughtError) {
      setImportError(
        caughtError.message ||
        "Não foi possível importar as metas."
      );
    } finally {
      setImporting(false);
    }
  }

  function handleRegisterPlannedPurchase(plan) {
    setSelectedPlan(plan);

    requestAnimationFrame(() => {
      document
        .getElementById("finance-purchase-form")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  }

    if (loading) {
    return (
      <main className="finance-page">
        <p>Carregando controle financeiro...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="finance-page">
        <h1>Não foi possível carregar suas finanças</h1>

        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={refreshFinance}
        >
          Tentar novamente
        </button>
      </main>
    );
  }

  return (
    <main className="finance-page">
      <header className="finance-header">
        <div>
          <span>Organize suas compras</span>

          <h1>Meu controle financeiro</h1>

          <p>
            {profile?.display_name
              ? `Olá, ${profile.display_name.split(" ")[0]}! `
              : ""}

            Planeje suas compras, acompanhe seus gastos
            e descubra como suas decisões impactam
            seu orçamento.
          </p>
        </div>

        <label className="finance-month-selector">
          Mês de referência

          <input
            type="month"
            value={month}
            onChange={(event) =>
              setMonth(event.target.value)
            }
          />
        </label>
      </header>

      <p className="finance-current-period">
        Período selecionado:{" "}
        <strong>{formatMonth(month)}</strong>
      </p>
            <section className="finance-summary-grid">
        <article className="finance-summary-card">
          <span>Orçamento do mês</span>

          <strong>
            {budgetAmount !== null
              ? formatCents(budgetAmount)
              : "Não definido"}
          </strong>
        </article>

        <article className="finance-summary-card">
          <span>Total gasto</span>

          <strong>
            {formatCents(totalSpent)}
          </strong>
        </article>

        <article className="finance-summary-card">
          <span>Orçamento restante</span>

          <strong>
            {remainingBudget !== null
              ? formatCents(remainingBudget)
              : "Não definido"}
          </strong>
        </article>

        <article className="finance-summary-card">
          <span>Diferença vs. referência</span>

          <strong>
            {formatCents(referenceDifference)}
          </strong>

          <small>
            Apenas compras com preço de referência informado.
          </small>
        </article>
      </section>
            {budgetAmount !== null && (
        <section className="finance-panel">
          <div className="finance-progress-header">
            <strong>Orçamento utilizado</strong>

            <span>
              {budgetPercentage}%
            </span>
          </div>

          <div className="finance-progress-track">
            <div
              className="finance-progress-fill"
              style={{
                width: `${Math.min(
                  budgetPercentage,
                  100
                )}%`,
              }}
            />
          </div>

          {remainingBudget < 0 ? (
            <p className="finance-budget-warning">
              Atenção: você registrou gastos de{" "}
              {formatCents(
                Math.abs(remainingBudget)
              )}{" "}
              acima do orçamento definido.
            </p>
          ) : (
            <p className="finance-helper-text">
              Você utilizou {budgetPercentage}% do
              orçamento deste mês.
            </p>
          )}
        </section>
      )}
            <BudgetEditor
        month={month}
        budget={selectedBudget}
        onSave={saveBudget}
        onRemove={deleteBudget}
      />

      <GoalForm onCreate={addPlan} />
            <section className="finance-goals-section">
        <div className="finance-section-heading">
          <div>
            <h2>Minhas metas de compras</h2>

            <p>
              Acompanhe produtos que você pretende
              comprar e quanto já reservou.
            </p>
          </div>

          <span>
            {activePlans.length} meta(s) ativa(s)
          </span>
        </div>

        {importableWishlistItems.length > 0 && (
          <div className="finance-import-banner">
            <p>
              Você possui{" "}
              <strong>
                {importableWishlistItems.length}
              </strong>{" "}
              compra(s) planejada(s) na Lista de Desejos
              que ainda não estão nas Finanças.
            </p>

            <button
              type="button"
              onClick={handleImportWishlist}
              disabled={importing}
            >
              {importing
                ? "Importando..."
                : "Importar compras planejadas"}
            </button>
          </div>
        )}

        {importMessage && (
          <p className="finance-success" role="status">
            {importMessage}
          </p>
        )}

        {importError && (
          <p className="finance-error" role="alert">
            {importError}
          </p>
        )}

        {activePlans.length === 0 ? (
          <div className="finance-empty-state">
            <h3>Nenhuma meta ativa</h3>

            <p>
              Crie uma meta ou importe produtos planejados
              da Lista de Desejos.
            </p>
          </div>
        ) : (
          <div className="finance-goals-grid">
            {activePlans.map((plan) => (
              <GoalCard
                key={plan.id}
                plan={plan}
                purchase={null}
                onUpdateSaved={updatePlanSaved}
                onRemove={deletePlan}
                onRegisterPurchase={
                  handleRegisterPlannedPurchase
                }
              />
            ))}
          </div>
        )}
      </section>
            {completedPlans.length > 0 && (
        <section className="finance-goals-section">
          <div className="finance-section-heading">
            <div>
              <h2>Compras planejadas concluídas</h2>

              <p>
                Produtos que já possuem uma compra
                registrada no seu histórico.
              </p>
            </div>
          </div>

          <div className="finance-goals-grid">
            {completedPlans.map((plan) => (
              <GoalCard
                key={plan.id}
                plan={plan}
                purchase={
                  purchasesByPlan.get(plan.id)
                }
                onUpdateSaved={updatePlanSaved}
                onRemove={deletePlan}
                onRegisterPurchase={
                  handleRegisterPlannedPurchase
                }
              />
            ))}
          </div>
        </section>
      )}
            <PurchaseForm
  key={selectedPlan?.id ?? "new-purchase"}
  selectedPlan={selectedPlan}
  onCreate={addPurchase}
  onCancelPlan={() => setSelectedPlan(null)}
/>

      <div className="finance-reports-grid">
        <PurchaseHistory
          purchases={monthlyPurchases}
          onDelete={deletePurchase}
        />

        <CategoryReport
          purchases={monthlyPurchases}
        />
      </div>

      <section className="finance-disclaimer">
        <h2>Como o Pechincha$ calcula seus resultados?</h2>

        <p>
          O orçamento é um limite informado por você.
          O total gasto considera somente as compras
          registradas para o mês selecionado.
        </p>

        <p>
          Metas e valores reservados não são considerados
          compras realizadas.
        </p>

        <p>
          A diferença de preço é calculada somente quando
          você informa um preço de referência. Ela não
          representa necessariamente uma economia verificada.
        </p>

        <p>
          O Pechincha$ não movimenta dinheiro nem confirma
          automaticamente compras em lojas externas.
        </p>
      </section>
    </main>
  );
}

export default FinanceDashboard;