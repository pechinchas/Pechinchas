import { useEffect } from "react";

import { useCatalog } from "../../context/CatalogContext";

import { useAuth } from "../../context/useAuth";
import { useWishlist } from "../../context/useWishlist";
import { useFinance } from "../../context/FinanceContext";

import { useNotifications } from
  "../../context/NotificationContext";

import { getPreferenceScore } from
  "../../utils/recommendations";

import {
  formatCents,
  localToday,
} from "../../utils/money";

function NotificationEngine() {
  const { user, profile } = useAuth();

  const { wishlistItems } = useWishlist();
  const {
    products,
    getProductById,
    loading: catalogLoading,
  } = useCatalog();

  const {
    plans,
    purchases,
    loading: financeLoading,
  } = useFinance();

  const {
    preferences,
    loading: notificationsLoading,
    createNotification,
    refreshNotifications,
    checkVersion,
    requestCheck,
  } = useNotifications();

  // Reavaliar avisos ao voltar para a aba.
  useEffect(() => {
    function handleFocus() {
      requestCheck();
    }

    window.addEventListener(
      "focus",
      handleFocus
    );

    return () => {
      window.removeEventListener(
        "focus",
        handleFocus
      );
    };
  }, [requestCheck]);

    useEffect(() => {
    if (
      !user ||
      notificationsLoading ||
      financeLoading ||
      catalogLoading
    ) {
      return;
    }

    let cancelled = false;

    async function checkConditions() {
      const pending = [];

      if (preferences.price_alerts) {
        for (const item of wishlistItems) {
          const targetPrice =
            Number(item.targetPrice);

          if (
            !Number.isFinite(targetPrice) ||
            targetPrice <= 0
          ) {
            continue;
          }

          const product = getProductById(item.product.id);

          if (!product) continue;

          if (product.price <= targetPrice) {
            const priceCents = Math.round(
              product.price * 100
            );

            pending.push({
              eventKey:
                `price:${product.id}:${priceCents}`,

              kind: "price",

              title: "Preço desejado atingido!",

              message:
                `${product.name} está com preço demonstrativo de ` +
                `${formatCents(priceCents)}, dentro da sua meta.`,

              targetPath:
                `/produto/${product.id}`,
            });
          }
        }
      }

            if (
        preferences.offer_alerts &&
        profile?.onboarding_complete
      ) {
        const matchingOffers = products
          .map((product) => ({
            product,
            score: getPreferenceScore(
              product,
              profile
            ),
          }))
          .filter(
            (item) =>
              item.score > 0 &&
              item.product.discount >= 25
          )
          .sort(
            (a, b) =>
              b.score - a.score ||
              b.product.discount -
              a.product.discount
          )
          .slice(0, 3);

        for (const item of matchingOffers) {
          const product = item.product;

          const priceCents = Math.round(
            product.price * 100
          );

          pending.push({
            eventKey:
              `offer:${product.id}:${priceCents}`,

            kind: "offer",

            title: "Oferta relacionada aos seus interesses",

            message:
              `${product.name} aparece com desconto demonstrativo ` +
              `de ${product.discount}% no catálogo.`,

            targetPath:
              `/produto/${product.id}`,
          });
        }
      }

            if (preferences.goal_alerts) {
        const today = new Date(
          `${localToday()}T12:00:00`
        );

        for (const plan of plans) {
          if (!plan.target_date) continue;

          const completed = purchases.some(
            (purchase) =>
              purchase.plan_id === plan.id
          );

          if (completed) continue;

          const targetDate = new Date(
            `${plan.target_date}T12:00:00`
          );

          const daysUntil = Math.round(
            (targetDate - today) /
              (1000 * 60 * 60 * 24)
          );

          if (
            daysUntil >= 0 &&
            daysUntil <= 7
          ) {
            pending.push({
              eventKey:
                `goal:${plan.id}:${plan.target_date}`,

              kind: "goal",

              title: "Meta de compra se aproximando",

              message:
                `A data desejada para "${plan.product_name}" ` +
                `está a ${daysUntil} dia(s).`,

              targetPath: "/financas",
            });
          }
        }
      }

            for (const notification of pending) {
        if (cancelled) break;

        try {
          await createNotification(notification);
        } catch (error) {
          console.error(
            "Erro ao criar notificação:",
            error
          );
        }
      }
    }

    checkConditions();

    return () => {
      cancelled = true;
    };
  }, [
    user,
    user?.id,
    profile,
    wishlistItems,
    products,
    getProductById,
    catalogLoading,
    plans,
    purchases,
    financeLoading,
    notificationsLoading,
    preferences.price_alerts,
    preferences.offer_alerts,
    preferences.goal_alerts,
    checkVersion,
    createNotification,
  ]);

  // Sincronizar o histórico após mudanças financeiras.
  useEffect(() => {
    if (!user || financeLoading) return;

    refreshNotifications();
  }, [
    user?.id,
    plans,
    purchases,
    financeLoading,
    refreshNotifications,
  ]);

  return null;
}

export default NotificationEngine;