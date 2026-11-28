import { UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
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

const thumbs = photos.map((photo) => Html.ref(photo.name, "button"))

const Message = UiSchema.TaggedEnum({
  Showed: { page: Schema.Number },
  Chose: { page: Schema.Number },
  Scrolled: {},
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => 1,
  update: ($, message) =>
    Message.match(message, {
      Showed: ({ page }) => {
        const thumb = thumbs[page - 1]
        return thumb
          ? $.set(page).run(
              HtmlCommand.scrollIntoView(thumb, () => Message.Scrolled(), {
                block: "nearest",
                inline: "nearest",
              })
            )
          : $.set(page)
      },
      Chose: ({ page }) => $.set(page),
      Scrolled: () => $.model,
    }),
  view: (h, page) =>
    h.div.attr("data-slot", "stack").children(
      Carousel(h, {
        key: "photos",
        props: { page },
        onEmit: (event) =>
          event._tag === "PageChange"
            ? Message.Showed({ page: event.args[0] })
            : undefined,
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
              )
            ),
      }),
      Carousel(h, {
        key: "thumbnails",
        props: { dragFree: true, slidesPerPage: "auto" },
        view: (carousel) =>
          carousel
            .root(h.div)
            .attr("aria-label", "Thumbnails")
            .children(
              carousel.viewport(h.div).children(
                carousel.content(h.div).children(
                  ...photos.map((photo, index) =>
                    carousel
                      .item(h.div.key(photo.name), {
                        id: h.id("thumbnail", index),
                      })
                      .attr("aria-label", photo.name)
                      .children(
                        h.button
                          .ref(thumbs[index]!)
                          .attrs({
                            type: "button",
                            "aria-pressed":
                              page === index + 1 ? "true" : "false",
                          })
                          .on("click", () => Message.Chose({ page: index + 1 }))
                          .children(photo.name)
                      )
                  )
                )
              )
            ),
      })
    ),
})

export { Example }
