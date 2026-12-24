import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Autocomplete } from "../src/autocomplete"
import { contents } from "../src/primitive"
import { mounted } from "./helpers"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
Element.prototype.getAnimations ??= () => []

const fruit = (value: string, filter?: false) =>
  Html.component({
    name: "Fruit",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Autocomplete(h, {
        props: { open: true, value, ...(filter === false && { filter }) },
        view: (autocomplete) => {
          const item = (name: string) =>
            autocomplete.item(h.div.key(name), { value: name }).children(name)
          return contents(h).children(
            autocomplete.input(h.input).attr("aria-label", "Fruit"),
            autocomplete.present("content")
              ? autocomplete
                  .content(h.div)
                  .children(
                    autocomplete
                      .list(h.div)
                      .children(
                        autocomplete
                          .group(h.div.key("one"))
                          .children(item("Apple"), item("Pear")),
                        autocomplete.separator(h.div),
                        autocomplete
                          .group(h.div.key("two"))
                          .children(item("Blueberry"), item("Strawberry"))
                      )
                  )
              : null
          )
        },
      }),
  })

const separatorHidden = (value: string, filter?: false) =>
  mounted(fruit(value, filter) as never, (app) =>
    Effect.sync(
      () =>
        app.ownerDocument.querySelector<HTMLElement>(
          '[data-slot="autocomplete-separator"]'
        )!.hidden
    )
  )

// #2454: a separator between groups stays while every group still shows.
test("a separator stays while filtering leaves every group shown, and hides once a group goes", async () => {
  expect(await separatorHidden("e")).toBe(false)
  expect(await separatorHidden("x", false)).toBe(false)
  expect(await separatorHidden("Blue")).toBe(true)
})
