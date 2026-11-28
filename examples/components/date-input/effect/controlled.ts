import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DateInput } from "@ui-sdk/effect/date-input"
import { Field } from "@ui-sdk/effect/field"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Cleared: {},
  Changed: { value: Schema.NullOr(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => "2026-11-02",
  update: ($, message) =>
    Message.match(message, {
      Cleared: () => $.set(null),
      Changed: ({ value }) =>
        $.set(value).emit(log(`Due date ${value ?? "empty"}`)),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.Cleared())
          .children("Clear")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Due date"),
            DateInput(h, {
              props: { value },
              onEmit: {
                ValueChange: ({ args: [next] }) =>
                  Message.Changed({ value: next }),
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
