import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const sides = [
  {
    side: "top",
    label: "Top",
    title: "Notifications",
    description: "You're all caught up.",
  },
  {
    side: "right",
    label: "Right",
    title: "Cart",
    description: "2 items, $84.00.",
  },
  {
    side: "bottom",
    label: "Bottom",
    title: "Share",
    description: "Send this page to your team.",
  },
  {
    side: "left",
    label: "Left",
    title: "Menu",
    description: "Jump to a section of the docs.",
  },
] as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      ...sides.map(({ side, label, title, description }) =>
        Drawer(h, {
          key: side,
          props: {
            side,
            preventEdgeSwipe: side === "left" || side === "right",
          },
          view: (drawer) => {
            const panel = drawer
              .content(h.div)
              .children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    drawer.title(h.h2).children(title),
                    drawer.description(h.p).children(description)
                  ),
                drawer
                  .close(h.button)
                  .attr("data-variant", "solid")
                  .children("Close")
              )
            return contents(h).children(
              drawer.trigger(h.button).children(label),
              drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
              drawer.present("content")
                ? drawer.present("viewport")
                  ? drawer.viewport(h.div).children(panel)
                  : panel
                : null
            )
          },
        })
      )
    ),
})

export { Example }
