import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createParts } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { rating } from "../rating-stages/keyboard"

const Rating = createParts(rating, {
  root: "div",
  star: "button",
})

const starIcon = <M>(h: Html.H<M>) =>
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
      h.path.attr(
        "d",
        "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"
      )
    )

const stars = [1, 2, 3, 4, 5]

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => 3,
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value }) => $.set(value),
    }),
  view: (h, value) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "rating-readout").children(
        h.output
          .attrs({
            "data-slot": "rating-value",
            "data-value": "",
            "aria-label": "Rating out of 5",
          })
          .children(String(value)),
        h.span.attr("data-slot", "hint").children("out of 5")
      ),
      Rating(h, {
        key: "rating",
        props: { value },
        onEmit: {
          ValueChange: ({ args: [next] }) =>
            Message.ChangedValue({ value: next }),
        },
        view: (parts) =>
          parts
            .root(h.div)
            .attr("aria-label", "Rating")
            .children(
              ...stars.map((star) =>
                parts
                  .star(h.button.key(String(star)), { value: String(star) })
                  .attr(
                    "aria-label",
                    `${star} ${star === 1 ? "star" : "stars"}`
                  )
                  .children(starIcon(h))
              )
            ),
      })
    ),
})

export { Example }
