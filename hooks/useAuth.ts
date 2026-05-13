"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { ROLES } from "@/constants/roles";

type Role = (typeof ROLES)[keyof typeof ROLES] | null;

interface AuthState {
  user: User | null;
  role: Role;
  loading: boolean;
  isAdmin: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    role: null,
    loading: true,
    isAdmin: false,
  });

  const supabase = createClient();

  const fetchRole = useCallback(
    async (userId: string): Promise<Role> => {
      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();
      return (data?.role as Role) ?? null;
    },
    [supabase],
  );

  const updateState = useCallback(
    async (user: User | null) => {
      if (!user) {
        setState({ user: null, role: null, loading: false, isAdmin: false });
        return;
      }

      const role = await fetchRole(user.id);
      setState({
        user,
        role,
        loading: false,
        isAdmin: role === ROLES.ADMIN,
      });
    },
    [fetchRole],
  );

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (mounted) await updateState(session?.user ?? null);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) updateState(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [updateState, supabase]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setState({ user: null, role: null, loading: false, isAdmin: false });
    window.location.href = "/";
  }, [supabase]);

  return { ...state, signOut };
}
