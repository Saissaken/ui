import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ImageCropper } from "@ui-sdk/effect/image-cropper"
import { Schema } from "effect"

const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e5e5e5"/><circle cx="460" cy="150" r="56" fill="#fafafa"/><path d="M0 280 120 170l110 100 120-130 130 125 90-60 70 40v175H0z" fill="#a3a3a3"/><path d="M0 330l160-80 120 70 150-80 210 85v95H0z" fill="#525252"/><path d="M0 380q160-35 320-10t320-5v55H0z" fill="#262626"/></svg>`
)}`

const ratios = [
  { label: "Free", value: undefined },
  { label: "Square", value: 1 },
  { label: "Wide", value: 16 / 9 },
]

const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

const Message = UiSchema.TaggedEnum({
  PickedRatio: { ratio: Schema.UndefinedOr(Schema.Number) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.UndefinedOr(Schema.Number),
  message: Message,
}).make({
  init: () => undefined,
  update: ($, message) =>
    Message.match(message, {
      PickedRatio: ({ ratio }) => $.set(ratio),
    }),
  view: (h, aspectRatio) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        ...ratios.map((ratio) =>
          h.button
            .key(ratio.label)
            .attrs({
              type: "button",
              "aria-pressed": aspectRatio === ratio.value ? "true" : "false",
            })
            .on("click", () => Message.PickedRatio({ ratio: ratio.value }))
            .children(ratio.label)
        )
      ),
      ImageCropper(h, {
        props: { src: photo, aspectRatio, minWidth: 64, minHeight: 64 },
        view: (cropper) =>
          cropper
            .root(h.div)
            .attr("aria-label", "Photo")
            .children(
              cropper.viewport(h.div).children(
                cropper.image(h.img).attr("alt", "Mountains at sunset"),
                cropper.selection(h.div).children(cropper.grid(h.div)),
                ...handles.map((position) =>
                  cropper.handle(h.div.key(position), {
                    id: h.id("handle", position),
                    position,
                  })
                )
              ),
              h.div
                .attr("data-slot", "row")
                .children(
                  cropper.flip(h.button.key("horizontal")).children("Flip"),
                  cropper
                    .flip(h.button.key("vertical"), { direction: "vertical" })
                    .children("Flip Vertically")
                )
            ),
      })
    ),
})

export { Example }
