import {
  Bell,
  CheckCircle2,
  Scale,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { useState } from "react";

import { useFinance } from
  "../../context/FinanceContext";

import { useAuth } from
  "../../context/useAuth";

import { useNavigate } from "react-router-dom";

import { useComparator } from "../../context/ComparatorContext";
import { useWishlist } from "../../context/useWishlist";
import { formatCurrency } from "../../utils/formatCurrency";

function WishlistCard({ item }) {
  const navigate = useNavigate();

  const {
    addProduct,
  } = useComparator();

  const {
    removeFromWishlist,
    updateWishlistItem,
  } = useWishlist();

  const { user } = useAuth();

const { addFromWishlist } = useFinance();

const [financeSaving, setFinanceSaving] =
  useState(false);

const [financeError, setFinanceError] =
  useState("");

  const { product } = item;
    const targetPriceNumber =
    Number(item.targetPrice);

  const hasTargetPrice =
    item.targetPrice !== "" &&
    targetPriceNumber > 0;

  const reachedTarget =
    hasTargetPrice &&
    product.price <= targetPriceNumber;

  const amountUntilTarget =
    hasTargetPrice
      ? product.price - targetPriceNumber
      : 0;
        function handlePriorityChange(event) {
    updateWishlistItem(product.id, {
      priority: event.target.value,
    });
  }

  
const progressPercentage =
  hasTargetPrice && product.price > 0
    ? Math.min(
        100,
        Math.max(
          0,
          (targetPriceNumber / product.price) * 100
        )
      )
    : 0;

  function handleTargetPriceChange(event) {
    const value = event.target.value;

    updateWishlistItem(product.id, {
      targetPrice: value,
    });
  }

  async function handleFinancePlan() {
  if (!user) {
    navigate("/entrar");
    return;
  }

  setFinanceSaving(true);
  setFinanceError("");

  try {
    await addFromWishlist(item);

    if (!item.planned) {
      updateWishlistItem(product.id, {
        planned: true,
      });
    }

    navigate("/financas");
  } catch (caughtError) {
    setFinanceError(
      caughtError.message ||
      "Não foi possível criar a meta financeira."
    );
  } finally {
    setFinanceSaving(false);
  }
}

  function handleTogglePlanned() {
    updateWishlistItem(product.id, {
      planned: !item.planned,
    });
  }

  function handleCompare() {
    const result = addProduct(product);

    window.alert(result.message);

    if (result.success) {
      navigate("/comparador");
    }
  }
    return (
    <article
      className={`wishlist-card ${
        item.planned ? "planned-item" : ""
      }`}
    >
      <div className="wishlist-image-area">
        {item.planned && (
          <span className="planned-badge">
            <ShoppingBag size={14} />
            Compra planejada
          </span>
        )}

        {item.source === "comparator" && (
          <span className="comparator-origin-badge">
            Veio do comparador
          </span>
        )}

        <button
          type="button"
          className="wishlist-image-button"
          onClick={() =>
            navigate(`/produto/${product.id}`)
          }
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
          />
        </button>
      </div>

      <div className="wishlist-content">
        <span className="wishlist-store">
          {product.store}
        </span>

        <h2>{product.name}</h2>

        <div className="wishlist-current-price">
          <span>Preço atual</span>

          <strong>
            {formatCurrency(product.price)}
          </strong>
        </div>
                <div className="wishlist-field">
          <label
            htmlFor={`priority-${product.id}`}
          >
            Prioridade
          </label>

          <select
            id={`priority-${product.id}`}
            value={item.priority}
            onChange={handlePriorityChange}
          >
            <option value="low">
              Baixa
            </option>

            <option value="medium">
              Média
            </option>

            <option value="high">
              Alta
            </option>
          </select>
        </div>
                <div className="wishlist-field">
          <label
            htmlFor={`target-${product.id}`}
          >
            Quanto você gostaria de pagar?
          </label>

          <div className="target-price-input">
            <span>R$</span>

            <input
              id={`target-${product.id}`}
              type="number"
              min="0"
              step="0.01"
              placeholder="Ex.: 250,00"
              value={item.targetPrice}
              onChange={handleTargetPriceChange}
            />
          </div>
        </div>
                {hasTargetPrice && (
          <div
            className={`price-tracking ${
              reachedTarget
                ? "target-reached"
                : ""
            }`}
          >
            {reachedTarget ? (
              <>
                <CheckCircle2 size={19} />

                <div>
                  <strong>Preço desejado atingido!</strong>

                  <span>
                    O preço atual já está dentro da sua meta.
                  </span>
                </div>
              </>
            ) : (
              <>
                <Bell size={19} />

                <div>
                  <strong>
                    Faltam{" "}
                    {formatCurrency(
                      Math.max(amountUntilTarget, 0)
                    )}
                  </strong>

                  <span>
                    para chegar ao preço que você deseja.
                  </span>
                </div>
              </>
            )}
          </div>
        )}
        {hasTargetPrice && (
  <div className="target-progress">
    <div
      className="target-progress-bar"
      style={{
        width: `${progressPercentage}%`,
      }}
    />
  </div>
)}
                <div className="wishlist-actions">
          <button
            type="button"
            className="wishlist-details-button"
            onClick={() =>
              navigate(`/produto/${product.id}`)
            }
          >
            Ver detalhes
          </button>

          <button
            type="button"
            className="wishlist-compare-button"
            onClick={handleCompare}
          >
            <Scale size={17} />
            Comparar
          </button>

          <button
            type="button"
            className={`wishlist-plan-button ${
              item.planned ? "active" : ""
            }`}
            onClick={handleTogglePlanned}
          >
            <ShoppingBag size={17} />

            {item.planned
              ? "Compra planejada"
              : "Planejar compra"}
          </button>
          
          <button
            type="button"
            className="wishlist-finance-button"
            onClick={handleFinancePlan}
            disabled={financeSaving}
          >
            {financeSaving
              ? "Enviando..."
              : "Planejar nas Finanças"}
          </button>

          <button
            type="button"
            className="wishlist-remove-button"
            onClick={() =>
              removeFromWishlist(product.id)
            }
            aria-label={`Remover ${product.name} da Lista de Desejos`}
          >
            <Trash2 size={17} />
            Remover
          </button>

          {financeError && (
            <p className="finance-error" role="alert">
              {financeError}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default WishlistCard;