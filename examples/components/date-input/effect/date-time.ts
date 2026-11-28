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
          field.label(h.label).children("Departure"),
          DateInput(h, {
            props: { granularity: "minute", defaultValue: "2026-11-02T14:30" },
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
          })
        ),
    }),
})

export { Example }
