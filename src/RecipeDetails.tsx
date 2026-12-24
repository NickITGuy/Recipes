import { Link } from "@tanstack/react-router"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Bookmark,
  Plus,
  Minus,
} from "lucide-react"
import { useState } from "react"
import { byItem, ingredientsFor, itemNames, stations, type Recipe } from "./catalog"
import { Item } from "./Item"

function hasIngredientRecipe(ingredient: string, output: string) {
  return ingredient !== output && byItem.has(ingredient)
}

type SlotProps = { id?: string; count?: number; linked?: boolean }

function Slot({ id, count = 1, linked = false }: SlotProps) {
  if (!id) return <div className="slot" />
  const contents = (
    <>
      <Item id={id} size={64} />
      {count > 1 && <span className="stack">{count}</span>}
      <span className="tooltip" aria-hidden>
        {itemNames[id]}
      </span>
    </>
  )
  return linked ? (
    <Link className="slot" aria-label={itemNames[id]} to="/" search={{ item: id }}>
      {contents}
    </Link>
  ) : (
    <button className="slot" aria-label={itemNames[id]} onClick={(e) => e.currentTarget.focus()}>
      {contents}
    </button>
  )
}

function Board({ recipe, slots }: { recipe: Recipe; slots: string[] }) {
  const crafting = stations[recipe.method] === "crafting_table"
  return (
    <div className="board" role="group" aria-label={itemNames[stations[recipe.method]] + " recipe"}>
      <div className={crafting ? "workbench" : "workbench compact"}>
        <div className={crafting ? "grid grid-cols-3" : "flex items-center justify-center"}>
          {Array.from({ length: crafting ? 9 : slots.length }, (_, i) => (
            <Slot key={i} id={slots[i]} linked={hasIngredientRecipe(slots[i], recipe.id)} />
          ))}
        </div>
        <svg viewBox="0 0 24 16" fill="currentColor" aria-hidden>
          <path d="M0 6h15V0h2v2h2v2h2v2h2v4h-2v2h-2v2h-2v2h-2v-6H0z" />
        </svg>
        <div className="output">
          <Slot id={recipe.id} count={recipe.count} />
        </div>
      </div>
    </div>
  )
}

type DetailsProps = {
  recipe: Recipe
  variant: number
  total: number
  saved: boolean
  onSave: () => void
}

export function RecipeDetails({ recipe, variant, total, saved, onSave }: DetailsProps) {
  const { id, method } = recipe
  const station = stations[method]
  const [quantity, setQuantity] = useState(1)
  const [choices, setChoices] = useState<Record<string, string>>({})
  const [copyText, setCopyText] = useState("")
  const slots = recipe.slots.map((group) => choices[group.join()] ?? group[0])
  const fuel = ["smelting", "smoking", "blasting"].includes(method)

  async function copyRecipe() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyText("Copied")
    } catch {
      setCopyText("Copy failed")
    }
    setTimeout(() => setCopyText(""), 1800)
  }

  return (
    <article>
      <div className="title-row flex items-center">
        <Item id={id} size={64} />
        <div className="grow">
          <h1>{itemNames[id]}</h1>
          <div className="method flex items-center gap-2">
            <Item id={station} size={20} />
            {itemNames[station]}
            <span>·</span>Makes {recipe.count * quantity}
          </div>
        </div>
        <div className="actions flex items-center gap-2">
          <button aria-label="Copy recipe link" title="Copy recipe link" onClick={copyRecipe}>
            {copyText === "Copied" ? <Check size={18} /> : <Copy size={18} />}
            <span aria-live="polite">{copyText || "Copy link"}</span>
          </button>
          <button
            className="save"
            aria-pressed={saved}
            aria-label={saved ? "Remove saved recipe" : "Save recipe"}
            onClick={onSave}
          >
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
            <span>{saved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>

      <div className="recipe-layout">
        <div>
          <Board recipe={recipe} slots={slots} />
          {total > 1 && (
            <nav
              aria-label="Recipe variants"
              className="variants flex justify-center items-center gap-3"
            >
              <Link
                to="/"
                search={{ item: id, recipe: variant === 1 ? total : variant - 1 }}
                resetScroll={false}
                aria-label="Previous recipe"
              >
                <ChevronLeft size={18} />
              </Link>
              Recipe {variant} of {total}
              <Link
                to="/"
                search={{ item: id, recipe: variant === total ? 1 : variant + 1 }}
                resetScroll={false}
                aria-label="Next recipe"
              >
                <ChevronRight size={18} />
              </Link>
            </nav>
          )}
        </div>
        <section className="ingredients">
          <div className="ingredient-header flex items-center justify-between">
            <h2>Ingredients</h2>
            <div className="stepper flex items-center" role="group" aria-label="Number of crafts">
              <button
                disabled={quantity === 1}
                onClick={() => setQuantity(quantity - 1)}
                aria-label="Decrease crafts"
              >
                <Minus size={16} />
              </button>
              <output>{quantity}</output>
              <button
                disabled={quantity === 99}
                onClick={() => setQuantity(quantity + 1)}
                aria-label="Increase crafts"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
          <ul>
            {Array.from(ingredientsFor(recipe), ([key, group]) => {
              const selected = choices[key] ?? group.choices[0]
              return (
                <li key={key} className="flex items-center">
                  <Item id={selected} size={40} />
                  {hasIngredientRecipe(selected, id) ? (
                    <Link to="/" search={{ item: selected }}>
                      {itemNames[selected]}
                    </Link>
                  ) : (
                    <span>{itemNames[selected]}</span>
                  )}
                  {group.choices.length > 1 && (
                    <label className="choice relative">
                      <ChevronDown size={17} />
                      <select
                        aria-label={"Alternatives for " + itemNames[selected]}
                        value={selected}
                        onChange={(e) => setChoices({ ...choices, [key]: e.target.value })}
                      >
                        {group.choices.map((option) => (
                          <option key={option} value={option}>
                            {itemNames[option]}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <span className="amount ml-auto">
                    <span>×</span> {group.amount * quantity}
                  </span>
                </li>
              )
            })}
          </ul>
          {method === "crafting_shapeless" && <p>Place ingredients in any order.</p>}
          {fuel && <p>Requires fuel.</p>}
        </section>
      </div>
    </article>
  )
}
