import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const Message = UiSchema.TaggedEnum({
  Changed: { page: Schema.Number, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
  events: Log,
}).make({
  init: () => 1,
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ page, reason }) =>
        $.set(page).emit(log(`Page ${page} (${reason})`)),
    }),
  view: (h, page) =>
    Carousel(h, {
      props: { page },
      onEmit: (event) =>
        event._tag === "PageChange"
          ? Message.Changed({
              page: event.args[0],
              reason: event.args[1].reason,
            })
          : undefined,
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Featured")
          .children(
            h.div.attr("data-slot", "row").children(
              carousel
                .previous(h.button)
                .attr("aria-label", "Previous slide")
                .children(icon(h, "m15 18-6-6 6-6")),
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
              carousel
                .next(h.button)
                .attr("aria-label", "Next slide")
                .children(icon(h, "m9 18 6-6-6-6"))
            )
          ),
    }),
})

export { Example }
