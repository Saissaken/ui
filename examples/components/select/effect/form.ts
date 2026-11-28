import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select, type SelectOptions } from "@ui-sdk/effect/select"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const countries = [
  { value: "au", label: "Australia" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "jp", label: "Japan" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
]

const topics = ["Design", "Engineering", "Marketing", "Research", "Sales"]

const frequencies = ["Daily", "Weekly", "Monthly"]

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

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

const selectField = <M>(
  h: Html.H<M>,
  label: string,
  options: SelectOptions<string>,
  entries: ReadonlyArray<{ value: string; label: string }>
) =>
  Field(h, {
    key: label,
    view: (field) =>
      field.root(h.div).children(
        field.label(h.label).children(label),
        Select(h, {
          props: { ...options, items: [...entries] },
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
                        ? (select.state.placeholder ?? null)
                        : value.label
                    ),
                  chevron(h)
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...entries.map((entry) => {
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
                    })
                  )
                : null,
              select.formInput(h.textarea),
              ...select.api.internal
                .serialized()
                .map((key) =>
                  select.valueInput(h.input.key(key), { id: key, value: key })
                )
            )
          },
        })
      ),
  })

const plain = (values: ReadonlyArray<string>) =>
  values.map((value) => ({ value, label: value }))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Submitted: ({ entries }) =>
        $.emit(
          log(
            `Submitted ${entries.map(([name, value]) => `${name}=${value}`).join("&")}`
          )
        ),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.form
        .attrs({ id: "select-newsletter", "data-slot": "stack" })
        .on("submit", ({ entries }) => Message.Submitted({ entries }))
        .children(
          selectField(
            h,
            "Country",
            {
              name: "country",
              autoComplete: "country",
              required: true,
              placeholder: "Select a country",
            },
            countries
          ),
          selectField(
            h,
            "Topics",
            { name: "topics", multiple: true, defaultValue: ["Design"] },
            plain(topics)
          )
        ),
      selectField(
        h,
        "Frequency",
        {
          name: "frequency",
          form: "select-newsletter",
          defaultValue: "Weekly",
        },
        plain(frequencies)
      ),
      h.div.attr("data-slot", "row").children(
        h.button
          .attrs({
            type: "submit",
            form: "select-newsletter",
            "data-variant": "solid",
          })
          .children("Save"),
        h.button
          .attrs({ type: "reset", form: "select-newsletter" })
          .children("Reset")
      )
    ),
})

export { Example }
