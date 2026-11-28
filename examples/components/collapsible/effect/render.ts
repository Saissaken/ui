import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { Schema } from "effect"

const updates = [
  { label: "Out for delivery", time: "07:40" },
  { label: "Arrived at the local depot", time: "05:12" },
  { label: "Left the sorting center", time: "Wed 21:03" },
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
    Collapsible(h, {
      view: (collapsible) =>
        collapsible
          .root(h.div)
          .attr("data-variant", "card")
          .children(
            h.h3.children(
              collapsible
                .trigger(h.button)
                .children(
                  h.span
                    .attr("data-slot", "stack")
                    .children(
                      h.span("Track parcel"),
                      h.span
                        .attr("data-slot", "hint")
                        .children(
                          collapsible.stateOf("trigger").open
                            ? "3 updates"
                            : "Arrives Thursday"
                        )
                    ),
                  chevron(h)
                )
            ),
            collapsible.present("panel")
              ? collapsible
                  .panel(h.ol)
                  .children(
                    ...updates.map((update) =>
                      h.li
                        .key(update.label)
                        .attr("data-slot", "row")
                        .children(h.span(update.label), h.span(update.time))
                    )
                  )
              : null
          ),
    }),
})

export { Example }
