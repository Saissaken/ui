import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { TokenInput, type TokenInputValue } from "@ui-sdk/effect/token-input"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const draft: TokenInputValue = [
  "Explain ",
  { type: "file", value: "src/routes.ts", label: "routes.ts" },
  " in two sentences.",
]

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  ChangedDisabled: { checked: Schema.Boolean },
  ChangedReadOnly: { checked: Schema.Boolean },
  Submitted: {
    entries: Schema.Array(Schema.Tuple([Schema.String, Schema.String])),
  },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ disabled: Schema.Boolean, readOnly: Schema.Boolean }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ disabled: false, readOnly: false }),
  update: ($, message) =>
    Message.match(message, {
      ChangedDisabled: ({ checked }) => $.evolve({ disabled: () => checked }),
      ChangedReadOnly: ({ checked }) => $.evolve({ readOnly: () => checked }),
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.find(([name]) => name === "prompt")?.[1] ?? ""}`
          )
        ),
    }),
  view: (h, model) => {
    const formId = h.id("form")
    const toggle = (
      key: string,
      label: string,
      checked: boolean,
      changed: (checked: boolean) => typeof Message.Type
    ) =>
      h.label
        .key(key)
        .attr("data-slot", "label")
        .children(
          Checkbox(h, {
            key,
            props: { checked },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? changed(event.args[0] === true)
                : undefined,
            view: (checkbox) =>
              contents(h).children(
                checkbox
                  .root(h.button)
                  .children(
                    checkbox.present("indicator")
                      ? checkbox.indicator(h.span).children(check(h))
                      : null
                  ),
                checkbox.input(h.input)
              ),
          }),
          label
        )
    return h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        toggle("disabled", "Disabled", model.disabled, (checked) =>
          Message.ChangedDisabled({ checked })
        ),
        toggle("read-only", "Read-only", model.readOnly, (checked) =>
          Message.ChangedReadOnly({ checked })
        )
      ),
      h.div.attr("data-slot", "stack").children(
        Field(h, {
          props: { disabled: model.disabled },
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Prompt"),
              TokenInput(h, {
                props: {
                  form: formId,
                  name: "prompt",
                  required: true,
                  defaultValue: draft,
                  disabled: model.disabled,
                  readOnly: model.readOnly,
                },
                view: (input) =>
                  contents(h).children(
                    input.editor(field.control(h.div)),
                    input.formInput(h.textarea)
                  ),
              })
            ),
        }),
        h.form
          .attrs({ id: formId, "data-slot": "row" })
          .on("submit", ({ entries }) => Message.Submitted({ entries }))
          .children(
            h.button
              .attrs({ type: "submit", "data-variant": "solid" })
              .children("Submit"),
            h.button.attr("type", "reset").children("Reset")
          )
      )
    )
  },
})

export { Example }
