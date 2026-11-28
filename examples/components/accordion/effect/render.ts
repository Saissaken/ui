import { Html } from "@effect/ui/html"
import { Accordion } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const steps = [
  {
    value: "install",
    label: "Install the package",
    content: "Add it with your package manager. It has no dependencies.",
  },
  {
    value: "import",
    label: "Import the parts",
    content: "Import the accordion parts you need from the package.",
  },
  {
    value: "style",
    label: "Style it",
    content: "Every part renders its state as data attributes you can style.",
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Accordion(h, {
      props: { multiple: true, defaultValue: ["install"] },
      view: (accordion) =>
        accordion.root(h.div).children(
          ...steps.map((step) => {
            const value = { value: step.value }
            const trigger = accordion.stateOf("trigger", value)
            return accordion.item(h.div.key(step.value), value).children(
              accordion.header(h.h4, value).children(
                accordion.trigger(h.button, value).children(
                  trigger.index >= 0
                    ? h.span
                        .attrs({
                          "data-slot": "hint",
                          "aria-hidden": "true",
                        })
                        .children(String(trigger.index + 1).padStart(2, "0"))
                    : null,
                  h.span(step.label),
                  h.span
                    .attrs({ "data-slot": "hint", "aria-hidden": "true" })
                    .children(trigger.open ? "Hide" : "Show")
                )
              ),
              accordion.present("panel", value)
                ? accordion.panel(h.div, value).children(step.content)
                : null
            )
          })
        ),
    }),
})

export { Example }
