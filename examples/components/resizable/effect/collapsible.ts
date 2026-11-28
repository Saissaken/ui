import { Html } from "@effect/ui/html"
import { Resizable } from "@ui-sdk/effect/resizable"
import { Schema } from "effect"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const tools = [
  {
    label: "Files",
    icon: <M>(h: Html.H<M>) =>
      icon(h).children(
        h.path.attr(
          "d",
          "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
        )
      ),
  },
  {
    label: "Search",
    icon: <M>(h: Html.H<M>) =>
      icon(h).children(
        h.path.attr("d", "m21 21-4.34-4.34"),
        h.circle.attrs({ cx: "11", cy: "11", r: "8" })
      ),
  },
  {
    label: "Settings",
    icon: <M>(h: Html.H<M>) =>
      icon(h).children(
        h.path.attr(
          "d",
          "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
        ),
        h.circle.attrs({ cx: "12", cy: "12", r: "3" })
      ),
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
    Resizable(h, {
      view: (resizable) =>
        resizable.root(h.div).children(
          resizable
            .panel(h.div, {
              defaultSize: 30,
              minSize: 25,
              collapsible: true,
              collapsedSize: "48px",
            })
            .children(
              h.ul.children(
                ...tools.map((tool) =>
                  h.li
                    .key(tool.label)
                    .attr("data-slot", "row")
                    .children(tool.icon(h), h.span(tool.label))
                )
              )
            ),
          resizable
            .handle(h.div)
            .attr("aria-label", "Resize sidebar")
            .children(h.div),
          resizable
            .panel(h.div, { minSize: 40 })
            .children(
              h.h3("README.md"),
              h.span.attr("data-slot", "hint").children("Edited by Inès Moreau")
            )
        ),
    }),
})

export { Example }
