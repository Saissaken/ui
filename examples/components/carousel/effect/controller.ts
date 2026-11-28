import { Html } from "@effect/ui/html"
import {
  Carousel,
  ConnectedCarousel,
  createCarouselController,
} from "@ui-sdk/effect/carousel"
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

const controller = createCarouselController()

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        ConnectedCarousel(h, {
          key: "previous",
          props: { controller },
          view: (remote) =>
            remote
              .previous(h.button)
              .attr("aria-label", "Previous slide")
              .children(icon(h, "m15 18-6-6 6-6")),
        }),
        ConnectedCarousel(h, {
          key: "next",
          props: { controller },
          view: (remote) =>
            remote
              .next(h.button)
              .attr("aria-label", "Next slide")
              .children(icon(h, "m9 18 6-6-6-6")),
        }),
        h.button
          .attr("type", "button")
          .on("click", () => {
            void controller.setPage(5)
            return undefined
          })
          .children("Show the Last Slide")
      ),
      Carousel(h, {
        key: "carousel",
        props: { controller, drag: false },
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
              )
            ),
      })
    ),
})

export { Example }
