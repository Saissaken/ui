import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ratingItemValues } from "@ui-sdk/core/rating"
import { Field } from "@ui-sdk/effect/field"
import { Rating } from "@ui-sdk/effect/rating"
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

const Message = UiSchema.TaggedEnum({
  Submitted: { stay: Schema.NullOr(Schema.String) },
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
      Submitted: ({ stay }) => $.emit(log(`Submitted stay=${stay}`)),
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) =>
        Message.Submitted({
          stay: entries.find(([key]) => key === "stay")?.[1] ?? null,
        })
      )
      .children(
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Rate your stay"),
              Rating(h, {
                props: { name: "stay", required: true },
                view: (rating) =>
                  rating.root(field.control(h.div)).children(
                    ...stars.map((index) =>
                      rating
                        .item(h.span.key(String(index)), { index })
                        .children(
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
              })
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Send Review"),
            h.button.attr("type", "reset").children("Reset")
          )
      ),
})

export { Example }
