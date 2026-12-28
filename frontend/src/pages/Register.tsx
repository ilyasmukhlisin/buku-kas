import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { api, ApiError } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"
import type { User } from "@/lib/types"
import { AuthLayout } from "@/components/AuthLayout"
import { InlineAlert } from "@/components/InlineAlert"
import { PasswordInput } from "@/components/PasswordInput"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type FieldErrors = Partial<Record<"name" | "email" | "password", string>>

export function RegisterPage() {
  const { signIn } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    const nextErrors: FieldErrors = {}

    if (!name.trim()) nextErrors.name = "Isi nama."
    if (!email.trim()) nextErrors.email = "Isi email."
    if (password.length < 8) nextErrors.password = "Kata sandi minimal 8 karakter."
    if (password !== confirmation) nextErrors.password = "Kata sandi tidak sama."

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const result = await api.post<{ user: User; token: string }>("/api/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: confirmation,
      })
      signIn(result.token, result.user)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        const mapped: FieldErrors = {}
        if (err.errors.name?.[0]) mapped.name = err.errors.name[0]
        if (err.errors.email?.[0]) mapped.email = err.errors.email[0]
        if (err.errors.password?.[0]) mapped.password = err.errors.password[0]
        setFieldErrors(mapped)
      } else {
        setError("Akun gagal dibuat. Coba lagi.")
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-5 space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Buat akun</h1>
        <p className="text-sm text-muted-foreground">Buku akuntansi baru, lengkap dengan akun standar.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        {error ? <InlineAlert message={error} /> : null}

        <div className="grid gap-1.5">
          <Label htmlFor="name">Nama</Label>
          <Input
            id="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(fieldErrors.name) || undefined}
          />
          {fieldErrors.name ? <p className="text-xs text-destructive">{fieldErrors.name}</p> : null}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email) || undefined}
          />
          {fieldErrors.email ? <p className="text-xs text-destructive">{fieldErrors.email}</p> : null}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="password">Kata sandi</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password) || undefined}
            aria-describedby="password-hint"
          />
          {fieldErrors.password ? (
            <p className="text-xs text-destructive">{fieldErrors.password}</p>
          ) : (
            <p id="password-hint" className="text-xs text-muted-foreground">
              Minimal 8 karakter.
            </p>
          )}
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="password-confirmation">Ulangi kata sandi</Label>
          <PasswordInput
            id="password-confirmation"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password) || undefined}
          />
        </div>

        <Button type="submit" size="lg" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Memproses…" : "Buat akun"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link to="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          Masuk
        </Link>
      </p>
    </AuthLayout>
  )
}
