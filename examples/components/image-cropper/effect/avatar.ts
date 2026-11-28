import { Command, Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { cropImage } from "@ui-sdk/effect/image"
import { ImageCropper } from "@ui-sdk/effect/image-cropper"
import { Effect, Schema, Stream } from "effect"

const photo = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#e5e5e5"/><circle cx="460" cy="150" r="56" fill="#fafafa"/><path d="M0 280 120 170l110 100 120-130 130 125 90-60 70 40v175H0z" fill="#a3a3a3"/><path d="M0 330l160-80 120 70 150-80 210 85v95H0z" fill="#525252"/><path d="M0 380q160-35 320-10t320-5v55H0z" fill="#262626"/></svg>`
)}`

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
  ChangedCrop: { crop: Crop },
  Saved: {},
  Cropped: { avatar: Schema.String },
})

const SaveAvatar = Command.make(
  "SaveAvatar",
  { args: { crop: Crop } },
  ({ crop }) =>
    Effect.promise(() =>
      cropImage(photo, crop, { width: 128, shape: "circle" })
    ).pipe(
      Effect.map((file) =>
        Message.Cropped({ avatar: URL.createObjectURL(file) })
      )
    )
)

const Model = Schema.Struct({
  crop: Schema.UndefinedOr(Crop),
  avatar: Schema.UndefinedOr(Schema.String),
})

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => ({ crop: undefined, avatar: undefined }),
  update: ($, message) =>
    Message.match(message, {
      ChangedCrop: ({ crop }) => $.evolve({ crop }),
      Saved: () =>
        $.model.crop ? $.run(SaveAvatar.make({ crop: $.model.crop })) : $,
      Cropped: ({ avatar }) => $.evolve({ avatar }),
    }),
  subscriptions: ({ model }) => [
    model.avatar !== undefined &&
      Subscription.make("avatar", model.avatar, (avatar) =>
        Stream.never.pipe(
          Stream.ensuring(Effect.sync(() => URL.revokeObjectURL(avatar)))
        )
      ),
  ],
  view: (h, model) =>
    ImageCropper(h, {
      props: {
        src: photo,
        mode: "frame",
        aspectRatio: 1,
        shape: "circle",
        maxZoom: 4,
        crop: model.crop,
      },
      onEmit: (event) =>
        event._tag === "CropChange"
          ? Message.ChangedCrop({ crop: event.args[0] })
          : undefined,
      view: (cropper) =>
        cropper
          .root(h.div)
          .attr("aria-label", "Profile photo")
          .children(
            cropper
              .viewport(h.div)
              .children(
                cropper.image(h.img).attr("alt", "Mountains at sunset"),
                cropper.selection(h.div)
              ),
            h.div
              .attr("data-slot", "row")
              .children(
                cropper.zoom(h.input),
                cropper.rotate(h.button).children("Rotate")
              ),
            h.div.attr("data-slot", "row").children(
              h.button
                .attr("type", "button")
                .on("click", () => Message.Saved())
                .children("Save Avatar"),
              model.avatar
                ? h.img.attrs({
                    "data-slot": "image-cropper-avatar",
                    src: model.avatar,
                    alt: "Your new avatar",
                  })
                : null
            )
          ),
    }),
})

export { Example }
