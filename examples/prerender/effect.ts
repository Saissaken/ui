import type { Component } from "@effect/ui"
import { HtmlServer } from "@effect/ui/html"
import { Effect } from "effect"

const examples = import.meta.glob<{ Example: Component.Any }>([
  "../*/effect/*.ts",
  "../components/*/effect/*.ts",
  "!../shared/**",
])

// No data to wait for: the budget is for fetches and provided Layers.
async function render(module: { Example: Component.Any }) {
  const { html } = await Effect.runPromise(
    HtmlServer.renderToHtml(module.Example as never, {}, { budget: 0 })
  )
  return html
}

export { examples, render }
