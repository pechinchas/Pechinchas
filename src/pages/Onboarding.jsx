import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PreferencePicker from
  "../components/auth/PreferencePicker";

import { useAuth } from "../context/AuthContext";

function Onboarding() {
  const navigate = useNavigate();

  const {
    profile,
    updateProfile,
  } = useAuth();

  const [categories, setCategories] = useState(
    profile?.categories || []
  );

  const [topics, setTopics] = useState(
    profile?.topics || []
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleContinue() {
    if (categories.length === 0) {
      setError(
        "Escolha pelo menos uma categoria para continuar."
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await updateProfile({
        categories,
        topics,
        onboarding_complete: true,
      });

      navigate("/", { replace: true });
    } catch (caughtError) {
      setError(
        caughtError.message ||
        "Não foi possível salvar suas preferências."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="onboarding-page">
      <header className="onboarding-header">
        <span>Bem-vindo ao Pechincha$!</span>

        <h1>Vamos conhecer seus interesses?</h1>

        <p>
          Escolha suas categorias favoritas para receber
          recomendações mais próximas do que você procura.
        </p>
      </header>

      <PreferencePicker
        selectedCategories={categories}
        selectedTopics={topics}
        onCategoriesChange={setCategories}
        onTopicsChange={setTopics}
      />

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      <div className="onboarding-footer">
        <button
          type="button"
          onClick={handleContinue}
          disabled={saving || categories.length === 0}
        >
          {saving
            ? "Salvando..."
            : "Salvar e descobrir ofertas"}
        </button>
      </div>
    </main>
  );
}

export default Onboarding;