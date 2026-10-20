import {
  Navigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

function RequireAuth({ children }) {
  const location = useLocation();

  const {
    user,
    authLoading,
    profileLoading,
    profileError,
  } = useAuth();

  if (authLoading || profileLoading) {
    return (
      <main className="auth-status">
        <p>Carregando sua conta...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/entrar"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (profileError) {
    return (
      <main className="auth-status">
        <h1>Não foi possível carregar seu perfil</h1>
        <p>{profileError}</p>
        <p>
          Confira a conexão e as configurações do Supabase.
        </p>
      </main>
    );
  }

  return children;
}

export default RequireAuth;