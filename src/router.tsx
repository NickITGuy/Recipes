import { createRouter, defaultParseSearch, stringifySearchWith } from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // OpenSearch sends plain text, including terms that look like JSON.
    parseSearch(search) {
      const params = defaultParseSearch(search)
      if ("q" in params) params.q = new URLSearchParams(search).get("q")
      return params
    },
    stringifySearch: stringifySearchWith(JSON.stringify),
  })
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
