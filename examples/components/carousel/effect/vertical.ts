import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Schema } from "effect"

const slides = [1, 2, 3, 4, 5]

const icon = <M>(h: Html.H<M>, d: string) =>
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
    .children(h.path.attr("d", d))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Carousel(h, {
      props: { orientation: "vertical" },
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Featured")
          .children(
            carousel.viewport(h.div).children(
              carousel.content(h.div).children(
                ...slides.map((slide, index) =>
                  carousel
                    .item(h.div.key(String(slide)), {
                      id: h.id("slide", index),
                    })
                    .children(
                      h.div.attr("data-slot", "tile").children(String(slide))
                    )
                )
              )
            ),
            h.div
              .attr("data-slot", "row")
              .children(
                carousel
                  .previous(h.button)
                  .attr("aria-label", "Previous slide")
                  .children(icon(h, "m18 15-6-6-6 6")),
                carousel
                  .next(h.button)
                  .attr("aria-label", "Next slide")
                  .children(icon(h, "m6 9 6 6 6-6"))
              )
          ),
    }),
})

export { Example }
