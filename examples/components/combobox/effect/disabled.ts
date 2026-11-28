import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...(["disabled", "readOnly", "item"] as const).map((variant) =>
        Combobox(h, {
          key: variant,
          props: {
            defaultValue: variant === "item" ? null : "fr",
            itemToLabel: countryLabel,
            disabled: variant === "disabled",
            readOnly: variant === "readOnly",
          },
          view: (combobox) =>
            contents(h).children(
              h.div
                .attr("data-slot", "stack")
                .children(
                  combobox
                    .label(h.label)
                    .children(
                      variant === "disabled"
                        ? "Billing country"
                        : variant === "readOnly"
                          ? "Shipping from"
                          : "Shipping to"
                    ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      combobox
                        .input(h.input)
                        .attr("placeholder", "Search countries…"),
                      combobox
                        .trigger(h.button)
                        .attr("aria-label", "Show countries")
                        .children(chevron(h))
                    )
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
                            disabled: country.value === "dk",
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
                : null
            ),
        })
      )
    ),
})

export { Example }
