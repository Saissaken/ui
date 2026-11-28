import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const paragraphs = [
  "The drawer rises from any edge, rests on snap points and follows your finger with the same spring as a system sheet.",
  "Snap points take fractions of the screen, pixels, rem, percentages or the content's own size. Points that land within a pixel of each other merge into one.",
  "Dragging a list scrolls it until it reaches the top, and then the same gesture moves the drawer, so closing a long sheet never needs two tries.",
  "The handle steps through the snap points with a press, the arrow keys, Home and End. Screen readers on phones adjust it like a slider.",
  "Below a snap point you choose, the page behind stays usable and undimmed, like a map with a sheet of results.",
  "Drawers opened from inside each other stack, and the one beneath steps back while the new one rises.",
  "The on-screen keyboard pushes the drawer up, and the focused field scrolls into view inside it, never the page.",
  "With reduced motion, drawers fade in and out instead of sliding.",
]

const content = { initialFocus: "content" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Drawer(h, {
      view: (drawer) => {
        const panel = drawer
          .content(h.div, content)
          .children(
            h.div.attrs({ "data-slot": "grip", "aria-hidden": "true" }),
            h.div
              .attr("data-slot", "stack")
              .children(
                drawer.title(h.h2).children("Release notes"),
                drawer
                  .description(h.p)
                  .children("Everything new in the drawer.")
              ),
            h.div
              .attr("data-slot", "scroll")
              .children(
                ...[...paragraphs, ...paragraphs].map((paragraph, index) =>
                  h.p
                    .key(String(index))
                    .attr("data-slot", "hint")
                    .children(paragraph)
                )
              ),
            h.div
              .attr("data-slot", "stack")
              .children(
                drawer
                  .close(h.button)
                  .attr("data-variant", "solid")
                  .children("Got It")
              )
          )
        return contents(h).children(
          drawer.trigger(h.button).children("Scrollable Content"),
          drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
          drawer.present("content", content)
            ? drawer.present("viewport")
              ? drawer.viewport(h.div).children(panel)
              : panel
            : null
        )
      },
    }),
})

export { Example }
