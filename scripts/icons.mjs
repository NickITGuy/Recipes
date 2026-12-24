import { copyFileSync, mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import manifest from "minecraft-textures/manifest/26.4.json" with { type: "json" }

mkdirSync("public/items", { recursive: true })
for (const { id, texture } of manifest.items) {
  const source = fileURLToPath(import.meta.resolve("minecraft-textures/assets/" + texture))
  copyFileSync(source, "public/items/" + id.split(":")[1] + ".png")
}
