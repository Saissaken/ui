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
          field.label(h.label).children("Delivery date"),
          DateInput(h, {
            props: {
              defaultValue: "2026-11-02",
              unavailable: { weekday: [0, 6] },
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
          field.description(h.p).children("We deliver Monday to Friday."),
          field.present("error")
            ? field.error(h.div).children(field.stateOf("error").message)
            : null
        ),
    }),
})

export { Example }
