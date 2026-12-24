import names from "./data/items.json"
import recipes from "./data/recipes.json"

export const itemNames: Readonly<Record<string, string>> = names
export const stations: Readonly<Record<string, string>> = {
  crafting_shaped: "crafting_table",
  crafting_shapeless: "crafting_table",
  stonecutting: "stonecutter",
  smelting: "furnace",
  blasting: "blast_furnace",
  smoking: "smoker",
  campfire_cooking: "campfire",
  smithing_transform: "smithing_table",
}
export type Recipe = (typeof recipes)[number]
const order = Object.keys(stations)
export const byItem = Map.groupBy(recipes, (r) => r.id)
for (const variants of byItem.values()) {
  variants.sort((a, b) => order.indexOf(a.method) - order.indexOf(b.method))
}

export const popular = [
  "crafting_table",
  "diamond_pickaxe",
  "furnace",
  "chest",
  "red_bed",
  "torch",
  "enchanting_table",
  "golden_apple",
  "anvil",
  "shield",
  "bookshelf",
  "lantern",
  "iron_sword",
  "piston",
  "hopper",
  "bow",
  "blast_furnace",
  "ender_chest",
  "diamond_sword",
  "tnt",
  "ladder",
  "cake",
  "beacon",
  "compass",
  "smoker",
  "brewing_stand",
  "crossbow",
  "barrel",
  "campfire",
  "rail",
  "paper",
  "bucket",
]
const normalize = (text: string) => text.toLowerCase().replace(/[_\s'-]+/g, "")
const index = Array.from(byItem.keys(), (id) => ({
  id,
  name: normalize(itemNames[id]),
  alias: normalize(id),
}))

export function findItems(text: string) {
  const query = normalize(text)
  if (!query) return []
  function rank({ name, alias }: (typeof index)[number]) {
    if (name === query || alias === query) return 0
    if (name.startsWith(query)) return 1
    if (name.includes(query)) return 2
    if (alias.includes(query)) return 3
    return Infinity
  }
  return index
    .map((hit) => ({ ...hit, rank: rank(hit) }))
    .filter((hit) => Number.isFinite(hit.rank))
    .sort(
      (a, b) =>
        a.rank - b.rank || a.name.length - b.name.length || a.name.localeCompare(b.name, "en"),
    )
    .map((hit) => hit.id)
}

export function ingredientsFor(recipe: Recipe) {
  const groups = new Map<string, { choices: string[]; amount: number }>()
  for (const choices of recipe.slots) {
    if (!choices.length) continue
    const key = choices.join()
    const ingredient = groups.get(key)
    if (ingredient) ingredient.amount++
    else groups.set(key, { choices, amount: 1 })
  }
  return groups
}
