import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../services/supabase";
import { useAuth } from "./useAuth";

const NotificationContext = createContext(null);

const defaultPreferences = {
  price_alerts: true,
  offer_alerts: true,
  goal_alerts: true,
};

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;

  const [notifications, setNotifications] = useState([]);
  const [activities, setActivities] = useState([]);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkVersion, setCheckVersion] = useState(0);

  const refreshNotifications = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setActivities([]);
      setPreferences(defaultPreferences);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const [
        notificationsResult,
        activitiesResult,
        preferencesResult,
      ] = await Promise.all([
        supabase
          .from("user_notifications")
          .select("*")
          .eq("user_id", userId)
          .eq("is_dismissed", false)
          .order("created_at", {
            ascending: false,
          })
          .limit(100),

        supabase
          .from("activity_events")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", {
            ascending: false,
          })
          .limit(100),

        supabase
          .from("notification_preferences")
          .select("*")
          .eq("user_id", userId)
          .maybeSingle(),
      ]);

      if (notificationsResult.error) {
        throw notificationsResult.error;
      }

      if (activitiesResult.error) {
        throw activitiesResult.error;
      }

      if (preferencesResult.error) {
        throw preferencesResult.error;
      }

      setNotifications(notificationsResult.data || []);
      setActivities(activitiesResult.data || []);
      setPreferences(
        preferencesResult.data || defaultPreferences
      );
    } catch (caughtError) {
      setError(
        caughtError.message ||
        "Não foi possível carregar suas notificações."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;

    async function init() {
      if (active) {
        await refreshNotifications();
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [refreshNotifications]);

  const createNotification = useCallback(
    async ({
      eventKey,
      kind,
      title,
      message,
      targetPath,
    }) => {
      if (!userId) return;

      const { data, error: insertError } =
        await supabase
          .from("user_notifications")
          .insert({
            user_id: userId,
            event_key: eventKey,
            kind,
            title,
            message,
            target_path: targetPath,
          })
          .select()
          .single();

      // Código PostgreSQL para registro duplicado.
      if (insertError?.code === "23505") {
        return;
      }

      if (insertError) {
        throw insertError;
      }

      setNotifications((current) => [
        data,
        ...current.filter(
          (item) => item.id !== data.id
        ),
      ].slice(0, 100));
    },
    [userId]
  );

  async function markAsRead(notificationId) {
    if (!userId) return;

    const { error: updateError } = await supabase
      .from("user_notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", userId);

    if (updateError) throw updateError;

    setNotifications((current) =>
      current.map((item) =>
        item.id === notificationId
          ? { ...item, is_read: true }
          : item
      )
    );
  }

  async function markAllAsRead() {
    if (!userId) return;

    const { error: updateError } = await supabase
      .from("user_notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (updateError) throw updateError;

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        is_read: true,
      }))
    );
  }

  async function removeNotification(notificationId) {
    if (!userId) return;

    const { error: deleteError } = await supabase
      .from("user_notifications")
      .update({
        is_dismissed: true,
        is_read: true,
      })
      .eq("id", notificationId)
      .eq("user_id", userId);

    if (deleteError) throw deleteError;

    setNotifications((current) =>
      current.filter(
        (item) => item.id !== notificationId
      )
    );
  }

  async function updatePreferences(changes) {
    if (!userId) {
      throw new Error("Entre na sua conta.");
    }

    const nextPreferences = {
      price_alerts: preferences.price_alerts,
      offer_alerts: preferences.offer_alerts,
      goal_alerts: preferences.goal_alerts,
      ...changes,
    };

    const { data, error: updateError } =
      await supabase
        .from("notification_preferences")
        .upsert(
          {
            user_id: userId,
            ...nextPreferences,
          },
          {
            onConflict: "user_id",
          }
        )
        .select()
        .single();

    if (updateError) throw updateError;

    setPreferences(data);
  }

  const logActivity = useCallback(
    async ({
      action,
      summary,
      targetPath = "/",
    }) => {
      if (!userId) return;

      const { data, error: insertError } =
        await supabase
          .from("activity_events")
          .insert({
            user_id: userId,
            action,
            summary,
            target_path: targetPath,
          })
          .select()
          .single();

      if (insertError) throw insertError;

      setActivities((current) => [
        data,
        ...current,
      ].slice(0, 100));
    },
    [userId]
  );

  async function clearActivityHistory() {
    if (!userId) return;

    const { error: deleteError } =
      await supabase
        .from("activity_events")
        .delete()
        .eq("user_id", userId);

    if (deleteError) throw deleteError;

    setActivities([]);
  }

  const requestCheck = useCallback(() => {
    setCheckVersion((current) => current + 1);
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        activities,
        preferences,

        loading,
        error,
        unreadCount,
        checkVersion,

        refreshNotifications,
        createNotification,

        markAsRead,
        markAllAsRead,
        removeNotification,

        updatePreferences,

        logActivity,
        clearActivityHistory,

        requestCheck,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications deve ser usado dentro de NotificationProvider."
    );
  }

  return context;
}