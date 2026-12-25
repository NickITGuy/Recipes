import { createFileRoute, Link } from "@tanstack/react-router"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useState } from "react"
import { byItem, itemNames, popular } from "../catalog"
import { Header, RecipeSearch } from "../Navigation"
import { RecipeDetails } from "../RecipeDetails"
import { Item } from "../Item"

type RecipeSearchParams = { q?: string; item?: string; recipe?: number }

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): RecipeSearchParams => ({
    q: typeof search.q === "string" ? search.q : undefined,
    item: typeof search.item === "string" ? search.item : undefined,
    recipe:
      typeof search.recipe === "number" && Number.isInteger(search.recipe)
        ? search.recipe
        : undefined,
  }),
  head: async ({ match }) => {
    const { item } = match.search
    if (!item) return {}
    const { byItem, itemNames } = await import("../catalog")
    if (!byItem.has(item)) return {}
    return { meta: [{ title: `CraftBook | ${itemNames[item]}` }] }
  },
  component: Home,
})

const savedKey = "craftbook.saved"

function Home() {
  const search = Route.useSearch()
  const variants = byItem.get(search.item ?? "") ?? []
  const variant = Math.max(1, Math.min(variants.length, search.recipe ?? 1))
  const recipe = variants[variant - 1]
  const [saved, setSaved] = useState<string[]>([])
  useEffect(() => {
    try {
      const items: unknown = JSON.parse(localStorage.getItem(savedKey) ?? "[]")
      if (Array.isArray(items))
        setSaved(items.filter((id): id is string => typeof id === "string" && byItem.has(id)))
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [])
  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((item) => item !== id) : [id, ...saved]
    setSaved(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {
      /* Keep saves for this session. */
    }
  }
  return (
    <>
      <Header saved={saved} />
      <main className={recipe ? "wrap" : "wrap landing"}>
        <RecipeSearch key={search.q} initialQuery={search.q ?? ""} autoFocus={!recipe} />
        {recipe && (
          <RecipeDetails
            key={recipe.id + ":" + variant}
            recipe={recipe}
            total={variants.length}
            variant={variant}
            saved={saved.includes(recipe.id)}
            onSave={() => toggleSaved(recipe.id)}
          />
        )}
        <Popular />
      </main>
      <div className="landscape" aria-hidden />
    </>
  )
}

function Popular() {
  const [start, setStart] = useState(0)
  const move = (delta: number) => setStart((start + delta + popular.length) % popular.length)
  return (
    <section className="popular">
      <div className="flex items-center justify-between">
        <h2>Popular recipes</h2>
        <div className="flex gap-2">
          <button aria-label="Previous popular recipes" onClick={() => move(-4)}>
            <ChevronLeft size={20} />
          </button>
          <button aria-label="More popular recipes" onClick={() => move(4)}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="popular-list">
        {Array.from({ length: 8 }, (_, i) => {
          const id = popular[(start + i) % popular.length]
          return (
            <Link key={id} to="/" search={{ item: id }}>
              <Item id={id} size={52} />
              {itemNames[id]}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
