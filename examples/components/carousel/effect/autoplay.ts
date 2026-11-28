import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const photos = [
  { name: "Dunes" },
  { name: "Forest" },
  { name: "Glacier" },
  { name: "Canyon" },
  { name: "Meadow" },
  { name: "Harbor" },
]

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
  Toggled: { playing: Schema.Boolean, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Toggled: ({ playing, reason }) =>
        $.emit(log(`${playing ? "Playing" : "Stopped"} (${reason})`)),
    }),
  view: (h) =>
    Carousel(h, {
      props: { defaultPlaying: true, interval: 4000 },
      onEmit: (event) =>
        event._tag === "PlayingChange"
          ? Message.Toggled({
              playing: event.args[0],
              reason: event.args[1].reason,
            })
          : undefined,
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Photos")
          .children(
            h.div
              .attr("data-slot", "controls")
              .children(
                carousel
                  .playToggle(h.button)
                  .children(
                    carousel.stateOf("play-toggle").playing ? "Pause" : "Play"
                  )
              ),
            h.div.attr("data-slot", "row").children(
              carousel
                .previous(h.button)
                .attr("aria-label", "Previous slide")
                .children(icon(h, "m15 18-6-6 6-6")),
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
                .next(h.button)
                .attr("aria-label", "Next slide")
                .children(icon(h, "m9 18 6-6-6-6"))
            )
          ),
    }),
})

export { Example }
