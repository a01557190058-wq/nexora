import { useRef, useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Database, Home, LogOut } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/context/AuthContext"
import { Seo } from "@/components/seo/Seo"
import { useLanguage } from "@/context/LanguageContext"
import { cn } from "@/lib/utils"

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2 3.7-5 3.7-8.8Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5L1.3 17.3C3.3 21.2 7.3 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4L1.3 6.7C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l3.9-2.9Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.7l3.9 2.9c.9-2.8 3.6-4.9 6.8-4.9Z"
    />
  </svg>
)

function safeNext(raw: string | null): string {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"
}

function NotConfiguredNotice() {
  const { dict } = useLanguage()
  return (
    <div
      role="alert"
      className="mb-5 flex items-start gap-3 rounded-xl border border-accent/50 bg-accent/10 p-4"
    >
      <Database className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
      <div>
        <p className="text-sm font-extrabold">{dict.auth.notConfiguredTitle}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {dict.auth.notConfiguredBody}
        </p>
      </div>
    </div>
  )
}

function AuthShell({
  title,
  subtitle,
  children,
  footer,
  seoDescription,
  seoPath,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
  seoDescription: string
  seoPath: string
}) {
  const { user, isConfigured, signOut } = useAuth()
  const { dict } = useLanguage()
  const navigate = useNavigate()

  return (
    <section className="container-nexora flex justify-center py-10 sm:py-16">
      <Seo title={title} description={seoDescription} path={seoPath} noindex />
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-8">
          <h1 className="text-2xl font-black tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>

          {user && isConfigured ? (
            <div className="mt-6">
              <p className="font-num rounded-xl bg-muted px-4 py-3 text-center text-sm font-bold dark:bg-muted" dir="ltr">
                {user.email}
              </p>
              <div className="mt-4 flex gap-2">
                <Button asChild className="flex-1 rounded-xl">
                  <Link to="/">
                    <Home aria-hidden />
                    {dict.common.home}
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={async () => {
                    await signOut()
                    toast.success(dict.auth.loggedOut)
                    navigate("/")
                  }}
                >
                  <LogOut aria-hidden />
                  {dict.auth.logout}
                </Button>
              </div>
            </div>
          ) : (
            <>
              {!isConfigured && (
                <div className="mt-5">
                  <NotConfiguredNotice />
                </div>
              )}
              <div className={cn(isConfigured ? "mt-6" : "mt-0")}>{children}</div>
              <Separator className="my-5" />
              <div className="text-center text-sm text-muted-foreground">{footer}</div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function useAuthForm() {
  const { dict } = useLanguage()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})

  const validateEmail = (v: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
      ? ""
      : dict.contact.invalidEmail

  return {
    dict,
    email,
    setEmail,
    password,
    setPassword,
    name,
    setName,
    busy,
    setBusy,
    errors,
    setErrors,
    validateEmail,
  }
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mt-1.5 text-xs font-bold text-destructive">
      {message}
    </p>
  )
}

const inputCls = "mt-2 h-11 rounded-xl"

export function LoginPage() {
  const { dict, locale } = useLanguage()
  const { signIn, signInWithGoogle, isConfigured } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = safeNext(searchParams.get("next"))
  const f = useAuthForm()
  // Client-side throttle: after 3 failed attempts, pause 15s. Real rate
  // limiting is enforced server-side by Supabase Auth (+ optional CAPTCHA).
  const failedAttempts = useRef(0)
  const [locked, setLocked] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (locked) return
    const errs: typeof f.errors = {}
    const emailErr = f.validateEmail(f.email)
    if (emailErr) errs.email = emailErr
    if (!f.password) errs.password = dict.contact.required
    f.setErrors(errs)
    if (Object.keys(errs).length) return

    f.setBusy(true)
    const { error } = await signIn(f.email.trim(), f.password)
    f.setBusy(false)
    if (error) {
      failedAttempts.current += 1
      if (failedAttempts.current >= 3) {
        failedAttempts.current = 0
        setLocked(true)
        window.setTimeout(() => setLocked(false), 15_000)
      }
      toast.error(
        /not confirmed|confirm.*email|email.*confirm/i.test(error)
          ? dict.auth.emailNotConfirmed
          : /invalid|credentials/i.test(error)
            ? dict.auth.invalidCredentials
            : error,
      )
      return
    }
    toast.success(dict.auth.loginSuccess)
    navigate(next, { replace: true })
  }

  const onGoogle = async () => {
    f.setBusy(true)
    const { error } = await signInWithGoogle()
    f.setBusy(false)
    if (error) toast.error(error)
  }

  return (
    <AuthShell
      title={dict.auth.loginTitle}
      subtitle={dict.auth.welcomeBack}
      seoDescription={dict.seoMeta.login}
      seoPath="/login"
      footer={
        <>
          {dict.auth.noAccount}{" "}
          <Link
            to={next === "/" ? "/register" : `/register?next=${encodeURIComponent(next)}`}
            className="font-extrabold text-primary underline-offset-4 hover:underline"
          >
            {dict.auth.registerLink}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div>
          <Label htmlFor="login-email">{dict.auth.email}</Label>
          <Input
            id="login-email"
            type="email"
            dir="ltr"
            value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputCls}
            autoComplete="email"
            aria-invalid={!!f.errors.email}
          />
          <FieldError message={f.errors.email} />
        </div>
        <div>
          <Label htmlFor="login-password">{dict.auth.password}</Label>
          <Input
            id="login-password"
            type="password"
            dir="ltr"
            value={f.password}
            onChange={(e) => f.setPassword(e.target.value)}
            className={inputCls}
            autoComplete="current-password"
            aria-invalid={!!f.errors.password}
          />
          <FieldError message={f.errors.password} />
          <div className="mt-2 text-end">
            <Link
              to="/forgot-password"
              className="text-xs font-extrabold text-primary underline-offset-4 transition-colors hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              {dict.auth.forgotLink}
            </Link>
          </div>
        </div>
        <Button type="submit" size="lg" className="mt-1 h-12 w-full rounded-xl" disabled={f.busy || locked || !isConfigured}>
          {f.busy ? dict.auth.loggingIn : dict.auth.login}
        </Button>
        {locked && (
          <p role="alert" className="text-center text-xs font-bold text-destructive">
            {locale === "ar"
              ? "تم إيقاف المحاولات مؤقتًا — حاول مجددًا بعد 15 ثانية."
              : "Too many failed attempts — please wait 15 seconds and try again."}
          </p>
        )}
      </form>

      {isConfigured && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs font-bold text-muted-foreground">
            <span className="h-px flex-1 bg-border" aria-hidden />
            {dict.auth.or}
            <span className="h-px flex-1 bg-border" aria-hidden />
          </div>
          <Button
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-xl"
            onClick={onGoogle}
            disabled={f.busy}
          >
            <GoogleIcon />
            {dict.auth.continueGoogle}
          </Button>
        </>
      )}
    </AuthShell>
  )
}

