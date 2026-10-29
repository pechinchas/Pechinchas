import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../services/supabase";
import { useAuth } from "../context/useAuth";
import { toCents } from "../utils/money";

/* eslint-disable react-refresh/only-export-components */

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { user } = useAuth();

  const [budgets, setBudgets] = useState([]);
  const [plans, setPlans] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshFinance = useCallback(async () => {
    if (!user) {
      setBudgets([]);
      setPlans([]);
      setPurchases([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [
        budgetResult,
        plansResult,
        purchasesResult,
      ] = await Promise.all([
        supabase
          .from("finance_budgets")
          .select("*")
          .eq("user_id", user.id),

        supabase
          .from("purchase_plans")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", {
            ascending: false,
          }),

        supabase
          .from("finance_purchases")
          .select("*")
          .eq("user_id", user.id)
          .order("purchased_on", {
            ascending: false,
          }),
      ]);

      if (budgetResult.error) {
        throw budgetResult.error;
      }

      if (plansResult.error) {
        throw plansResult.error;
      }

      if (purchasesResult.error) {
        throw purchasesResult.error;
      }

      setBudgets(budgetResult.data || []);
      setPlans(plansResult.data || []);
      setPurchases(purchasesResult.data || []);
    } catch (caughtError) {
      setError(
        caughtError.message ||
          "Não foi possível carregar os dados financeiros."
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let active = true;

    async function loadFinance() {
      if (!user) {
        if (active) {
          setBudgets([]);
          setPlans([]);
          setPurchases([]);
          setError("");
          setLoading(false);
        }

        return;
      }

      if (active) {
        setLoading(true);
        setError("");
      }

      try {
        const [
          budgetResult,
          plansResult,
          purchasesResult,
        ] = await Promise.all([
          supabase
            .from("finance_budgets")
            .select("*")
            .eq("user_id", user.id),

          supabase
            .from("purchase_plans")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", {
              ascending: false,
            }),

          supabase
            .from("finance_purchases")
            .select("*")
            .eq("user_id", user.id)
            .order("purchased_on", {
              ascending: false,
            }),
        ]);

        if (budgetResult.error) {
          throw budgetResult.error;
        }

        if (plansResult.error) {
          throw plansResult.error;
        }

        if (purchasesResult.error) {
          throw purchasesResult.error;
        }

        if (active) {
          setBudgets(budgetResult.data || []);
          setPlans(plansResult.data || []);
          setPurchases(purchasesResult.data || []);
        }
      } catch (caughtError) {
        if (active) {
          setError(
            caughtError.message ||
              "Não foi possível carregar os dados financeiros."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadFinance();

    return () => {
      active = false;
    };
  }, [user]);

  function requireUser() {
    if (!user) {
      throw new Error(
        "Entre na sua conta para usar o controle financeiro."
      );
    }

    return user.id;
  }

  async function saveBudget(month, budgetCents) {
    const userId = requireUser();

    const { error: saveError } = await supabase
      .from("finance_budgets")
      .upsert(
        {
          user_id: userId,
          month,
          budget_cents: budgetCents,
        },
        {
          onConflict: "user_id,month",
        }
      );

    if (saveError) throw saveError;

    await refreshFinance();
  }

  async function deleteBudget(month) {
    const userId = requireUser();

    const { error: deleteError } = await supabase
      .from("finance_budgets")
      .delete()
      .eq("user_id", userId)
      .eq("month", month);

    if (deleteError) throw deleteError;

    await refreshFinance();
  }

  async function addPlan(plan) {
    const userId = requireUser();

    const { error: insertError } = await supabase
      .from("purchase_plans")
      .insert({
        user_id: userId,
        product_id: plan.product_id ?? null,
        product_name: plan.product_name.trim(),
        store: plan.store || "",
        category: plan.category || "",
        image_url: plan.image_url || null,
        source: plan.source || "manual",
        target_price_cents: plan.target_price_cents,
        saved_cents: plan.saved_cents ?? 0,
        target_date: plan.target_date || null,
      });

    if (insertError) {
      if (insertError.code === "23505") {
        throw new Error(
          "Este produto já possui uma meta financeira."
        );
      }

      throw insertError;
    }

    await refreshFinance();
  }

  async function updatePlanSaved(planId, savedCents) {
    const userId = requireUser();

    const { error: updateError } = await supabase
      .from("purchase_plans")
      .update({
        saved_cents: savedCents,
      })
      .eq("id", planId)
      .eq("user_id", userId);

    if (updateError) throw updateError;

    await refreshFinance();
  }

  async function deletePlan(planId) {
    const userId = requireUser();

    const { error: deleteError } = await supabase
      .from("purchase_plans")
      .delete()
      .eq("id", planId)
      .eq("user_id", userId);

    if (deleteError) throw deleteError;

    await refreshFinance();
  }

  async function addFromWishlist(wishlistItem) {
    const product = wishlistItem.product;

    if (!product) {
      throw new Error("Produto não encontrado.");
    }

    const alreadyExists = plans.some(
      (plan) => plan.product_id === product.id
    );

    if (alreadyExists) {
      return {
        alreadyExists: true,
      };
    }

    const targetValue =
      Number(wishlistItem.targetPrice) > 0
        ? wishlistItem.targetPrice
        : product.price;

    await addPlan({
      product_id: product.id,
      product_name: product.name,
      store: product.store,
      category: product.category,
      image_url: product.image,
      target_price_cents: toCents(targetValue),
      saved_cents: 0,
      source:
        wishlistItem.source === "comparator"
          ? "comparator"
          : "wishlist",
    });

    return {
      alreadyExists: false,
    };
  }

  async function addPurchase(purchase) {
    const userId = requireUser();

    const { error: insertError } = await supabase
      .from("finance_purchases")
      .insert({
        user_id: userId,
        plan_id: purchase.plan_id || null,
        product_id: purchase.product_id ?? null,
        product_name: purchase.product_name.trim(),
        store: purchase.store || "",
        category: purchase.category || "",
        paid_cents: purchase.paid_cents,
        reference_price_cents:
          purchase.reference_price_cents ?? null,
        purchased_on: purchase.purchased_on,
        notes: purchase.notes || "",
      });

    if (insertError) {
      if (insertError.code === "23505") {
        throw new Error(
          "Esta compra planejada já foi registrada."
        );
      }

      throw insertError;
    }

    await refreshFinance();
  }

  async function deletePurchase(purchaseId) {
    const userId = requireUser();

    const { error: deleteError } = await supabase
      .from("finance_purchases")
      .delete()
      .eq("id", purchaseId)
      .eq("user_id", userId);

    if (deleteError) throw deleteError;

    await refreshFinance();
  }

  return (
    <FinanceContext.Provider
      value={{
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
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);

  if (!context) {
    throw new Error(
      "useFinance deve ser usado dentro de FinanceProvider."
    );
  }

  return context;
}