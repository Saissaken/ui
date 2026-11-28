import { Html } from "@effect/ui/html"
import { Timeline } from "@ui-sdk/effect/timeline"
import { Schema } from "effect"

const events = [
  {
    value: "deployed",
    title: "Deployed to production",
    dateTime: "2026-11-10T14:32",
    time: "Today, 2:32 PM",
    description: "Version 2.4.1 is live in every region.",
  },
  {
    value: "checks",
    title: "Checks passed",
    dateTime: "2026-11-10T14:20",
    time: "Today, 2:20 PM",
    description: "312 tests and the bundle size budget.",
  },
  {
    value: "merged",
    title: "Pull request merged",
    dateTime: "2026-11-10T13:58",
    time: "Today, 1:58 PM",
    description: "Ada merged Cache search results into main.",
  },
  {
    value: "review",
    title: "Review requested",
    dateTime: "2026-11-09T17:05",
    time: "Yesterday, 5:05 PM",
    description: "Grace and Linus were asked to review.",
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Timeline(h, {
      view: (timeline) =>
        timeline
          .root(h.div)
          .attr("aria-label", "Activity")
          .children(
            ...events.map((event) => {
              const item = { value: event.value }
              return timeline
                .item(h.div.key(event.value), item)
                .children(
                  timeline.marker(h.div, item),
                  timeline.connector(h.div, item),
                  timeline.title(h.div, item).children(event.title),
                  timeline
                    .time(h.time, item)
                    .attr("datetime", event.dateTime)
                    .children(event.time),
                  timeline.description(h.div, item).children(event.description)
                )
            })
          ),
    }),
})

export { Example }
