import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PreferencePicker from "../components/auth/PreferencePicker";
import { useAuth } from "../context/useAuth";
import { preferenceCategories } from "../data/preferenceCategories";
import { supabase } from "../services/supabase";

function Profile() {
  const { profile, profileLoading, profileError } = useAuth();

  if (profileLoading) {
    return (
      <main className="profile-page">
        <p>Carregando perfil...</p>
      </main>
    );
  }

  if (profileError || !profile) {
    return (
      <main className="profile-page">
        <h1>Meu perfil</h1>
        <p className="auth-error" role="alert">
          {profileError || "Não foi possível carregar seu perfil."}
        </p>
      </main>
    );
  }

  return <ProfileForm key={profile.id} profile={profile} />;
}

function ProfileForm({ profile }) {
  const navigate = useNavigate();
  const { user, updateProfile, signOut } = useAuth();

  const [name, setName] = useState(profile.display_name || "");
  const [categories, setCategories] = useState(profile.categories || []);
  const [topics, setTopics] = useState(profile.topics || []);
  const [editingPreferences, setEditingPreferences] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSaveProfile() {
    if (!name.trim()) {
      setError("Informe seu nome.");
      return;
    }

    if (categories.length === 0) {
      setError("Selecione pelo menos uma categoria.");
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateProfile({
        display_name: name.trim(),
        categories,
        topics,
        onboarding_complete: true,
      });

      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        const { error: publicProfileError } = await supabase
          .from("marketplace_public_profiles")
          .upsert(
            {
              user_id: authUser.id,
              display_name: name.trim(),
            },
            {
              onConflict: "user_id",
            }
          );

        if (publicProfileError) {
          console.error(
            "Erro ao atualizar o nome público:",
            publicProfileError
          );
        }
      }

      setEditingPreferences(false);
      setMessage("Perfil atualizado com sucesso!");
    } catch (caughtError) {
      setError(
        caughtError.message ||
          "Não foi possível atualizar o perfil."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancelEdit() {
    setCategories(profile.categories || []);
    setTopics(profile.topics || []);
    setEditingPreferences(false);
  }

  async function handleLogout() {
    try {
      await signOut();
      navigate("/");
    } catch (caughtError) {
      setError(caughtError.message);
    }
  }

  return (
    <main className="profile-page">
      <header className="profile-header">
        <h1>Meu perfil</h1>
        <p>
          Gerencie seus dados e personalize suas recomendações.
        </p>
      </header>

      <section className="profile-section">
        <h2>Informações da conta</h2>

        <label>
          Nome
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
          />
        </label>

        <label>
          E-mail
          <input type="email" value={user?.email || ""} disabled />
        </label>

        <p className="profile-note">
          O e-mail é usado para entrar na sua conta.
        </p>
      </section>

      <section className="profile-section">
        <div className="profile-section-heading">
          <div>
            <h2>Meus interesses</h2>
            <p>
              Essas escolhas influenciam as ofertas recomendadas para você.
            </p>
          </div>

          {!editingPreferences && (
            <button
              type="button"
              onClick={() => setEditingPreferences(true)}
            >
              Alterar interesses
            </button>
          )}
        </div>

        {editingPreferences ? (
          <>
            <PreferencePicker
              selectedCategories={categories}
              selectedTopics={topics}
              onCategoriesChange={setCategories}
              onTopicsChange={setTopics}
            />

            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleCancelEdit}
            >
              Cancelar alteração
            </button>
          </>
        ) : (
          <div className="profile-interests-summary">
            {(profile.categories || []).map((slug) => {
              const category = preferenceCategories.find(
                (item) => item.slug === slug
              );

              return <span key={slug}>{category?.name || slug}</span>;
            })}

            <p>
              {profile.topics?.length || 0} assuntos específicos selecionados.
            </p>
          </div>
        )}
      </section>

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="auth-success" role="status">
          {message}
        </p>
      )}

      <div className="profile-footer-actions">
        <button
          type="button"
          className="profile-save-button"
          onClick={handleSaveProfile}
          disabled={saving}
        >
          {saving ? "Salvando..." : "Salvar alterações"}
        </button>

        <button
          type="button"
          className="profile-logout-button"
          onClick={handleLogout}
        >
          Sair da conta
        </button>
      </div>
    </main>
  );
}

export default Profile;