import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field, FieldSet } from "@ui-sdk/effect/field"
import { createInputController, Input, InputGroup } from "@ui-sdk/effect/input"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import { classes as c, renderShell } from "./shell"
import type { Variant } from "./variants"

const CardMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
})
type CardMessage = typeof CardMessage.Type

type H = Html.H<CardMessage>
type FieldParts = Parameters<
  NonNullable<Parameters<typeof Field>[1]["view"]>
>[0]

// A variant's options, split the way React's components take them apart: the
// primitive's options, the root part's props, and the element's attributes.
function split(options: Record<string, unknown>) {
  const { disabled, readOnly, required, type, ...primitive } = options
  return {
    primitive,
    root: {
      disabled: disabled as boolean | undefined,
      readOnly: readOnly as boolean | undefined,
      required: required as boolean | undefined,
    },
    type: type as string | undefined,
    defaultValue: primitive.defaultValue as string | undefined,
  }
}

// One card's form, its own component so each keeps its state.
function card(variant: Variant, log: (text: string) => void) {
  const input = createInputController()
  const options = variant.options ?? {}
  const { primitive, root, type, defaultValue } = split(options)

  return Html.component({
    name: "Card",
    model: Schema.String,
    message: CardMessage,
  }).make({
    init: () => "",
    update: (_$, message) =>
      CardMessage.match(message, { Changed: ({ value }) => value }),
    view: (h, value) => {
      const change = {
        ...primitive,
        ...(variant.controlled && { value }),
        controller: variant.controller === "input" ? input : undefined,
        onValueChange: (
          next: string,
          details: { reason: string; cancel: () => void }
        ) => {
          if (variant.digitsCanceled && /\d/.test(next)) {
            details.cancel()
            return
          }
          log(`${JSON.stringify(next)} (${details.reason})`)
        },
      }
      const onEmit = (event: {
        readonly _tag: string
        readonly args: ReadonlyArray<unknown>
      }) =>
        event._tag === "ValueChange"
          ? CardMessage.Changed({ value: event.args[0] as string })
          : undefined

      // The control, joined to its field when it has one.
      const control = (field?: FieldParts) => {
        const element = <B extends ReturnType<H["input"]["attr"]>>(
          builder: B
        ) => (field ? field.control(builder) : builder)
        if (variant.kind === "textarea") {
          return Textarea(h, {
            props: change,
            onEmit,
            view: (textarea) => {
              const box = textarea
                .root(field ? field.control(h.textarea) : h.textarea, root)
                .class(c.textarea)
              return variant.controlled
                ? box.value(value)
                : defaultValue === undefined
                  ? box
                  : box.prop("defaultValue", defaultValue)
            },
          })
        }
        const text = (className: string, label?: string) =>
          Input(h, {
            props: change,
            onEmit,
            view: (part) => {
              const box = part
                .root(element(h.input), root)
                .class(className)
                .attrs({ type, "aria-label": label, value: defaultValue })
              return variant.controlled ? box.value(value) : box
            },
          })
        if (variant.kind === "group") {
          return InputGroup(h, {
            view: (group) =>
              group
                .group(h.div)
                .class(c.group)
                .children(
                  variant.prefix ? h.span.children(variant.prefix) : null,
                  text(c.groupInput),
                  group.present("clear")
                    ? group
                        .clear(h.button)
                        .class(c.clear)
                        .attr("aria-label", "Clear")
                        .children("×")
                    : null
                ),
          })
        }
        return text(c.input, variant.field ? undefined : "Value")
      }

      const fields = (): View.Children<CardMessage> => {
        if (variant.kind === "set") {
          const set = FieldSet(h, {
            props: options,
            view: (s) =>
              s
                .set(h.fieldset)
                .class(c.set)
                .children(
                  s
                    .legend(variant.legendAsDiv ? h.div : h.legend)
                    .class(c.legend)
                    .children("Address"),
                  s
                    .description(h.p)
                    .class("text-xs")
                    .children("Where we send it."),
                  Field(h, {
                    props: { name: "value" },
                    view: (field) =>
                      field
                        .root(h.div)
                        .class(c.field)
                        .children(
                          field
                            .label(h.label)
                            .class(c.label)
                            .children("Street"),
                          Input(h, {
                            view: (part) =>
                              part
                                .root(field.control(h.input), {
                                  required: true,
                                })
                                .class(c.input),
                          })
                        ),
                  })
                ),
          })
          return [
            variant.place === "disabled-fieldset"
              ? h.fieldset.disabled(true).children(set)
              : set,
          ]
        }
        return [
          variant.field
            ? Field(h, {
                props: {
                  name: "value",
                  invalid: variant.invalid ? true : undefined,
                },
                view: (field) => {
                  const error = { value: "error" }
                  return field
                    .root(h.div)
                    .class(c.field)
                    .children(
                      field.label(h.label).class(c.label).children("Value"),
                      control(field),
                      field.present("error", error)
                        ? field
                            .error(h.div, error)
                            .class(c.error)
                            .children(variant.invalid ?? null)
                        : null
                    )
                },
              })
            : control(),
          variant.controller === "input"
            ? h.div.class(c.row).children(
                h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => {
                    input.setValue("Grace")
                    return undefined
                  })
                  .children("Set"),
                h.button
                  .attr("type", "button")
                  .class(c.button)
                  .on("click", () => {
                    input.clear()
                    return undefined
                  })
                  .children("Clear value")
              )
            : null,
        ]
      }

      const form = h.form
        .class(c.form)
        .on("submit", ({ entries }) => {
          log(`submitted ${new URLSearchParams(entries as [string, string][])}`)
          return undefined
        })
        .children(
          ...fields(),
          h.div
            .class(c.row)
            .children(
              h.button
                .attr("type", "submit")
                .class(c.button)
                .children("Submit"),
              h.button.attr("type", "reset").class(c.button).children("Reset")
            )
        )
      return variant.place === "rtl"
        ? h.div.attr("dir", "rtl").children(form)
        : form
    },
  })
}

function mount(root: HTMLElement) {
  renderShell(root, (slot, variant, log) => {
    void mountEffect(card(variant, log), slot)
  })
}

export { mount }
