import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import type { Session, User } from "@supabase/supabase-js"

import { supabase, isSupabaseConfigured } from "@/lib/supabase"

type AuthContextValue = {
  user: User | null
  session: Session | null
  loading: boolean
  /** Role from the separate `user_roles` table (never user-editable). */
  role: "admin" | "customer" | null
  isAdmin: boolean
  roleLoading: boolean
  /** True when VITE_SUPABASE_* env vars are present. */
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (
    fullName: string,
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>
  signInWithGoogle: () => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  /** Sends the Supabase "reset password" email (link lands on /reset-password). */
  resetPassword: (email: string) => Promise<{ error: string | null }>
  /** Sets a new password while in a password-recovery session. */
  updatePassword: (password: string) => Promise<{ error: string | null }>
  /** True between clicking the recovery link and completing the reset. */
  isPasswordRecovery: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const [role, setRole] = useState<"admin" | "customer" | null>(null)
  const [roleLoading, setRoleLoading] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      if (!mounted) return
      setSession(next)
      setLoading(false)
      if (event === "PASSWORD_RECOVERY") setIsPasswordRecovery(true)
      if (event === "SIGNED_IN" && next && window.location.pathname !== "/reset-password") {
        setIsPasswordRecovery(false)
      }
    })
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  /* Resolve the role from user_roles whenever the session changes. */
  useEffect(() => {
    const uid = session?.user?.id
    if (!supabase || !uid) {
      setRole(null)
      setRoleLoading(false)
      return
    }
    let cancelled = false
    setRoleLoading(true)
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", uid)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.warn("[NEXORA] Failed to load user role:", error.message)
          setRole("customer")
        } else {
          setRole((data?.role as "admin" | "customer" | undefined) ?? "customer")
        }
        setRoleLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [session?.user?.id])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: "not-configured" }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }, [])

  const signUp = useCallback(
    async (fullName: string, email: string, password: string) => {
      if (!supabase) return { error: "not-configured", needsConfirmation: false }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          // Where the verification email link lands the user.
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })
      if (error) return { error: error.message, needsConfirmation: false }
      // If email confirmation is enabled there is no session yet.
      return { error: null, needsConfirmation: !data.session }
    },
    [],
  )

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) return { error: "not-configured" }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    })
    return { error: error?.message ?? null }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
    setIsPasswordRecovery(false)
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) return { error: "not-configured" }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error: error?.message ?? null }
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) return { error: "not-configured" }
    const { error } = await supabase.auth.updateUser({ password })
    if (!error) setIsPasswordRecovery(false)
    return { error: error?.message ?? null }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      loading,
      role,
      isAdmin: role === "admin",
      roleLoading,
      isConfigured: isSupabaseConfigured,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      updatePassword,
      isPasswordRecovery,
    }),
    [session, loading, role, roleLoading, signIn, signUp, signInWithGoogle, signOut, resetPassword, updatePassword, isPasswordRecovery],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>")
  return ctx
}
