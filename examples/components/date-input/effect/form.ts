import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateInput } from "@ui-sdk/effect/date-input"
import { Field } from "@ui-sdk/effect/field"
import { TimeInput } from "@ui-sdk/effect/time-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Submitted: {
    entries: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join(", ")}`
          )
        ),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          key: "date",
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Date"),
              DateInput(h, {
                props: {
                  name: "date",
                  defaultValue: "2026-11-02",
                  required: true,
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
              field.present("error")
                ? field.error(h.div).children(field.stateOf("error").message)
                : null
            ),
        }),
        Field(h, {
          key: "time",
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Time"),
              TimeInput(h, {
                props: { name: "time", defaultValue: "09:30", required: true },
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
              field.present("error")
                ? field.error(h.div).children(field.stateOf("error").message)
                : null
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button.attr("type", "reset").children("Reset"),
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Book")
          )
      ),
})

export { Example }
