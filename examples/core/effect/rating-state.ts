import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createParts } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { rating } from "../rating-stages/state"

const Rating = createParts(rating, {})

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => 0,
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.set(value),
    }),
  view: (h, value) =>
    Rating(h, {
      onEmit: {
        ValueChange: ({ args: [next] }) =>
          Message.ChangedValue({ value: next }),
      },
      view: (parts) =>
        h.div.attr("data-slot", "stack").children(
          h.div.attr("data-slot", "controls").children(
            h.button
              .attrs({ type: "button", "data-size": "sm" })
              .on("click", () => {
                parts.api.rate(3)
                return undefined
              })
              .children("Set to 3"),
            h.button
              .attrs({ type: "button", "data-size": "sm" })
              .on("click", () => {
                parts.api.rate(0)
                return undefined
              })
              .children("Reset")
          ),
          h.div.attr("data-slot", "rating-readout").children(
            h.output
              .attrs({
                "data-slot": "rating-value",
                "data-value": "",
                "aria-label": "Rating",
              })
              .children(String(value)),
            h.span.attr("data-slot", "hint").children("Rating")
          )
        ),
    }),
})

export { Example }
