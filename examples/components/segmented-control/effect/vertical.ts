import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { SegmentedControl } from "@ui-sdk/effect/segmented-control"
import { Schema } from "effect"

const alignments = [
  { value: "top", label: "Top" },
  { value: "middle", label: "Middle" },
  { value: "bottom", label: "Bottom" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Vertical alignment"),
          SegmentedControl(h, {
            props: { orientation: "vertical", defaultValue: "middle" },
            view: (control) =>
              control.root(h.div).children(
                control.present("indicator") ? control.indicator(h.span) : null,
                ...alignments.flatMap((view) => {
                  const item = { value: view.value }
                  return [
                    control
                      .item(h.button.key(view.value), item)
                      .children(view.label),
                    control.input(h.input.key(`${view.value}-input`), item),
                  ]
                })
              ),
          })
        ),
    }),
})

export { Example }
