import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { ROADMAP } from "@/data/roadmap"
import { PageHeader } from "@/components/PageHeader"

export function RoadmapPage() {
  return (
    <>
      <PageHeader title="Belajar" description="Roadmap akuntansi untuk pemula." />

      <div className="space-y-10">
        {ROADMAP.map((stage, stageIndex) => (
          <section key={stage.id}>
            <div className="mb-3 flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold tabular-nums text-muted-foreground">
                {String(stageIndex + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{stage.title}</h2>
                <p className="text-sm text-muted-foreground">{stage.description}</p>
              </div>
            </div>

            <ul className="divide-y overflow-hidden rounded-xl ring-1 ring-foreground/10 sm:ml-11">
              {stage.lessons.map((lesson) => (
                <li key={lesson.slug}>
                  <Link
                    to={`/belajar/${lesson.slug}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{lesson.title}</span>
                      <span className="block text-sm text-muted-foreground">{lesson.summary}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
