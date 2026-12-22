import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Autocomplete } from "../src/autocomplete"
import { Combobox } from "../src/combobox"
import { Command } from "../src/command"
import { contents } from "../src/primitive"
import { Select } from "../src/select"
import { mounted, tick } from "./helpers"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

type H = Html.H<never>

// The owner keeps the query at "x" and never takes what's typed, so the
// field goes back to showing "x" (#2438).
const fields: Array<[string, (h: H) => View.Content<never, any>]> = [
  [
    "Autocomplete",
    (h) =>
      Autocomplete(h, {
        props: { value: "x" },
        view: (field) =>
          contents(h).children(
            field.input(h.input).attr("aria-label", "Field"),
            field.present("content")
              ? field
                  .content(h.div)
                  .children(
                    field
                      .list(h.div)
                      .children(
                        field.item(h.div.key("a"), { value: "a" }).children("A")
                      )
                  )
              : null
          ),
      }),
  ],
  [
    "Combobox",
    (h) =>
      Combobox(h, {
        props: { query: "x" },
        view: (field) =>
          contents(h).children(
            field.input(h.input).attr("aria-label", "Field"),
            field.present("content")
              ? field
                  .content(h.div)
                  .children(
                    field
                      .list(h.div)
                      .children(
                        field.item(h.div.key("a"), { value: "a" }).children("A")
                      )
                  )
              : null
          ),
      }),
  ],
  [
    "Command",
    (h) =>
      Command(h, {
        props: { query: "x" },
        view: (field) =>
          field
            .root(h.div)
            .attr("aria-label", "Commands")
            .children(
              field.input(h.input).attr("aria-label", "Field"),
              field
                .list(h.div)
                .children(
                  field.item(h.div.key("a"), { value: "a" }).children("A")
                )
            ),
      }),
  ],
  [
    "Select",
    (h) =>
      Select(h, {
        props: { defaultOpen: true, query: "x" },
        view: (field) =>
          contents(h).children(
            field.trigger(h.button).children("Open"),
            field.present("content")
              ? field
                  .content(h.div)
                  .children(
                    field.input(h.input).attr("aria-label", "Field"),
                    field
                      .list(h.div)
                      .children(
                        field.item(h.div.key("a"), { value: "a" }).children("A")
                      )
                  )
              : null
          ),
      }),
  ],
]

const still = (view: (h: H) => View.Content<never, any>) =>
  Html.component({
    name: "App",
    model: Schema.Null,
    message: Schema.Never,
  }).make({ init: () => null, update: ($) => $.model, view })

test.each(fields)(
  "a controlled %s field shows the text its owner kept",
  (_name, field) =>
    mounted(still(field), (app) =>
      Effect.gen(function* () {
        const input = app.querySelector<HTMLInputElement>("[aria-label=Field]")!
        expect(input).not.toBeNull()
        for (const text of ["a", "b"]) {
          input.focus()
          input.value += text
          input.dispatchEvent(
            new InputEvent("input", {
              bubbles: true,
              data: text,
              inputType: "insertText",
            })
          )
          yield* tick
        }
        expect(input.value).toBe("x")
      })
    )
)
