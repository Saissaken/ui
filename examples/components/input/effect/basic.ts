import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input, InputGroup } from "@ui-sdk/effect/input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.String, reason: Schema.String },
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
      ChangedValue: ({ value, reason }) =>
        $.emit(log(`${value ? `“${value}”` : "Empty"} (${reason})`)),
    }),
  view: (h) =>
    Field(h, {
      props: { name: "website" },
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Website"),
          InputGroup(h, {
            view: (group) =>
              group.group(h.div).children(
                h.span.children("https://"),
                Input(h, {
                  props: { defaultValue: "hollisgrant.com" },
                  onEmit: {
                    ValueChange: ({ args: [value, details] }) =>
                      Message.ChangedValue({ value, reason: details.reason }),
                  },
                  view: (input) =>
                    input
                      .root(field.control(h.input))
                      .attr("placeholder", "example.com"),
                }),
                group.present("clear")
                  ? group
                      .clear(h.button)
                      .attr("aria-label", "Clear website")
                      .children(
                        h.svg
                          .attrs({
                            viewBox: "0 0 24 24",
                            fill: "none",
                            stroke: "currentColor",
                            "stroke-width": "2",
                            "stroke-linecap": "round",
                            "stroke-linejoin": "round",
                            "aria-hidden": "true",
                          })
                          .children(
                            h.path.attr("d", "M18 6 6 18"),
                            h.path.attr("d", "m6 6 12 12")
                          )
                      )
                  : null
              ),
          }),
          field.description(h.p).children("Shown on your public profile.")
        ),
    }),
})

export { Example }
