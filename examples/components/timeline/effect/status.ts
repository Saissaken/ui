import { Html } from "@effect/ui/html"
import {
  createTimelineController,
  Timeline,
  type TimelineStatus,
} from "@ui-sdk/effect/timeline"
import { Schema } from "effect"

const steps: {
  value: string
  title: string
  dateTime: string
  time: string
  description: string
  status: TimelineStatus
}[] = [
  {
    value: "placed",
    title: "Order placed",
    dateTime: "2026-11-01",
    time: "Nov 1",
    description: "We received your order.",
    status: "complete",
  },
  {
    value: "packed",
    title: "Packed",
    dateTime: "2026-11-02",
    time: "Nov 2",
    description: "Your items left the shelf.",
    status: "complete",
  },
  {
    value: "shipped",
    title: "Shipped",
    dateTime: "2026-11-03",
    time: "Nov 3",
    description: "On its way with the carrier.",
    status: "current",
  },
  {
    value: "delivered",
    title: "Delivered",
    dateTime: "2026-11-05",
    time: "Nov 5",
    description: "Expected by Thursday.",
    status: "upcoming",
  },
]

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const controller = createTimelineController()

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .on("click", () => {
            controller.focus("shipped")
            return undefined
          })
          .children("Go to Current Step")
      ),
      Timeline(h, {
        props: { controller },
        view: (timeline) =>
          timeline
            .root(h.div)
            .attr("aria-label", "Order status")
            .children(
              ...steps.map((step) => {
                const item = { value: step.value, status: step.status }
                return timeline
                  .item(h.div.key(step.value), item)
                  .children(
                    timeline
                      .marker(h.div, item)
                      .children(step.status === "complete" ? check(h) : null),
                    timeline.connector(h.div, item),
                    timeline.title(h.div, item).children(step.title),
                    timeline
                      .time(h.time, item)
                      .attr("datetime", step.dateTime)
                      .children(step.time),
                    timeline.description(h.div, item).children(step.description)
                  )
              })
            ),
      })
    ),
})

export { Example }
