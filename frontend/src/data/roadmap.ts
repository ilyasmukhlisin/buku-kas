export interface JournalTableLine {
  code?: string
  account: string
  debit?: number | "xxx" | null
  credit?: number | "xxx" | null
}

export interface JournalTableData {
  caption?: string
  lines: JournalTableLine[]
}

export type StoryBlock =
  | { type: "paragraph"; text: string }
  | { type: "journalTable"; caption?: string; lines: JournalTableLine[] }

export interface SetupOption {
  label: string
  correct: boolean
  feedback: string
}

export interface MissionSetup {
  nameStep?: {
    prompt: string
    placeholder?: string
  }
  confirmQuestion?: string
  capitalQuestion?: {
    question: string
    options: SetupOption[]
  }
}

export interface ExerciseLine {
  code: string
  account: string
  debit?: number
  credit?: number
}

export interface MissionExercise {
  prompt: string
  lines: ExerciseLine[]
}

export interface MissionHint {
  text: string
  table?: JournalTableData
}

export interface Lesson {
  slug: string
  title: string
  summary: string
  date?: string
  description?: string
  setup?: MissionSetup
  story: StoryBlock[]
  exercise?: MissionExercise
  hints?: MissionHint[]
  revealNote?: string
  after?: string[]
}

export interface Stage {
  id: string
  number: string
  title: string
  description: string
  lessons: Lesson[]
}

interface ChapterFile {
  id?: string
  title: string
  description: string
}

const modules = import.meta.glob<{ default: ChapterFile | Lesson }>("./learn/*.json", { eager: true })

function loadRoadmap(): Stage[] {
  const chapters = new Map<string, Stage>()
  const lessonsByChapter = new Map<string, Array<{ order: string; lesson: Lesson }>>()

  const entries = Object.entries(modules).sort(([a], [b]) => a.localeCompare(b))

  for (const [path, mod] of entries) {
    const fileName = path.split("/").pop()?.replace(/\.json$/, "") ?? ""
    const data = mod.default

    const lessonMatch = fileName.match(/^(\d{2})-(\d{2})-(.+)$/)
    if (lessonMatch) {
      const [, chapterNum, lessonOrder, fileSlug] = lessonMatch
      const raw = data as Lesson
      const lesson: Lesson = {
        ...raw,
        slug: raw.slug || fileSlug,
        story: Array.isArray(raw.story) ? raw.story : [],
      }

      const list = lessonsByChapter.get(chapterNum) ?? []
      list.push({ order: lessonOrder, lesson })
      lessonsByChapter.set(chapterNum, list)
      continue
    }

    const chapterMatch = fileName.match(/^(\d{2})-(.+)$/)
    if (chapterMatch) {
      const [, chapterNum, fileId] = chapterMatch
      const raw = data as ChapterFile
      chapters.set(chapterNum, {
        id: raw.id || fileId,
        number: chapterNum,
        title: raw.title,
        description: raw.description,
        lessons: [],
      })
    }
  }

  const chapterNumbers = Array.from(new Set([...chapters.keys(), ...lessonsByChapter.keys()])).sort()

  return chapterNumbers.map((num) => {
    const stage = chapters.get(num) ?? {
      id: `bab-${num}`,
      number: num,
      title: `Bab ${Number(num)}`,
      description: "",
      lessons: [],
    }
    const lessons = (lessonsByChapter.get(num) ?? [])
      .sort((a, b) => a.order.localeCompare(b.order))
      .map((item) => item.lesson)

    return { ...stage, lessons }
  })
}

export const ROADMAP: Stage[] = loadRoadmap()

export const ALL_LESSONS: Array<{ stage: Stage; lesson: Lesson }> = ROADMAP.flatMap((stage) =>
  stage.lessons.map((lesson) => ({ stage, lesson })),
)

export function findLesson(slug: string): { stage: Stage; lesson: Lesson } | undefined {
  return ALL_LESSONS.find((entry) => entry.lesson.slug === slug)
}

export function interpolateCafe(text: string, cafeName?: string | null): string {
  const name = cafeName?.trim() || "Kafemu"
  return text.replaceAll("{cafe}", name)
}
