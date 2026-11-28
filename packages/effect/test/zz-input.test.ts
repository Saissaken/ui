// @vitest-environment happy-dom
import { Html } from "@effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, it } from "vitest"
import { Field } from "../src/field"
import { Input, InputGroup } from "../src/input"
import { mounted, renderToString } from "./helpers"

const App = Html.component({ name: "App", model: Schema.Null }).make({
  init: () => null,
  view: (h) =>
    Field(h, {
      props: { name: "website" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Website"),
          InputGroup(h, {
            view: (group) =>
              group.group(h.div).children(
                Input(h, {
                  props: { defaultValue: "hollisgrant.com" },
                  view: (input) => input.root(field.control(h.input)),
                })
              ),
          })
        ),
    }),
})

it("default value in a field", () =>
  mounted(App, (app) =>
    Effect.sync(() => {
      const input = app.querySelector("input")!
      console.log("DOM", input.outerHTML, JSON.stringify(input.value))
      expect(input.value).toBe("hollisgrant.com")
    })
  ))
it("ssr", async () => {
  console.log("SSR", (await renderToString(App)).match(/<input[^>]*>/)?.[0])
})
