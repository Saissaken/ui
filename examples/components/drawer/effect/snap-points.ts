import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const places = [
  { name: "Blue Bottle Coffee", detail: "Coffee · 0.2 mi" },
  { name: "Tartine Bakery", detail: "Bakery · 0.4 mi" },
  { name: "Dolores Park", detail: "Park · 0.5 mi" },
  { name: "Mission Dolores", detail: "Landmark · 0.6 mi" },
  { name: "Ritual Coffee Roasters", detail: "Coffee · 0.7 mi" },
  { name: "Bi-Rite Creamery", detail: "Ice cream · 0.7 mi" },
  { name: "Alamo Square", detail: "Park · 1.1 mi" },
  { name: "The Castro Theatre", detail: "Cinema · 1.2 mi" },
  { name: "Ferry Building", detail: "Market · 2.3 mi" },
  { name: "Coit Tower", detail: "Landmark · 2.9 mi" },
  { name: "Golden Gate Park", detail: "Park · 3.0 mi" },
  { name: "Lands End", detail: "Trail · 5.4 mi" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Drawer(h, {
      props: {
        snapPoints: [0.25, 0.5, 1],
        defaultSnapPoint: 0.5,
        expandOnScroll: true,
      },
      view: (drawer) => {
        const panel = drawer
          .content(h.div)
          .children(
            drawer.handle(h.button).attr("aria-label", "Resize"),
            h.div
              .attr("data-slot", "stack")
              .children(
                drawer.title(h.h2).children("Places nearby"),
                drawer
                  .description(h.p)
                  .children(
                    "Drag the drawer, or press the handle, to see more."
                  )
              ),
            h.div
              .attr("data-slot", "scroll")
              .children(
                h.ul
                  .attr("data-slot", "list")
                  .children(
                    ...places.map((place) =>
                      h.li
                        .key(place.name)
                        .children(
                          h.div.children(place.name),
                          h.div.attr("data-slot", "hint").children(place.detail)
                        )
                    )
                  )
              )
          )
        return contents(h).children(
          drawer.trigger(h.button).children("Find a Place"),
          drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
          drawer.present("content")
            ? drawer.present("viewport")
              ? drawer.viewport(h.div).children(panel)
              : panel
            : null
        )
      },
    }),
})

export { Example }
