import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const save = (_checked: boolean) =>
  new Promise((resolve) => setTimeout(resolve, 800))

const Message = UiSchema.TaggedEnum({
  Requested: { checked: Schema.Boolean },
  Saved: { checked: Schema.Boolean },
})

const Save = Command.make(
  "Save",
  { args: { checked: Schema.Boolean } },
  ({ checked }) =>
    Effect.promise(() => save(checked)).pipe(
      Effect.as(Message.Saved({ checked }))
    )
)

const Model = Schema.Struct({
  checked: Schema.Boolean,
  saving: Schema.Boolean,
})

const spinner = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      "data-slot": "spinner",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", "M21 12a9 9 0 1 1-6.219-8.56"))

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
  events: Log,
}).make({
  init: () => ({ checked: false, saving: false }),
  update: ($, message) =>
    Message.match(message, {
      Requested: ({ checked }) =>
        $.model.saving
          ? $.model
          : $.set({ checked: $.model.checked, saving: true })
              .emit(log("Saving…"))
              .run(Save.make({ checked })),
      Saved: ({ checked }) =>
        $.set({ checked, saving: false }).emit(
          log(`Saved: ${checked ? "on" : "off"}`)
        ),
    }),
  view: (h, model) =>
    Switch(h, {
      props: { checked: model.checked },
      onEmit: {
        CheckedChange: ({ args: [checked] }) => Message.Requested({ checked }),
      },
      view: (control) =>
        h.label.attr("data-slot", "label").children(
          "Automatic backups",
          control
            .root(h.button)
            .attr("aria-busy", model.saving ? "true" : "false")
            .children(
              control.thumb(h.span).children(model.saving ? spinner(h) : null)
            ),
          control.input(h.input)
        ),
    }),
})

export { Example }
