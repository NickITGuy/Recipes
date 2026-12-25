import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/opensearch.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const { origin } = new URL(request.url)
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<OpenSearchDescription xmlns="http://a9.com/-/spec/opensearch/1.1/">
  <ShortName>CraftBook</ShortName>
  <Description>Search Minecraft Java Edition recipes in CraftBook.</Description>
  <InputEncoding>UTF-8</InputEncoding>
  <Image width="32" height="32" type="image/png">${origin}/items/grass_block.png</Image>
  <Url type="text/html" template="${origin}/?q={searchTerms}"/>
</OpenSearchDescription>`
        return new Response(xml, {
          headers: { "Content-Type": "application/opensearchdescription+xml; charset=utf-8" },
        })
      },
    },
  },
})
