import { useState } from "react";

import { useNotifications } from
  "../../context/NotificationContext";

function NotificationSettings() {
  const {
    preferences,
    updatePreferences,
  } = useNotifications();

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const options = [
    {
      key: "price_alerts",
      title: "Alertas de preço",
      description:
        "Avisar quando um produto salvo atingir meu preço desejado.",
    },
    {
      key: "offer_alerts",
      title: "Ofertas personalizadas",
      description:
        "Mostrar avisos de ofertas relacionadas aos meus interesses.",
    },
    {
      key: "goal_alerts",
      title: "Lembretes de metas",
      description:
        "Avisar quando uma meta financeira estiver perto da data desejada.",
    },
  ];

  async function handleChange(key, checked) {
    setSaving(true);
    setError("");

    try {
      await updatePreferences({
        [key]: checked,
      });
    } catch (caughtError) {
      setError(caughtError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="notification-settings">
      <h2>Preferências de notificações</h2>

      <p>
        Escolha quais avisos deseja receber
        dentro do Pechincha$.
      </p>

      {options.map((option) => (
        <label
          className="notification-setting-row"
          key={option.key}
        >
          <div>
            <strong>{option.title}</strong>

            <span>{option.description}</span>
          </div>

          <input
            type="checkbox"
            checked={Boolean(
              preferences[option.key]
            )}
            disabled={saving}
            onChange={(event) =>
              handleChange(
                option.key,
                event.target.checked
              )
            }
          />
        </label>
      ))}

      {error && (
        <p className="notification-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default NotificationSettings;