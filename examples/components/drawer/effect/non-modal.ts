import { UiSchema } from "@effect/ui"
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
]

const Message = UiSchema.TaggedEnum({ Chose: { name: Schema.String } })

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => places[0]!.name,
  update: ($, message) =>
    Message.match(message, { Chose: ({ name }) => $.set(name) }),
  view: (h, destination) =>
    h.div.attr("data-slot", "stack").children(
      h.ul.attrs({ "data-slot": "list", "aria-label": "Places" }).children(
        ...places.map((place) =>
          h.li.key(place.name).children(
            h.button
              .attrs({
                type: "button",
                "aria-pressed": destination === place.name ? "true" : "false",
              })
              .on("click", () => Message.Chose({ name: place.name }))
              .children(
                place.name,
                h.span.attr("data-slot", "hint").children(place.detail)
              )
          )
        )
      ),
      Drawer(h, {
        props: { snapPoints: [0.2, 0.6], modalAbove: 0.2 },
        view: (drawer) => {
          const panel = drawer
            .content(h.div)
            .children(
              drawer.handle(h.button).attr("aria-label", "Resize"),
              h.div
                .attr("data-slot", "row")
                .children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      drawer.title(h.h2).children(`To ${destination}`),
                      drawer
                        .description(h.p)
                        .children(
                          drawer.stateOf("content").interactive
                            ? "12 min walk. Pick another place behind the sheet."
                            : "12 min walk. Drag the sheet down to see the places."
                        )
                    ),
                  drawer.close(h.button).children("Done")
                ),
              h.ol
                .attr("data-slot", "stack")
                .children(
                  h.li.children("Head north on Valencia St."),
                  h.li.children("Turn left onto 18th St."),
                  h.li.children(`Arrive at ${destination}.`)
                )
            )
          return contents(h).children(
            drawer.trigger(h.button).children("Get Directions"),
            drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
            drawer.present("content")
              ? drawer.present("viewport")
                ? drawer.viewport(h.div).children(panel)
                : panel
              : null
          )
        },
      })
    ),
})

export { Example }
