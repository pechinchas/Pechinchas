import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { supabase } from "../services/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const [authLoading, setAuthLoading] =
    useState(true);

  const [profileLoading, setProfileLoading] =
    useState(true);

  const [profileError, setProfileError] =
    useState("");

  // Recuperar a sessão e acompanhar login/logout.

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(
      ({ data }) => {
        if (!active) return;

        setUser(data.session?.user ?? null);
        setAuthLoading(false);
      }
    );

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;

        setUser(session?.user ?? null);
        setAuthLoading(false);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Buscar o perfil do usuário autenticado.

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setProfile(null);
      setProfileError("");
      setProfileLoading(false);
      return;
    }

    let active = true;

    setProfile(null);
    setProfileLoading(true);
    setProfileError("");

    async function loadProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, display_name, categories, topics, onboarding_complete"
        )
        .eq("id", user.id)
        .single();

      if (!active) return;

      if (error) {
        setProfileError(error.message);
        setProfile(null);
      } else {
        setProfile(data);
      }

      setProfileLoading(false);
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.id, authLoading]);

  async function updateProfile(changes) {
    if (!user) {
      throw new Error("Usuário não autenticado.");
    }

    const { data, error } = await supabase
      .from("profiles")
      .update(changes)
      .eq("id", user.id)
      .select(
        "id, display_name, categories, topics, onboarding_complete"
      )
      .single();

    if (error) {
      throw error;
    }

    setProfile(data);

    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authLoading,
        profileLoading,
        profileError,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth deve ser usado dentro de AuthProvider."
    );
  }

  return context;
}