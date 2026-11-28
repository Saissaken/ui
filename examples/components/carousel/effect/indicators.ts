import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Schema } from "effect"

const photos = [
  { name: "Dunes" },
  { name: "Forest" },
  { name: "Glacier" },
  { name: "Canyon" },
  { name: "Meadow" },
  { name: "Harbor" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Carousel(h, {
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Photos")
          .children(
            carousel.viewport(h.div).children(
              carousel.content(h.div).children(
                ...photos.map((photo, index) =>
                  carousel
                    .item(h.div.key(photo.name), {
                      id: h.id("slide", index),
                    })
                    .children(
                      h.div.attr("data-slot", "tile").children(photo.name)
                    )
                )
              )
            ),
            carousel
              .indicatorGroup(h.div)
              .attr("aria-label", "Choose a photo")
              .children(
                ...photos.map((photo, index) =>
                  carousel
                    .indicator(h.button.key(photo.name), {
                      id: h.id("indicator", index),
                      page: index + 1,
                    })
                    .attr("aria-label", photo.name)
                )
              )
          ),
    }),
})

export { Example }
