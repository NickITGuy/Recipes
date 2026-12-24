# CraftBook

A searchable recipe reference for Minecraft Java Edition 26.4. Built with TanStack Start, React, TypeScript and Tailwind CSS.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) and start typing. Press `/` to refocus search. Use the arrow keys and Enter to open a recipe, or select a result with a mouse or touch. Hover over a slot or focus it to see the item name.

- Click or tap a craftable ingredient in the grid or list to open its recipe. Use the dropdown beside an ingredient to see substitutes.
- Adjust the number of crafts to scale totals. The grid always shows one craft.
- Saved items stay in the current browser. Recipe links include the item and recipe variant. Quantities and material choices are temporary.

## Verification

```sh
npm run typecheck
npm run build
npm run preview
```

## Cloudflare Workers

The production Worker is `recipes` at [recipes.zapmaster14.com](https://recipes.zapmaster14.com/). The Vite plugin builds the TanStack Start server and static files together. The custom domain is configured in `cloudflare.config.ts`.

Cloudflare Workers Builds watches `main` in `NickITGuy/Recipes`. Each push runs `npm run typecheck && npm run build`. If both pass, `npm run deploy -- --prebuilt` publishes that build. The production trigger and its credentials are managed in Cloudflare.

For a manual deployment from an authenticated checkout, run `npm run deploy`. Use `npx cf auth login` first if the CLI is signed out. To check the build without publishing, run `npm run deploy -- --dry-run`.

## Data and assets

The catalog is generated from [misode/mcmeta](https://github.com/misode/mcmeta/tree/26.4-data-json/data/minecraft/recipe). Item names and icons come from [minecraft-textures](https://github.com/destruc7i0n/minecraft-textures). The npm prepare script copies icons to `public/items`. The app serves all icons, fonts and recipe data locally.

Run `npm run catalog` to rebuild the checked-in JSON from the pinned data archive. This step requires network access. The generator expands item tags into material choices and preserves empty slots in shaped recipes.

Includes standard crafting, furnace and campfire cooking, blasting, smoking, stonecutting and smithing upgrades. Brewing, armor trims and some special recipes that depend on item properties are outside the catalog. Fireworks show the basic recipe.

Unofficial project. Minecraft and its assets belong to Mojang and Microsoft. This site is not affiliated with or endorsed by Mojang or Microsoft.
