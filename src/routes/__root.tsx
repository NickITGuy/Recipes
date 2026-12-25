import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router"
import type { ReactNode } from "react"
import styles from "../styles.css?url"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "CraftBook | Minecraft Recipes" },
      {
        name: "description",
        content:
          "Find Minecraft Java Edition recipes, check crafting layouts and calculate ingredient quantities.",
      },
    ],
    links: [
      { rel: "icon", href: "/items/grass_block.png" },
      {
        rel: "search",
        type: "application/opensearchdescription+xml",
        title: "CraftBook",
        href: "/opensearch.xml",
      },
      { rel: "stylesheet", href: styles },
    ],
  }),
  shellComponent: Root,
})

function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
