import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";
import { AuthContext } from "./AuthContextValue";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSession() {
      const { data } = await supabase.auth.getSession();

      if (!active) return;

      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    if (!user) {
      queueMicrotask(() => {
        if (!active) return;
        setProfile(null);
        setProfileError("");
        setProfileLoading(false);
      });

      return () => {
        active = false;
      };
    }

    async function loadProfile() {
      setProfileLoading(true);
      setProfileError("");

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
  }, [user, authLoading]);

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

    if (error) throw error;

    setProfile(data);
    return data;
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;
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