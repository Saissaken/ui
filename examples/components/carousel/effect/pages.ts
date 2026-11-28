import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Schema } from "effect"

const products = [1, 2, 3, 4, 5, 6, 7, 8]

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
      props: { slidesPerPage: 3 },
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Products")
          .children(
            h.div.attr("data-slot", "row").children(
              carousel
                .previous(h.button)
                .attr("aria-label", "Previous page")
                .children(icon(h, "m15 18-6-6 6-6")),
              carousel.viewport(h.div).children(
                carousel.content(h.div).children(
                  ...products.map((product, index) =>
                    carousel
                      .item(h.div.key(String(product)), {
                        id: h.id("slide", index),
                      })
                      .children(
                        h.div
                          .attr("data-slot", "tile")
                          .children(String(product))
                      )
                  )
                )
              ),
              carousel
                .next(h.button)
                .attr("aria-label", "Next page")
                .children(icon(h, "m9 18 6-6-6-6"))
            ),
            h.div.attr("data-slot", "row").children(
              carousel
                .indicatorGroup(h.div)
                .attr("aria-label", "Choose a page")
                .children(
                  ...Array.from(
                    {
                      length:
                        carousel.stateOf("indicator-group").pageCount ?? 3,
                    },
                    (_, index) =>
                      carousel
                        .indicator(h.button.key(String(index + 1)), {
                          id: h.id("indicator", index),
                          page: index + 1,
                        })
                        .attr("aria-label", `Page ${index + 1}`)
                  )
                )
            )
          ),
    }),
})

export { Example }
