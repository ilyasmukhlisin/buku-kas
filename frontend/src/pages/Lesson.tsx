import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ChevronLeft, ChevronRight, NotebookPen } from "lucide-react"
import { ALL_LESSONS, findLesson, type LessonExample } from "@/data/roadmap"
import { formatMoney } from "@/lib/format"
import { useLessonProgress } from "@/lib/useLessonProgress"
import { InlineAlert } from "@/components/InlineAlert"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function ExampleTable({ example }: { example: LessonExample }) {
  const totalDebit = example.lines.reduce((sum, line) => sum + (line.debit ?? 0), 0)
  const totalCredit = example.lines.reduce((sum, line) => sum + (line.credit ?? 0), 0)

  return (
    <section>
      <h2 className="text-lg font-semibold">Contoh jurnal</h2>
      {example.caption ? <p className="mt-1 text-sm text-muted-foreground">{example.caption}</p> : null}
      <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Akun</TableHead>
              <TableHead className="text-right">Debit</TableHead>
              <TableHead className="text-right">Kredit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {example.lines.map((line, index) => (
              <TableRow key={`${line.account}-${index}`}>
                <TableCell>{line.account}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {line.debit ? formatMoney(line.debit) : "—"}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {line.credit ? formatMoney(line.credit) : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(totalDebit)}</TableCell>
              <TableCell className="text-right tabular-nums">{formatMoney(totalCredit)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </section>
  )
}

export function LessonPage() {
  const { slug } = useParams()
  const item = slug ? findLesson(slug) : undefined
  const { completed, loading: progressLoading, error: progressError, saving, saveError, toggle } = useLessonProgress()

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Pelajaran tidak ditemukan</h1>
        <Button variant="outline" className="mt-4" asChild>
          <Link to="/belajar">
            <ArrowLeft />
            Kembali ke roadmap
          </Link>
        </Button>
      </div>
    )
  }

  const { lesson, stage } = item
  const index = ALL_LESSONS.findIndex((entry) => entry.lesson.slug === lesson.slug)
  const previous = index > 0 ? ALL_LESSONS[index - 1] : null
  const next = index < ALL_LESSONS.length - 1 ? ALL_LESSONS[index + 1] : null

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        to="/belajar"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeft className="size-4" />
        Belajar
      </Link>

      <p className="text-sm text-muted-foreground">{stage.title}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{lesson.title}</h1>
      <p className="mt-2 text-muted-foreground">{lesson.summary}</p>

      {!progressError ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-muted/50 px-4 py-3">
          <label htmlFor="lesson-completed" className="text-sm font-medium">
            Tandai selesai
          </label>
          <Switch
            id="lesson-completed"
            checked={completed.has(lesson.slug)}
            disabled={progressLoading || saving === lesson.slug}
            onCheckedChange={(checked) => toggle(lesson.slug, checked)}
          />
        </div>
      ) : null}
      {saveError ? (
        <div className="mt-3">
          <InlineAlert message={saveError} />
        </div>
      ) : null}

      <div className="mt-8 space-y-8">
        {lesson.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="text-lg font-semibold">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-foreground/90">
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        {lesson.example ? <ExampleTable example={lesson.example} /> : null}

        {lesson.practice ? (
          <section className="rounded-xl bg-muted/60 p-4 sm:p-5">
            <h2 className="text-base font-semibold">Latihan</h2>
            <p className="mt-2 leading-relaxed">{lesson.practice.prompt}</p>
            <Button asChild className="mt-4">
              <Link to="/jurnal/baru">
                <NotebookPen />
                Catat di jurnal
              </Link>
            </Button>
          </section>
        ) : null}
      </div>

      <nav className="mt-10 flex items-stretch justify-between gap-4 border-t pt-5">
        {previous ? (
          <Link
            to={`/belajar/${previous.lesson.slug}`}
            className="group flex min-w-0 flex-1 flex-col gap-1 rounded-lg p-2 -ml-2 transition-colors hover:bg-muted/50"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5" />
              Sebelumnya
            </span>
            <span className="truncate text-sm font-medium group-hover:underline">{previous.lesson.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}

        {next ? (
          <Link
            to={`/belajar/${next.lesson.slug}`}
            className="group flex min-w-0 flex-1 flex-col items-end gap-1 rounded-lg p-2 -mr-2 text-right transition-colors hover:bg-muted/50"
          >
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              Berikutnya
              <ChevronRight className="size-3.5" />
            </span>
            <span className="w-full truncate text-sm font-medium group-hover:underline">{next.lesson.title}</span>
          </Link>
        ) : (
          <span className="flex-1" />
        )}
      </nav>
    </article>
  )
}
