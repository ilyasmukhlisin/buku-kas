import { Link } from "react-router-dom"
import { ArrowUpRight, BookOpen, Star } from "lucide-react"
import { AUTHOR_NAME, REPO_URL, SOCIAL_LINKS } from "@/lib/site"
import { Button } from "@/components/ui/button"

function FooterBrand() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <BookOpen className="size-4" />
      </span>
      Buku Kas
    </Link>
  )
}

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <footer className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-5 text-xs text-muted-foreground">
        <span>Dibuat oleh {AUTHOR_NAME}</span>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 py-1 underline-offset-4 hover:text-foreground hover:underline"
        >
          <Star className="size-3.5" />
          Beri bintang di GitHub
        </a>
        {SOCIAL_LINKS.map((social) => (
          <a
            key={social.label}
            href={social.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 py-1 underline-offset-4 hover:text-foreground hover:underline"
          >
            {social.label}
            <ArrowUpRight className="size-3" />
          </a>
        ))}
      </footer>
    )
  }

  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-[1.2fr_1fr_0.8fr] sm:gap-8">
          <div className="max-w-xs">
            <FooterBrand />
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Aplikasi buku kas dan belajar akuntansi untuk pemula.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-medium">Repo GitHub</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Kode terbuka. Beri bintang kalau proyek ini membantu.
            </p>
            <Button asChild variant="outline" size="sm" className="mt-3 h-9 px-3">
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                <Star />
                Beri bintang di GitHub
              </a>
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">{REPO_URL.replace("https://", "")}</p>
          </div>

          <div>
            <h2 className="text-sm font-medium">Sosial</h2>
            <ul className="mt-2 grid gap-1 text-sm">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 py-1 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {social.label}
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Buku Kas. Dibuat oleh {AUTHOR_NAME}.
          </p>
          <p>Dibangun dengan Laravel dan React.</p>
        </div>
      </div>
    </footer>
  )
}
