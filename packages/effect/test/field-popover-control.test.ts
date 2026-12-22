// @vitest-environment happy-dom
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, it } from "vitest"
import { Field } from "../src/field"
import { Input } from "../src/input"
import { Popover } from "../src/popover"
import { mounted } from "./helpers"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

// A field around a popover doesn't reach into it: a control inside is the
// popover's own, like a search box beside the field's input (#2437).
const App = Html.component({ name: "App", model: Schema.Null }).make({
  init: () => null,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Message"),
          Input(h, {
            key: "message",
            view: (input) => input.root(field.control(h.input)),
          }),
          Popover(h, {
            props: { defaultOpen: true },
            view: (popover) =>
              h.div.children(
                popover.trigger(h.button).children("Add emoji"),
                popover.present("content")
                  ? popover.content(h.div).children(
                      Input(h, {
                        key: "search",
                        view: (input) =>
                          input
                            .root(h.input)
                            .attr("aria-label", "Search emoji"),
                      })
                    )
                  : null
              ),
          })
        ),
    }),
})

it("a control inside a popover in a field keeps its own id and name", () =>
  mounted(App, (app) =>
    Effect.sync(() => {
      const [message, search] = app.querySelectorAll("input")
      const label = app.querySelector('[data-slot="field-label"]')!
      expect(search).toBeDefined()
      expect(search!.id).not.toBe(message!.id)
      expect(label.getAttribute("for")).toBe(message!.id)
      expect(search!.hasAttribute("aria-labelledby")).toBe(false)
    })
  ))
