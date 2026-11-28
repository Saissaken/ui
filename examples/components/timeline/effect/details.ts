import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Timeline } from "@ui-sdk/effect/timeline"
import { Schema } from "effect"

const releases = [
  {
    title: "Version 2.4",
    dateTime: "2026-10-28",
    time: "October 28",
    description: "Faster search and resumable uploads.",
    changes: [
      "Search now matches file contents, not only names.",
      "Uploads resume after the connection drops.",
    ],
  },
  {
    title: "Version 2.3",
    dateTime: "2026-09-30",
    time: "September 30",
    description: "Shared links and a new sidebar.",
    changes: [
      "Shared links remember the folder they were opened from.",
      "The sidebar collapses to icons on narrow screens.",
    ],
  },
  {
    title: "Version 2.2",
    dateTime: "2026-08-26",
    time: "August 26",
    description: "Dark mode follows your system.",
    changes: ["Dark mode follows the system setting.", "Avatars are sharper."],
  },
]

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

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
          .attr("aria-label", "Changelog")
          .children(
            ...releases.map((release) => {
              const item = { value: release.dateTime }
              return timeline.item(h.div.key(release.dateTime), item).children(
                timeline.marker(h.div, item),
                timeline.connector(h.div, item),
                timeline.title(h.div, item).children(release.title),
                timeline
                  .time(h.time, item)
                  .attr("datetime", release.dateTime)
                  .children(release.time),
                timeline.description(h.div, item).children(release.description),
                Collapsible(h, {
                  key: release.dateTime,
                  view: (collapsible) =>
                    collapsible
                      .root(h.div)
                      .children(
                        collapsible
                          .trigger(h.button)
                          .children("What Changed", chevron(h)),
                        collapsible.present("panel")
                          ? collapsible
                              .panel(h.div)
                              .children(
                                h.ul.children(
                                  ...release.changes.map((change) =>
                                    h.li.key(change).children(change)
                                  )
                                )
                              )
                          : null
                      ),
                })
              )
            })
          ),
    }),
})

export { Example }
