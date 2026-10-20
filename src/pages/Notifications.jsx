import { useState } from "react";

import {
  Bell,
  History,
  RefreshCw,
  CheckCheck,
} from "lucide-react";

import WatchedProducts from
  "../components/notifications/WatchedProducts";

import { useNotifications } from
  "../context/NotificationContext";

import NotificationCard from
  "../components/notifications/NotificationCard";

import ActivityHistory from
  "../components/notifications/ActivityHistory";

import NotificationSettings from
  "../components/notifications/NotificationSettings";

function Notifications() {
  const {
    notifications,
    activities,

    loading,
    error,
    unreadCount,

    markAllAsRead,
    clearActivityHistory,
    requestCheck,
    refreshNotifications,
  } = useNotifications();

  const [activeTab, setActiveTab] =
    useState("notifications");

  const [activeFilter, setActiveFilter] =
    useState("all");

  const [actionError, setActionError] =
    useState("");

     const filters = [
    { id: "all", label: "Todas" },
    { id: "unread", label: "Não lidas" },
    { id: "price", label: "Preços" },
    { id: "offer", label: "Ofertas" },
    { id: "goal", label: "Metas" },
  ];

  const filteredNotifications =
    notifications.filter((notification) => {
      if (activeFilter === "unread") {
        return !notification.is_read;
      }

      if (activeFilter === "all") {
        return true;
      }

      return (
        notification.kind === activeFilter
      );
    });

  async function handleMarkAllRead() {
    try {
      setActionError("");
      await markAllAsRead();
    } catch (caughtError) {
      setActionError(caughtError.message);
    }
  }

  async function handleClearHistory() {
    if (!window.confirm(
      "Limpar seu histórico de atividades?"
    )) {
      return;
    }

    try {
      setActionError("");
      await clearActivityHistory();
    } catch (caughtError) {
      setActionError(caughtError.message);
    }
  }

  function handleCheckNow() {
    requestCheck();
  }

    return (
    <main className="notifications-page">
      <header className="notifications-header">
        <div>
          <span>Fique por dentro</span>

          <h1>Notificações e histórico</h1>

          <p>
            Acompanhe produtos, ofertas, metas
            de compra e suas atividades no Pechincha$.
          </p>
        </div>

        <button
          type="button"
          className="notifications-refresh-button"
          onClick={handleCheckNow}
        >
          <RefreshCw size={17} />
          Verificar agora
        </button>
      </header>

      <nav
        className="notifications-main-tabs"
        aria-label="Seções da Central"
      >
        <button
          type="button"
          className={
            activeTab === "notifications"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("notifications")
          }
        >
          <Bell size={18} />

          Notificações

          {unreadCount > 0 && (
            <strong>{unreadCount}</strong>
          )}
        </button>

        <button
          type="button"
          className={
            activeTab === "history"
              ? "active"
              : ""
          }
          onClick={() =>
            setActiveTab("history")
          }
        >
          <History size={18} />
          Histórico de atividades
        </button>
      </nav>

       {activeTab === "notifications" && (
        <>
          <div className="notifications-toolbar">
            <WatchedProducts />
            <div className="notifications-filters">
              {filters.map((filter) => (
                <button
                  type="button"
                  key={filter.id}
                  className={
                    activeFilter === filter.id
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setActiveFilter(filter.id)
                  }
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="mark-all-read-button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={17} />
              Marcar todas como lidas
            </button>
          </div>

          {loading ? (
            <p>Carregando notificações...</p>
          ) : filteredNotifications.length === 0 ? (
            <section className="notification-empty">
              <Bell size={46} />

              <h2>Nenhuma notificação encontrada</h2>

              <p>
                Novos avisos sobre produtos, ofertas
                e metas aparecerão aqui quando suas
                condições forem atendidas.
              </p>
            </section>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map(
                (notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                  />
                )
              )}
            </div>
          )}

          <NotificationSettings />
        </>
      )}

            {activeTab === "history" && (
        <>
          <div className="notifications-history-heading">
            <div>
              <h2>Suas atividades recentes</h2>

              <p>
                Confira ações realizadas na plataforma.
              </p>
            </div>

            {activities.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
              >
                Limpar histórico
              </button>
            )}
          </div>

          <ActivityHistory
            activities={activities}
          />
        </>
      )}

      {(error || actionError) && (
        <div className="notification-error">
          <p role="alert">
            {error || actionError}
          </p>

          <button
            type="button"
            onClick={refreshNotifications}
          >
            Tentar novamente
          </button>
        </div>
      )}
    </main>
  );
}

export default Notifications;