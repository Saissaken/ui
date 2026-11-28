import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Checkbox,
  CheckboxGroup,
  createCheckboxController,
} from "@ui-sdk/effect/checkbox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { createRadioGroupController, RadioGroup } from "@ui-sdk/effect/radio"
import { Switch } from "@ui-sdk/effect/switch"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import type { Variant } from "./variants"

const Checked = Schema.Union([Schema.Boolean, Schema.Literal("indeterminate")])

const CardModel = Schema.Struct({
  checked: Checked,
  value: Schema.NullOr(Schema.String),
  values: Schema.Array(Schema.String),
})

const CardMessage = UiSchema.TaggedEnum({
  Checked: { checked: Checked },
  Chose: { value: Schema.NullOr(Schema.String) },
  Picked: { values: Schema.Array(Schema.String) },
})
type CardMessage = typeof CardMessage.Type
type H = Html.H<CardMessage>
type Around = (
  nodes: View.Children<CardMessage>
) => View.Content<CardMessage, any>

type FieldParts = Parameters<
  NonNullable<Parameters<typeof Field>[1]["view"]>
>[0]

// One card: the control, in a Field when the variant asks, placed in its
// form, a disabled fieldset, a right-to-left wrapper, or outside its form.
function variantCard(variant: Variant, log: (text: string) => void) {
  const checkbox = createCheckboxController()
  const radio = createRadioGroupController()
  const options = (variant.options ?? {}) as Record<string, any>
  const report = (value: unknown, details: { reason: string }) =>
    log(`${JSON.stringify(value)} (${details.reason})`)
  // The other adapters hand a field's `disabled` to its control through
  // context. Effect parts have none, so the control takes it as a prop.
  const disabled = options.disabled || variant.field?.disabled || undefined
  const kept = variant.indicator === "kept"

  const indicatorClass = (radio?: boolean) =>
    `${radio ? c.dot : c.indicator} ${variant.indicator === "animated" ? c.animated : ""} ${kept ? c.kept : ""}`

  // A view returns one node: the field's root around the control's nodes,
  // or the control's one node, or a wrapper with no box around several.
  const alone =
    (h: H): Around =>
    (nodes) => {
      const shown = nodes.filter((node) => node != null && node !== false)
      return shown.length === 1
        ? (shown[0] as View.Content<CardMessage, any>)
        : contents(h).children(...shown)
    }
  const inField =
    (h: H, field: FieldParts): Around =>
    (nodes) =>
      field
        .root(h.div)
        .class(c.form)
        .children(
          field.label(h.label).children("Label"),
          ...nodes,
          field.description(h.p).class(c.description).children("Description"),
          field.present("error", { value: "error" })
            ? field
                .error(h.div, { value: "error" })
                .class(c.error)
                .children(field.stateOf("error", { value: "error" }).message)
            : null
        )

  const control = (h: H, model: typeof CardModel.Type, around: Around) => {
    if (variant.kind === "checkbox") {
      return Checkbox(h, {
        props: {
          ...options,
          disabled,
          ...(variant.controlled && { checked: model.checked }),
          controller: variant.controller ? checkbox : undefined,
          form: variant.place === "outside" ? variant.id : undefined,
          onCheckedChange: (next, details) => report(next, details),
        },
        onEmit: (event) =>
          event._tag === "CheckedChange"
            ? CardMessage.Checked({ checked: event.args[0] })
            : undefined,
        view: (box) =>
          around([
            h.label.class(c.row).children(
              box
                .root(h.button)
                .class(c.box)
                .children(
                  box.present("indicator", { keepMounted: kept })
                    ? box
                        .indicator(h.span, { keepMounted: kept })
                        .class(indicatorClass())
                    : null
                ),
              box.input(h.input),
              "Accept"
            ),
            variant.controlled
              ? h.span(`checked: ${String(model.checked)}`)
              : null,
            variant.controller
              ? h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => {
                    checkbox.toggle()
                    return undefined
                  })
                  .children("Toggle from outside")
              : null,
          ]),
      })
    }
    if (variant.kind === "switch") {
      return Switch(h, {
        props: {
          ...options,
          disabled,
          ...(variant.controlled && { checked: model.checked === true }),
          onCheckedChange: (next, details) => report(next, details),
        },
        onEmit: (event) =>
          event._tag === "CheckedChange"
            ? CardMessage.Checked({ checked: event.args[0] })
            : undefined,
        view: (control) =>
          around([
            h.label
              .class(c.row)
              .children(
                control
                  .root(h.button)
                  .class(c.track)
                  .children(control.thumb(h.span).class(c.thumb)),
                control.input(h.input),
                "Wi-Fi"
              ),
          ]),
      })
    }
    if (variant.kind === "radio") {
      return RadioGroup(h, {
        props: {
          ...options,
          disabled,
          ...(variant.controlled && { value: model.value }),
          controller: variant.controller ? radio : undefined,
          onValueChange: (next, details) => report(next, details),
        },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? CardMessage.Chose({ value: event.args[0] })
            : undefined,
        view: (radios) =>
          around([
            radios
              .group(h.div)
              .class(c.form)
              .attr("aria-label", "Plan")
              .children(
                ...variant.items!.map(([item, label, off]) => {
                  const props = { value: item, disabled: off }
                  const indicator = { ...props, keepMounted: kept }
                  return h.label
                    .key(item)
                    .class(c.row)
                    .children(
                      radios
                        .root(h.button, props)
                        .class(c.radio)
                        .children(
                          radios.present("indicator", indicator)
                            ? radios
                                .indicator(h.span, indicator)
                                .class(indicatorClass(true))
                            : null
                        ),
                      radios.input(h.input, props),
                      label
                    )
                })
              ),
            variant.controlled ? h.span(`value: ${String(model.value)}`) : null,
            variant.controller
              ? h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => {
                    radio.setValue("enterprise")
                    return undefined
                  })
                  .children("Choose Enterprise")
              : null,
          ]),
      })
    }
    if (variant.kind === "checkbox-group") {
      return CheckboxGroup(h, {
        props: {
          ...options,
          disabled,
          ...(variant.controlled && { value: [...model.values] }),
          onValueChange: (next, details) => report(next, details),
        },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? CardMessage.Picked({ values: event.args[0] })
            : undefined,
        view: (group) => {
          // Checkboxes find their group through context in the other adapters.
          const item = (
            key: string,
            label: string,
            props: { parent?: boolean; value?: string; disabled?: boolean }
          ) =>
            Checkbox(h, {
              key,
              props: { ...props, group: () => group.api },
              view: (box) =>
                h.label.class(c.row).children(
                  box
                    .root(h.button)
                    .class(c.box)
                    .children(
                      box.present("indicator", { keepMounted: kept })
                        ? box
                            .indicator(h.span, { keepMounted: kept })
                            .class(indicatorClass())
                        : null
                    ),
                  box.input(h.input),
                  label
                ),
            })
          return around([
            group
              .group(h.div)
              .class(c.form)
              .attr("aria-label", "Toppings")
              .children(
                variant.parent ? item("parent", "All", { parent: true }) : null,
                ...variant.items!.map(([value, label, off]) =>
                  item(value, label, { value, disabled: off })
                )
              ),
            group.groupInput(h.input),
            variant.controlled
              ? h.span(`value: ${model.values.join(", ")}`)
              : null,
          ])
        },
      })
    }
    return around([
      h.input
        .class(c.input)
        .attrs({ type: "email", name: "email", required: "" }),
    ])
  }

  return Html.component({
    name: "VariantCard",
    model: CardModel,
    message: CardMessage,
  }).make({
    init: () => ({ checked: false, value: null, values: [] }),
    update: ($, message) =>
      CardMessage.match(message, {
        Checked: ({ checked }) => $.evolve({ checked }),
        Chose: ({ value }) => $.evolve({ value }),
        Picked: ({ values }) => $.evolve({ values }),
      }),
    view: (h, model) => {
      const body = variant.field
        ? Field(h, {
            props: {
              invalid: variant.field.invalid,
              disabled: variant.field.disabled,
            },
            // A Field without a control part finds its control inside its
            // root. The email input is the field's own control part.
            view: (field) =>
              variant.kind === "field"
                ? inField(
                    h,
                    field
                  )([
                    field
                      .control(h.input)
                      .class(c.input)
                      .attrs({ type: "email", name: "email", required: "" }),
                  ])
                : control(h, model, inField(h, field)),
          })
        : control(h, model, alone(h))
      const placed =
        variant.place === "fieldset"
          ? h.fieldset.disabled(true).children(body)
          : variant.place === "rtl"
            ? h.div.attr("dir", "rtl").children(body)
            : body
      const form = h.form
        .attr("id", variant.id)
        .class(c.form)
        .children(
          variant.place !== "outside" ? placed : null,
          h.div
            .class(c.row)
            .children(
              h.button.class(c.button).children("Submit"),
              h.button.attr("type", "reset").class(c.button).children("Reset")
            )
        )
      return variant.place === "outside"
        ? contents(h).children(form, placed)
        : form
    },
  })
}

function mount(root: HTMLElement) {
  renderShell(root, (slot, variant, log) => {
    void mountEffect(variantCard(variant, log), slot)
  })
}

export { mount }
