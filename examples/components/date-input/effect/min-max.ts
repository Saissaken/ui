import { Html } from "@effect/ui/html"
import { DateInput } from "@ui-sdk/effect/date-input"
import { Field } from "@ui-sdk/effect/field"
import { Schema } from "effect"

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
          field.label(h.label).children("Check-in"),
          DateInput(h, {
            props: {
              min: "2026-01-01",
              max: "2026-12-31",
              defaultValue: "2026-06-15",
            },
            view: (input) =>
              input.root(h.div).children(
                ...input.stateOf("root").segments.map((segment) =>
                  segment.editable
                    ? input.segment(h.input.key(segment.key), {
                        segment,
                        id: segment.key,
                      })
                    : input
                        .segment(h.span.key(segment.key), {
                          segment,
                          id: segment.key,
                        })
                        .children(segment.text)
                ),
                input.hiddenInput(h.input)
              ),
          }),
          field.description(h.p).children("Any day in 2026."),
          field.present("error")
            ? field.error(h.div).children(field.stateOf("error").message)
            : null
        ),
    }),
})

export { Example }
