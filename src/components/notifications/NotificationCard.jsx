import {
  BadgePercent,
  BellRing,
  CalendarClock,
  Check,
  X,
} from "lucide-react";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useCatalog } from "../../context/CatalogContext";

import { useNotifications } from
  "../../context/NotificationContext";

function NotificationCard({ notification }) {
  const navigate = useNavigate();

  const {
    markAsRead,
    removeNotification,
  } = useNotifications();

  const { products } = useCatalog();

  const [error, setError] = useState("");

  const icons = {
    price: BellRing,
    offer: BadgePercent,
    goal: CalendarClock,
  };

  const Icon = icons[notification.kind] || BellRing;

  const product = products.find(
    (item) =>
      notification.target_path ===
      `/produto/${item.id}`
  );

  const createdAt =
    new Date(notification.created_at)
      .toLocaleString("pt-BR");

  function getSafePath() {
    const path = notification.target_path;

    if (
      typeof path === "string" &&
      path.startsWith("/") &&
      !path.startsWith("//")
    ) {
      return path;
    }

    return "/notificacoes";
  }

  async function openNotification() {
    setError("");

    try {
      if (!notification.is_read) {
        await markAsRead(notification.id);
      }

      navigate(getSafePath());
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  async function handleMarkRead() {
    try {
      setError("");
      await markAsRead(notification.id);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  async function handleDismiss() {
    try {
      setError("");
      await removeNotification(notification.id);
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  return (
    <article
      className={`notification-card ${
        notification.is_read ? "" : "unread"
      }`}
    >
      <div className="notification-icon">
        <Icon size={23} />
      </div>

      {product && (
        <button
          type="button"
          className="notification-product-image"
          onClick={openNotification}
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
          />
        </button>
      )}

      <div className="notification-content">
        <div className="notification-heading">
          <strong>{notification.title}</strong>

          {!notification.is_read && (
            <span className="notification-new">
              Nova
            </span>
          )}
        </div>

        <p>{notification.message}</p>

        <small>{createdAt}</small>

        <div className="notification-actions">
          <button
            type="button"
            onClick={openNotification}
          >
            {notification.kind === "goal"
              ? "Ver meta"
              : "Ver produto"}
          </button>

          {!notification.is_read && (
            <button
              type="button"
              onClick={handleMarkRead}
            >
              <Check size={15} />
              Marcar como lida
            </button>
          )}

          <button
            type="button"
            onClick={handleDismiss}
          >
            <X size={15} />
            Dispensar
          </button>
        </div>

        {error && (
          <p className="notification-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}

export default NotificationCard;