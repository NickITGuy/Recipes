import { Link, useNavigate } from "@tanstack/react-router"
import { Bookmark, Search, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { findItems, itemNames } from "./catalog"
import { Item } from "./Item"

export function Header({ saved }: { saved: string[] }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function dismiss(e: Event) {
      if (e.target instanceof Node && !menu.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener("pointerdown", dismiss)
    document.addEventListener("focusin", dismiss)
    return () => {
      document.removeEventListener("pointerdown", dismiss)
      document.removeEventListener("focusin", dismiss)
    }
  }, [open])
  return (
    <header>
      <div className="wrap flex items-center justify-between">
        <Link to="/" search={{}} className="brand flex items-center">
          <Item id="grass_block" size={42} />
          <span>
            Craft<span className="accent">Book</span>
          </span>
        </Link>
        <div className="flex items-center gap-6">
          <span className="version">Java Edition 26.4</span>
          <div
            className="relative"
            ref={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false)
            }}
          >
            <button
              className="saved-button flex items-center gap-2"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Bookmark size={18} />
              Saved{saved.length > 0 && <span className="accent">{saved.length}</span>}
            </button>
            {open && (
              <div className="popup saved">
                {!saved.length && <p>Save a recipe to find it here.</p>}
                {saved.map((id) => (
                  <Link key={id} to="/" search={{ item: id }} onClick={() => setOpen(false)}>
                    <Item id={id} />
                    {itemNames[id]}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export function RecipeSearch({
  autoFocus,
  initialQuery,
}: {
  autoFocus: boolean
  initialQuery: string
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState(initialQuery)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const open = query.trim().length > 0
  const results = open ? findItems(query) : []

  useEffect(() => {
    if (autoFocus) input.current?.focus({ preventScroll: true })
  }, [autoFocus])

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && event.target !== input.current) {
        event.preventDefault()
        input.current?.focus()
      }
    }
    document.addEventListener("keydown", shortcut)
    return () => document.removeEventListener("keydown", shortcut)
  }, [])
  useEffect(() => {
    if (open) document.getElementById("result-" + active)?.scrollIntoView({ block: "nearest" })
  }, [active, open, query])
  function close() {
    setQuery("")
    setActive(0)
    input.current?.blur()
  }
  function select(item: string) {
    close()
    void navigate({ to: "/", search: { item } })
  }
  return (
    <div
      className="search relative flex items-center"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close()
      }}
    >
      <Search size={23} aria-hidden />
      <input
        ref={input}
        role="combobox"
        aria-label="Search Minecraft recipes"
        aria-autocomplete="list"
        aria-controls={open ? "results" : undefined}
        aria-expanded={open}
        aria-activedescendant={results.length ? "result-" + active : undefined}
        placeholder="Search Minecraft recipes..."
        value={query}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close()
          if (e.key === "Enter" && results.length) {
            e.preventDefault()
            select(results[active])
          }
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && results.length) {
            e.preventDefault()
            setActive((active + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length)
          }
        }}
      />
      {open ? (
        <button
          aria-label="Clear search"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery("")
            setActive(0)
            input.current?.focus()
          }}
        >
          <X size={20} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
      {open && (
        <div className="popup results" id="results" role="listbox" aria-label="Recipes">
          {!results.length && <p>No recipes found. Try another item.</p>}
          {results.map((id, i) => (
            <button
              key={id}
              id={"result-" + i}
              tabIndex={-1}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(id)}
            >
              <Item id={id} lazy />
              {itemNames[id]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
