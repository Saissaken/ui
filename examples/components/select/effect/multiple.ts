import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const languages = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "pt", label: "Portuguese" },
  { value: "es", label: "Spanish" },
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

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ message }) => $.emit(log(message)) }),
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Languages"),
          Select(h, {
            props: {
              items: languages,
              multiple: true,
              defaultValue: ["en", "ja"],
              placeholder: "Select languages",
            },
            onEmit: (event) =>
              event._tag === "ValueChange"
                ? Message.Logged({
                    message: `value: ${JSON.stringify(event.args[0])}`,
                  })
                : undefined,
            view: (select) => {
              const value = select.stateOf("value")
              const option = (entry: {
                value: string
                label: string
                disabled?: boolean
              }) => {
                const indicator = { item: entry.value }
                return select
                  .item(h.div.key(entry.value), { value: entry.value })
                  .children(
                    entry.label,
                    select.present("item-indicator", indicator)
                      ? select
                          .itemIndicator(h.span, indicator)
                          .children(check(h))
                      : null
                  )
              }

              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(
                        value.placeholder
                          ? "Select languages"
                          : value.labels.length > 2
                            ? `${value.labels[0]} and ${value.labels.length - 1} more`
                            : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(...languages.map(option))
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
