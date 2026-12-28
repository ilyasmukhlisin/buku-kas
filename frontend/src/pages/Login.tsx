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

export function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!email.trim() || !password) {
      setError("Isi email dan kata sandi.")
      return
    }

    setSubmitting(true)
    try {
      const result = await api.post<{ user: User; token: string }>("/api/login", {
        email: email.trim(),
        password,
      })
      signIn(result.token, result.user)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Tidak bisa masuk. Coba lagi.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-5 space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">Masuk</h1>
        <p className="text-sm text-muted-foreground">Lanjutkan pencatatan akuntansimu.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        {error ? <InlineAlert message={error} /> : null}

        <div className="grid gap-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(error) || undefined}
          />
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="password">Kata sandi</Label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(error) || undefined}
          />
        </div>

        <Button type="submit" size="lg" disabled={submitting} className="mt-1 w-full">
          {submitting ? "Memproses…" : "Masuk"}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link to="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
          Buat akun
        </Link>
      </p>
    </AuthLayout>
  )
}
