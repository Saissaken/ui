import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const channels = [
  { value: "email", label: "Email only" },
  { value: "sms", label: "SMS only" },
  { value: "both", label: "Email and SMS" },
]

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const updates = entries.find(([name]) => name === "updates")?.[1]
        return $.emit(log(`Saved updates=${String(updates ?? null)}`))
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Order updates"),
              field
                .description(h.p)
                .children("Choose how we tell you about your orders."),
              RadioGroup(h, {
                props: { name: "updates", required: true },
                view: (group) =>
                  group.group(h.div).children(
                    ...channels.map((channel) => {
                      const value = channel.value
                      return h.label
                        .key(value)
                        .attr("data-slot", "label")
                        .children(
                          group
                            .root(h.button, { value })
                            .children(
                              group.present("indicator", { value })
                                ? group.indicator(h.span, { value })
                                : null
                            ),
                          group.input(h.input, { value }),
                          channel.label
                        )
                    })
                  ),
              }),
              field.present("error")
                ? field
                    .error(h.div)
                    .children("Choose how to get order updates.")
                : null
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Save")
          )
      ),
})

export { Example }