export function RegisterPage() {
  const { dict } = useLanguage()
  const { signUp, signInWithGoogle, isConfigured } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const next = safeNext(searchParams.get("next"))
  const f = useAuthForm()

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: typeof f.errors = {}
    if (!f.name.trim()) errs.name = dict.contact.required
    const emailErr = f.validateEmail(f.email)
    if (emailErr) errs.email = emailErr
    if (f.password.length < 6) errs.password = dict.auth.weakPassword
    f.setErrors(errs)
    if (Object.keys(errs).length) return

    f.setBusy(true)
    const { error, needsConfirmation } = await signUp(
      f.name.trim(),
      f.email.trim(),
      f.password,
    )
    f.setBusy(false)
    if (error) {
      toast.error(error)
      return
    }
    if (needsConfirmation) {
      toast.success(`${dict.auth.registerSuccess} — ${dict.auth.checkEmail}`)
      navigate("/login", { replace: true })
      return
    }
    toast.success(dict.auth.registerSuccess)
    navigate(next, { replace: true })
  }

  const onGoogle = async () => {
    f.setBusy(true)
    const { error } = await signInWithGoogle()
    f.setBusy(false)
    if (error) toast.error(error)
  }

  return (
    <AuthShell
      title={dict.auth.registerTitle}
      subtitle={dict.auth.createWelcome}
      seoDescription={dict.seoMeta.register}
      seoPath="/register"
      footer={
        <>
          {dict.auth.haveAccount}{" "}
          <Link
            to={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`}
            className="font-extrabold text-primary underline-offset-4 hover:underline"
          >
            {dict.auth.loginLink}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div>
          <Label htmlFor="register-name">{dict.auth.fullName}</Label>
          <Input
            id="register-name"
            value={f.name}
            onChange={(e) => f.setName(e.target.value)}
            placeholder={dict.contact.namePlaceholder}
            className={inputCls}
            autoComplete="name"
            aria-invalid={!!f.errors.name}
          />
          <FieldError message={f.errors.name} />
        </div>
        <div>
          <Label htmlFor="register-email">{dict.auth.email}</Label>
          <Input
            id="register-email"
            type="email"
            dir="ltr"
            value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputCls}
            autoComplete="email"
            aria-invalid={!!f.errors.email}
          />
          <FieldError message={f.errors.email} />
        </div>
        <div>
          <Label htmlFor="register-password">{dict.auth.password}</Label>
          <Input
            id="register-password"
            type="password"
            dir="ltr"
            value={f.password}
            onChange={(e) => f.setPassword(e.target.value)}
            className={inputCls}
            autoComplete="new-password"
            aria-invalid={!!f.errors.password}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">{dict.auth.passwordHint}</p>
          <FieldError message={f.errors.password} />
        </div>
        <Button type="submit" size="lg" className="mt-1 h-12 w-full rounded-xl" disabled={f.busy || !isConfigured}>
          {f.busy ? dict.auth.registering : dict.auth.register}
        </Button>
      </form>

      {isConfigured && (
        <>
          <div className="my-5 flex items-center gap-3 text-xs font-bold text-muted-foreground">
            <span className="h-px flex-1 bg-border" aria-hidden />
            {dict.auth.or}
            <span className="h-px flex-1 bg-border" aria-hidden />
          </div>
          <Button
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-xl"
            onClick={onGoogle}
            disabled={f.busy}
          >
            <GoogleIcon />
            {dict.auth.continueGoogle}
          </Button>
        </>
      )}
    </AuthShell>
  )
}

/* --------------------------------------------------------- Forgot password */

export function ForgotPasswordPage() {
  const { dict } = useLanguage()
  const { resetPassword, isConfigured } = useAuth()
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(dict.contact.invalidEmail)
      return
    }
    setError("")
    setBusy(true)
    const { error: err } = await resetPassword(email.trim())
    setBusy(false)
    if (err) {
      toast.error(err)
      return
    }
    setSent(true)
  }

  return (
    <AuthShell
      title={dict.auth.forgotTitle}
      subtitle={dict.auth.forgotBody}
      seoDescription={dict.seoMeta.login}
      seoPath="/forgot-password"
      footer={
        <Link
          to="/login"
          className="font-extrabold text-primary underline-offset-4 hover:underline"
        >
          {dict.auth.backToLogin}
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-xl bg-success-soft px-4 py-3.5 text-sm font-bold leading-6 text-success" role="status">
          {dict.auth.resetSentBody}
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <Label htmlFor="forgot-email">{dict.auth.email}</Label>
            <Input
              id="forgot-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setError("")
              }}
              placeholder="you@example.com"
              className={inputCls}
              autoComplete="email"
              aria-invalid={!!error}
            />
            <FieldError message={error} />
          </div>
          <Button type="submit" size="lg" className="h-12 w-full rounded-xl" disabled={busy || !isConfigured}>
            {busy ? dict.auth.loggingIn : dict.auth.sendResetLink}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

/* ---------------------------------------------------------- Reset password */

export function ResetPasswordPage() {
  const { dict } = useLanguage()
  const { updatePassword, isPasswordRecovery, isConfigured, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (password.length < 6) next.password = dict.auth.weakPassword
    if (confirm !== password) next.confirm = dict.auth.passwordMismatch
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const { error } = await updatePassword(password)
    setBusy(false)
    if (error) {
      toast.error(error)
      return
    }
    toast.success(dict.auth.resetSuccess)
    navigate("/account", { replace: true })
  }

  const invalidLink = isConfigured && !loading && !isPasswordRecovery

  return (
    <AuthShell
      title={dict.auth.resetTitle}
      subtitle={dict.auth.newPassword}
      seoDescription={dict.seoMeta.login}
      seoPath="/reset-password"
      footer={
        <Link
          to="/login"
          className="font-extrabold text-primary underline-offset-4 hover:underline"
        >
          {dict.auth.backToLogin}
        </Link>
      }
    >
      {invalidLink ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-destructive-soft px-4 py-3.5 text-sm font-bold leading-6 text-destructive dark:text-red-200" role="alert">
            {dict.auth.resetInvalidLink}
          </div>
          <Button asChild size="lg" className="h-12 w-full rounded-xl">
            <Link to="/forgot-password">{dict.auth.requestNewLink}</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <div>
            <Label htmlFor="reset-password">{dict.auth.newPassword}</Label>
            <Input
              id="reset-password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              autoComplete="new-password"
              aria-invalid={!!errors.password}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">{dict.auth.passwordHint}</p>
            <FieldError message={errors.password} />
          </div>
          <div>
            <Label htmlFor="reset-confirm">{dict.auth.confirmPassword}</Label>
            <Input
              id="reset-confirm"
              type="password"
              dir="ltr"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputCls}
              autoComplete="new-password"
              aria-invalid={!!errors.confirm}
            />
            <FieldError message={errors.confirm} />
          </div>
          <Button type="submit" size="lg" className="h-12 w-full rounded-xl" disabled={busy || !isConfigured}>
            {busy ? dict.auth.loggingIn : dict.auth.resetTitle}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
