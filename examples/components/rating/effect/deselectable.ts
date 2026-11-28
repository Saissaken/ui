import { Html } from "@effect/ui/html"
import { ratingItemValues } from "@ui-sdk/core/rating"
import { Rating } from "@ui-sdk/effect/rating"
import { Schema } from "effect"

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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Rating(h, {
      props: { defaultValue: 4, deselectable: true },
      view: (rating) =>
        rating
          .root(h.div)
          .attr("aria-label", "Rating")
          .children(
            ...stars.map((index) =>
              rating.item(h.span.key(String(index)), { index }).children(
                star(h),
                ...ratingItemValues(index, 1).flatMap((score) => [
                  rating.radio(h.button.key(`radio-${score}`), {
                    value: String(score),
                  }),
                  rating.input(h.input.key(`input-${score}`), {
                    value: String(score),
                  }),
                ])
              )
            )
          ),
    }),
})

export { Example }
