import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Popover } from "../src/popover"
import { contents } from "../src/primitive"
import { Tooltip } from "../src/tooltip"
import { mounted, renderToString } from "./helpers"

// A trigger keeps a submit or reset type its author gives it, so it still
// submits or resets its form; without one it stays a plain button.
const page = (type?: string) =>
  Html.component({
    name: "Page",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.form.children(
        Tooltip(h, {
          view: (tooltip) => {
            const trigger = tooltip.trigger(h.button)
            return contents(h).children(
              (type ? trigger.attr("type", type) : trigger).children("Save"),
              tooltip.present("content")
                ? tooltip.content(h.div).children("Save the draft")
                : null
            )
          },
        }),
        Popover(h, {
          view: (popover) => {
            const trigger = popover.trigger(h.button)
            return (type ? trigger.attr("type", type) : trigger).children(
              "More"
            )
          },
        })
      ),
  })

const types = (app: HTMLElement | string) =>
  typeof app === "string"
    ? [...app.matchAll(/<button[^>]*\stype="([^"]*)"/g)].map(([, t]) => t)
    : [...app.querySelectorAll("button")].map((b) => b.getAttribute("type"))

test("a tooltip or popover trigger keeps the submit type it's given", () =>
  mounted(page("submit") as never, (app) =>
    Effect.sync(() => expect(types(app)).toEqual(["submit", "submit"]))
  ))

test("a trigger keeps a reset type it's given", () =>
  mounted(page("reset") as never, (app) =>
    Effect.sync(() => expect(types(app)).toEqual(["reset", "reset"]))
  ))

test("a trigger with no type is a plain button", () =>
  mounted(page() as never, (app) =>
    Effect.sync(() => expect(types(app)).toEqual(["button", "button"]))
  ))

test("on the server, a trigger keeps the submit type it's given", async () => {
  expect(types(await renderToString(page("submit") as never))).toEqual([
    "submit",
    "submit",
  ])
})
