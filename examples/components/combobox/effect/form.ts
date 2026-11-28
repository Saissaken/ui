import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const countries = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "at", label: "Austria" },
  { value: "be", label: "Belgium" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "gr", label: "Greece" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
  { value: "ch", label: "Switzerland" },
]

const countryLabel = (value: string) =>
  countries.find((country) => country.value === value)?.label ?? value

const interests = ["Design", "Engineering", "Marketing", "Research", "Sales"]

const missing = { match: "valueMissing" } as const

const Entries = Schema.Array(Schema.Tuple([Schema.String, Schema.String]))

const Message = UiSchema.TaggedEnum({ Submitted: { entries: Entries } })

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
const remove = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.key("a").attr("d", "M18 6 6 18"),
    h.path.key("b").attr("d", "m6 6 12 12")
  )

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
    h.form
      .attr("data-slot", "stack")
      .on("submit", ({ entries }) => Message.Submitted({ entries }))
      .children(
        Field(h, {
          key: "country",
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Country"),
              Combobox(h, {
                props: {
                  name: "country",
                  required: true,
                  itemToLabel: countryLabel,
                },
                view: (combobox) =>
                  contents(h).children(
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        combobox
                          .input(field.control(h.input))
                          .attr("placeholder", "Search countries…"),
                        combobox
                          .trigger(h.button)
                          .attr("aria-label", "Show countries")
                          .children(chevron(h))
                      ),
                    combobox.present("content")
                      ? combobox.content(h.div).children(
                          combobox.present("empty")
                            ? combobox
                                .empty(h.div)
                                .children(
                                  combobox.stateOf("empty").empty
                                    ? "No countries found."
                                    : null
                                )
                            : null,
                          combobox.list(h.div).children(
                            ...countries.map((country) => {
                              const indicator = { item: country.value }
                              return combobox
                                .item(h.div.key(country.value), {
                                  value: country.value,
                                  label: country.label,
                                })
                                .children(
                                  country.label,
                                  combobox.present("item-indicator", indicator)
                                    ? combobox
                                        .itemIndicator(h.span, indicator)
                                        .children(check(h))
                                    : null
                                )
                            })
                          )
                        )
                      : null,
                    combobox.formInput(h.textarea)
                  ),
              }),
              field.description(h.p).children("Where we ship your order."),
              h.div.children(
                field.present("error", missing)
                  ? field.error(h.div, missing).children("Choose a country.")
                  : null
              )
            ),
        }),
        Field(h, {
          key: "interests",
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Interests"),
              Combobox(h, {
                props: {
                  name: "interests",
                  multiple: true,
                  defaultValue: ["Design"],
                },
                view: (combobox) =>
                  contents(h).children(
                    combobox.chips(h.div).children(
                      ...(combobox.stateOf("value").value as string[]).map(
                        (interest) => {
                          const chip = { value: interest }
                          return combobox
                            .chip(h.span.key(interest), chip)
                            .children(
                              interest,
                              combobox
                                .chipRemove(h.button, chip)
                                .attr("aria-label", `Remove ${interest}`)
                                .children(remove(h))
                            )
                        }
                      ),
                      combobox
                        .input(field.control(h.input))
                        .attr("placeholder", "Add interests…")
                    ),
                    combobox.present("content")
                      ? combobox.content(h.div).children(
                          combobox.list(h.div).children(
                            ...interests.map((interest) => {
                              const indicator = { item: interest }
                              return combobox
                                .item(h.div.key(interest), { value: interest })
                                .children(
                                  interest,
                                  combobox.present("item-indicator", indicator)
                                    ? combobox
                                        .itemIndicator(h.span, indicator)
                                        .children(check(h))
                                    : null
                                )
                            })
                          )
                        )
                      : null,
                    combobox.formInput(h.textarea),
                    ...combobox.api.internal.serialized().map((key) =>
                      combobox.valueInput(h.input.key(key), {
                        id: key,
                        value: key,
                      })
                    )
                  ),
              })
            ),
        }),
        h.div
          .attr("data-slot", "row")
          .children(
            h.button.attr("type", "submit").children("Submit"),
            h.button.attr("type", "reset").children("Reset")
          )
      ),
})

export { Example }
