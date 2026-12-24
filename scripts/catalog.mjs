import { writeFileSync } from "node:fs"
import { unzipSync, strFromU8 } from "fflate"
import manifest from "minecraft-textures/manifest/26.4.json" with { type: "json" }

const version = "26.4"
const tag = version + "-data-json"
const response = await fetch("https://codeload.github.com/misode/mcmeta/zip/refs/tags/" + tag)
if (!response.ok) throw Error("Could not load recipe data: " + response.status)
const root = "mcmeta-" + tag + "/data/minecraft/"
const files = unzipSync(new Uint8Array(await response.arrayBuffer()), {
  filter: ({ name }) => name.startsWith(root + "tags/item/") || name.startsWith(root + "recipe/"),
})

const strip = (id) => id.replace("minecraft:", "")
const items = Object.fromEntries(manifest.items.map(({ id, readable }) => [strip(id), readable]))
const read = (path) => JSON.parse(strFromU8(files[root + path]))
function alternatives(input) {
  if (Array.isArray(input)) return input.flatMap(alternatives)
  const id = strip(input)
  if (id.startsWith("#")) return alternatives(read("tags/item/" + id.slice(1) + ".json").values)
  if (!items[id]) throw Error("Missing texture: " + id)
  return [id]
}

// The index of each slot is its position on the crafting table. Empty slots have no choices.
function recipeFor(r) {
  const method = strip(r.type)
  switch (method) {
    case "crafting_shaped": {
      const slots = Array(9).fill([])
      r.pattern.forEach((row, y) =>
        [...row].forEach((symbol, x) => {
          if (symbol !== " ") slots[y * 3 + x] = alternatives(r.key[symbol])
        }),
      )
      return { method, slots }
    }
    case "crafting_decorated_pot":
      return {
        method: "crafting_shaped",
        slots: [
          [],
          alternatives(r.back),
          [],
          alternatives(r.left),
          [],
          alternatives(r.right),
          [],
          alternatives(r.front),
          [],
        ],
      }
    case "crafting_shapeless":
      return { method, slots: r.ingredients.map(alternatives) }
    case "crafting_transmute":
      return {
        method: "crafting_shapeless",
        slots: [
          alternatives(r.input).filter((id) => id !== strip(r.result.id)),
          alternatives(r.material),
        ],
      }
    case "crafting_special_firework_rocket":
      return { method: "crafting_shapeless", slots: [alternatives(r.shell), alternatives(r.fuel)] }
    case "crafting_special_firework_star":
      return { method: "crafting_shapeless", slots: [alternatives(r.fuel), alternatives(r.dye)] }
    case "crafting_imbue":
      return {
        method: "crafting_shaped",
        slots: Array.from({ length: 9 }, (_, i) => alternatives(i === 4 ? r.source : r.material)),
      }
    case "smithing_transform":
      return { method, slots: [r.template, r.base, r.addition].map(alternatives) }
    case "stonecutting":
    case "smelting":
    case "blasting":
    case "smoking":
    case "campfire_cooking":
      return { method, slots: [alternatives(r.ingredient)] }
  }
}

const recipes = []
for (const path of Object.keys(files).sort()) {
  const relative = path.slice(root.length)
  if (!/^recipe\/[^/]+\.json$/.test(relative)) continue
  const raw = read(relative)
  if (!raw.result?.id) continue
  const recipe = recipeFor(raw)
  if (!recipe) continue
  const id = strip(raw.result.id)
  if (!items[id] || recipe.slots.every((slot) => !slot.length))
    throw Error("Invalid recipe: " + path)
  recipes.push({ id, count: raw.result.count ?? 1, ...recipe })
}
writeFileSync(
  "src/data/recipes.json",
  "[\n" + recipes.map((r) => JSON.stringify(r)).join(",\n") + "\n]\n",
)
writeFileSync("src/data/items.json", JSON.stringify(items, null, 2) + "\n")
console.log(recipes.length, "recipes for", new Set(recipes.map((r) => r.id)).size, "items")
