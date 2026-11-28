import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const methods = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
]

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

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const missing = { match: "valueMissing" } as const

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) => {
        const shipping = entries.find(([name]) => name === "shipping")
        return $.emit(
          log(`Submitted shipping=${shipping ? shipping[1] : null}`)
        )
      },
    }),
  view: (h) =>
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          props: { name: "shipping" },
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Shipping method"),
              Select(h, {
                props: {
                  items: methods,
                  name: "shipping",
                  required: true,
                  placeholder: "Select a shipping method",
                },
                view: (select) => {
                  const value = select.stateOf("value")
                  return contents(h).children(
                    select
                      .trigger(field.control(h.button), { named: true })
                      .children(
                        select
                          .value(h.span)
                          .children(
                            value.placeholder
                              ? "Select a shipping method"
                              : value.label
                          ),
                        chevron(h)
                      ),
                    select.present("content")
                      ? select.content(h.div).children(
                          ...methods.map((method) => {
                            const indicator = { item: method.value }
                            return select
                              .item(h.div.key(method.value), {
                                value: method.value,
                              })
                              .children(
                                method.label,
                                select.present("item-indicator", indicator)
                                  ? select
                                      .itemIndicator(h.span, indicator)
                                      .children(check(h))
                                  : null
                              )
                          })
                        )
                      : null,
                    select.formInput(h.textarea)
                  )
                },
              }),
              field
                .description(h.p)
                .children("Express arrives in two business days."),
              field.present("error", missing)
                ? field
                    .error(h.div, missing)
                    .children("Choose a shipping method.")
                : null
            ),
        }),
        h.button
          .attrs({ type: "submit", "data-variant": "solid" })
          .children("Continue")
      ),
})

export { Example }
