import type { View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Autocomplete } from "../src/autocomplete"
import { Combobox } from "../src/combobox"
import { Field } from "../src/field"
import { NumberInput } from "../src/number-input"
import { contents } from "../src/primitive"
import { Popover } from "../src/popover"
import { formInputs, Select } from "../src/select"
import { mounted, tick } from "./helpers"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

type H = Html.H<{ readonly _tag: "Toggle" }>

// The controls in a disabled field, like a select, as in the other adapters
// (web since #2506): every element is disabled, and the form submits and
// requires nothing from them.
const lists: Array<[string, (h: H) => View.Content<any, any>]> = [
  [
    "number input",
    (h) =>
      NumberInput(h, {
        props: { name: "count", defaultValue: 2, required: true },
        view: (input) =>
          input
            .root(h.div)
            .children(
              input
                .group(h.div)
                .children(
                  input.decrement(h.button).attr("aria-label", "Less"),
                  input.control(h.input),
                  input.increment(h.button).attr("aria-label", "More")
                ),
              input.hiddenInput(h.input)
            ),
      }),
  ],
  [
    "select",
    (h) =>
      Select(h, {
        props: { name: "fruit", defaultValue: "apple", required: true },
        view: (select) =>
          contents(h).children(
            select.trigger(h.button).children(select.value(h.span)),
            ...formInputs(h, select)
          ),
      }),
  ],
  [
    "combobox",
    (h) =>
      Combobox(h, {
        props: { name: "fruit", defaultValue: "apple", required: true },
        view: (combobox) =>
          contents(h).children(
            combobox.input(h.input),
            combobox.trigger(h.button).attr("aria-label", "Show"),
            ...formInputs(h, combobox)
          ),
      }),
  ],
  [
    "autocomplete",
    (h) =>
      Autocomplete(h, {
        props: { name: "fruit", defaultValue: "Apple", required: true },
        view: (autocomplete) =>
          contents(h).children(
            autocomplete.input(h.input),
            autocomplete.trigger(h.button).attr("aria-label", "Show")
          ),
      }),
  ],
]

const page = (list: (h: H) => View.Content<any, any>) =>
  Html.component({
    name: "Page",
    model: Schema.Boolean,
    message: Schema.TaggedUnion({ Toggle: {} }),
  }).make({
    init: () => true,
    update: ($) => !$.model,
    view: (h, disabled) =>
      h.div.children(
        h.button
          .class("toggle")
          .on("click", () => ({ _tag: "Toggle" as const })),
        h.form.children(
          Field(h, {
            props: { disabled },
            view: (field) =>
              field
                .root(h.div)
                .children(field.label(h.label).children("Fruit"), list(h)),
          })
        )
      ),
  })

test.each(lists)(
  "a disabled field disables the %s inside it, which then submits and requires nothing",
  (_name, list) =>
    mounted(page(list), (app) =>
      Effect.gen(function* () {
        const form = app.querySelector("form")!
        const controls = () =>
          [
            ...form.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
              "input:not([type=hidden]), button"
            ),
          ].map((control) => control.disabled)
        expect(controls().length).toBeGreaterThan(0)
        expect(controls().every(Boolean)).toBe(true)
        // happy-dom's FormData keeps disabled controls, so the test reads
        // what a browser submits and validates from the controls themselves.
        const submitted = [
          ...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
            "[name]"
          ),
        ].filter((control) => !control.disabled)
        expect(submitted.map((control) => control.name)).toEqual([])
        app.querySelector<HTMLButtonElement>(".toggle")!.click()
        yield* tick
        expect(controls().some(Boolean)).toBe(false)
      })
    )
)

// A field around a popover doesn't reach into it (#2437): a select there is
// the popover's own, and stays enabled.
test("a disabled field leaves a select inside a popover in it enabled", () =>
  mounted(
    page((h) =>
      Popover(h, {
        props: { defaultOpen: true },
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("More"),
            popover.present("content")
              ? popover.content(h.div).children(
                  Select(h, {
                    props: { name: "size" },
                    view: (select) =>
                      contents(h).children(
                        select
                          .trigger(h.button)
                          .attr("aria-label", "Size")
                          .children(select.value(h.span)),
                        ...formInputs(h, select)
                      ),
                  })
                )
              : null
          ),
      })
    ),
    (app) =>
      Effect.sync(() => {
        const size = app.querySelector<HTMLButtonElement>(
          '[aria-label="Size"]'
        )!
        expect(size.disabled).toBe(false)
      })
  ))
