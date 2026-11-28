import { Command, Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { cropImage } from "@ui-sdk/effect/image"
import { ImageCropper } from "@ui-sdk/effect/image-cropper"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Schema, Stream } from "effect"

const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e5e5e5"/><circle cx="460" cy="150" r="56" fill="#fafafa"/><path d="M0 280 120 170l110 100 120-130 130 125 90-60 70 40v175H0z" fill="#a3a3a3"/><path d="M0 330l160-80 120 70 150-80 210 85v95H0z" fill="#525252"/><path d="M0 380q160-35 320-10t320-5v55H0z" fill="#262626"/></svg>`
)}`

const ratios = [
  { value: "free", label: "Free", ratio: undefined },
  { value: "square", label: "Square", ratio: 1 },
  { value: "landscape", label: "4:3", ratio: 4 / 3 },
  { value: "wide", label: "16:9", ratio: 16 / 9 },
]

const handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const Crop = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  rotation: Schema.optional(Schema.Literals([0, 90, 180, 270])),
  flipX: Schema.optional(Schema.Boolean),
  flipY: Schema.optional(Schema.Boolean),
})

const Message = UiSchema.TaggedEnum({
  ChangedRatio: { ratio: Schema.NullOr(Schema.String) },
  ChangedCrop: { crop: Crop },
  Saved: {},
  Cropped: { result: Schema.String },
})

const SaveCrop = Command.make(
  "SaveCrop",
  { args: { crop: Crop } },
  ({ crop }) =>
    Effect.promise(() => cropImage(photo, crop)).pipe(
      Effect.map((file) =>
        Message.Cropped({ result: URL.createObjectURL(file) })
      )
    )
)

const Model = Schema.Struct({
  ratio: Schema.NullOr(Schema.String),
  crop: Schema.UndefinedOr(Crop),
  result: Schema.UndefinedOr(Schema.String),
})

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => ({ ratio: "free", crop: undefined, result: undefined }),
  update: ($, message) =>
    Message.match(message, {
      ChangedRatio: ({ ratio }) => $.evolve({ ratio }),
      ChangedCrop: ({ crop }) => $.evolve({ crop }),
      Saved: () =>
        $.model.crop ? $.run(SaveCrop.make({ crop: $.model.crop })) : $,
      Cropped: ({ result }) => $.evolve({ result }),
    }),
  subscriptions: ({ model }) => [
    model.result !== undefined &&
      Subscription.make("result", model.result, (result) =>
        Stream.never.pipe(
          Stream.ensuring(Effect.sync(() => URL.revokeObjectURL(result)))
        )
      ),
  ],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          props: {
            items: ratios.map(({ value, label }) => ({ value, label })),
            value: model.ratio,
          },
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? Message.ChangedRatio({ ratio: event.args[0] })
              : undefined,
          view: (select) => {
            const value = select.stateOf("value")
            return contents(h).children(
              select
                .trigger(h.button)
                .attr("aria-label", "Aspect ratio")
                .children(
                  select
                    .value(h.span)
                    .children(value.placeholder ? null : value.label),
                  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...ratios.map((item) => {
                      const indicator = { item: item.value }
                      return select
                        .item(h.div.key(item.value), { value: item.value })
                        .children(
                          item.label,
                          select.present("item-indicator", indicator)
                            ? select
                                .itemIndicator(h.span, indicator)
                                .children(
                                  svg(h).children(
                                    h.path.attr("d", "M20 6 9 17l-5-5")
                                  )
                                )
                            : null
                        )
                    })
                  )
                : null
            )
          },
        }),
        h.button
          .attrs({ type: "button", "data-variant": "solid" })
          .on("click", () => Message.Saved())
          .children("Crop")
      ),
      ImageCropper(h, {
        props: {
          src: photo,
          aspectRatio: ratios.find((item) => item.value === model.ratio)?.ratio,
          minWidth: 64,
          minHeight: 64,
          crop: model.crop,
        },
        onEmit: (event) =>
          event._tag === "CropChange"
            ? Message.ChangedCrop({ crop: event.args[0] })
            : undefined,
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
              )
            ),
      }),
      h.div
        .attr("data-slot", "image-cropper-result")
        .children(
          model.result
            ? h.img.attrs({ src: model.result, alt: "Your crop" })
            : null
        )
    ),
})

export { Example }
