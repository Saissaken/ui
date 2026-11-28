import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ratingItemValues } from "@ui-sdk/core/rating"
import { createRatingController, Rating } from "@ui-sdk/effect/rating"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const stars = [1, 2, 3, 4, 5]

const star = <M>(h: Html.H<M>) =>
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

const rating = createRatingController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.Number), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.Number),
  message: Message,
  events: Log,
}).make({
  init: () => 4,
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`value: ${value} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            rating.setValue(null)
            return undefined
          })
          .children("Clear Rating")
      ),
      Rating(h, {
        props: { value, controller: rating },
        onEmit: {
          ValueChange: ({ args: [next, details] }) =>
            Message.ChangedValue({ value: next, reason: details.reason }),
        },
        view: (stay) =>
          stay
            .root(h.div)
            .attr("aria-label", "Rating")
            .children(
              ...stars.map((index) =>
                stay.item(h.span.key(String(index)), { index }).children(
                  star(h),
                  ...ratingItemValues(index, 1).flatMap((score) => [
                    stay.radio(h.button.key(`radio-${score}`), {
                      value: String(score),
                    }),
                    stay.input(h.input.key(`input-${score}`), {
                      value: String(score),
                    }),
                  ])
                )
              )
            ),
      })
    ),
})

export { Example }
