import {
  useEffect,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import { supabase } from "../services/supabase";
import { useAuth } from "../context/AuthContext";

function AuthPage({ initialMode = "login" }) {
  const navigate = useNavigate();

  const {
    user,
    profile,
    authLoading,
    profileLoading,
  } = useAuth();

  const [mode, setMode] = useState(initialMode);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const isSignup = mode === "signup";

  useEffect(() => {
    if (
      authLoading ||
      profileLoading ||
      !user ||
      !profile
    ) {
      return;
    }

    navigate(
      profile.onboarding_complete
        ? "/perfil"
        : "/interesses",
      { replace: true }
    );
  }, [
    user,
    profile,
    authLoading,
    profileLoading,
    navigate,
  ]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (isSignup && !name.trim()) {
      setError("Informe seu nome.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Utilize uma senha com pelo menos 8 caracteres."
      );
      return;
    }

    setLoading(true);

    try {
      if (isSignup) {
        const { data, error: signupError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                display_name: name.trim(),
              },
              emailRedirectTo:
                `${window.location.origin}/entrar`,
            },
          });

        if (signupError) {
          throw signupError;
        }

        if (!data.session) {
          setMessage(
            "Confira seu e-mail para confirmar o cadastro. Depois, entre na sua conta."
          );
        }
      } else {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) {
          throw loginError;
        }
      }
    } catch (caughtError) {
      setError(
        caughtError.message ||
        "Não foi possível concluir a operação."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <span className="auth-brand">Pechincha$</span>

        <h1>
          {isSignup
            ? "Crie sua conta"
            : "Entre na sua conta"}
        </h1>

        <p>
          {isSignup
            ? "Cadastre-se para receber ofertas mais próximas dos seus interesses."
            : "Continue descobrindo ofertas e acompanhando seus produtos."}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={!isSignup ? "active" : ""}
            onClick={() => switchMode("login")}
          >
            Entrar
          </button>

          <button
            type="button"
            className={isSignup ? "active" : ""}
            onClick={() => switchMode("signup")}
          >
            Cadastrar
          </button>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          {isSignup && (
            <label>
              Seu nome

              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                required
                maxLength={80}
                placeholder="Como podemos chamar você?"
              />
            </label>
          )}

          <label>
            E-mail

            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              placeholder="voce@exemplo.com"
            />
          </label>

          <label>
            Senha

            <input
              type="password"
              autoComplete={
                isSignup
                  ? "new-password"
                  : "current-password"
              }
              minLength={8}
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
              placeholder="Mínimo de 8 caracteres"
            />
          </label>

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

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Processando..."
              : isSignup
                ? "Criar conta"
                : "Entrar"}
          </button>
        </form>

        <button
          type="button"
          className="auth-switch-link"
          onClick={() =>
            switchMode(
              isSignup ? "login" : "signup"
            )
          }
        >
          {isSignup
            ? "Já tem uma conta? Entrar"
            : "Ainda não tem uma conta? Cadastre-se"}
        </button>
      </section>
    </main>
  );
}

export default AuthPage;