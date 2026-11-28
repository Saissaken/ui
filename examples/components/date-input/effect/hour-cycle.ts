import { Html } from "@effect/ui/html"
import { TimeInput } from "@ui-sdk/effect/time-input"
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
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        key: "12-hour clock",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("12-hour clock"),
            TimeInput(h, {
              props: { hourCycle: 12, defaultValue: "18:45" },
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
      Field(h, {
        key: "24-hour clock",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("24-hour clock"),
            TimeInput(h, {
              props: { hourCycle: 24, defaultValue: "18:45" },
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
      Field(h, {
        key: "With seconds",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("With seconds"),
            TimeInput(h, {
              props: {
                granularity: "second",
                hourCycle: 24,
                defaultValue: "18:45:30",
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
            })
          ),
      })
    ),
})

export { Example }
