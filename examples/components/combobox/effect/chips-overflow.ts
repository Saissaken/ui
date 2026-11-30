import { Html } from "@effect/ui/html"
import { Combobox, comboboxChips } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const ComboboxWithChips = Combobox.with(comboboxChips)

const countries = [
  { value: "ar", label: "Argentina", keywords: ["república argentina"] },
  { value: "au", label: "Australia", keywords: ["oz"] },
  { value: "at", label: "Austria", keywords: ["österreich"] },
  { value: "be", label: "Belgium", keywords: ["belgië", "belgique"] },
  { value: "br", label: "Brazil", keywords: ["brasil"] },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "dk", label: "Denmark", keywords: ["danmark"] },
  { value: "fi", label: "Finland", keywords: ["suomi"] },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany", keywords: ["deutschland"] },
  { value: "gr", label: "Greece", keywords: ["hellas", "ελλάδα"] },
  { value: "jp", label: "Japan", keywords: ["nippon", "日本"] },
  { value: "nl", label: "Netherlands", keywords: ["holland", "nederland"] },
  { value: "es", label: "Spain", keywords: ["españa"] },
  { value: "se", label: "Sweden", keywords: ["sverige"] },
  {
    value: "ch",
    label: "Switzerland",
    keywords: ["schweiz", "suisse", "svizzera"],
  },
]

const countryLabel = (value: string) =>
  countries.find((country) => country.value === value)?.label ?? value

const summary = {
  maxLabels: 2,
  getMoreLabel: (count: number) => `${count} more`,
}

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
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ComboboxWithChips(h, {
      props: {
        multiple: true,
        defaultValue: ["fr", "jp", "se", "de", "ch"],
        itemToLabel: countryLabel,
      },
      view: (combobox) => {
        const value = combobox.stateOf("value")
        const overflow = combobox.stateOf("chips-overflow")
        return contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Countries"),
            combobox.chips(h.div).children(
              ...(value.value as string[]).map((chip, index) => {
                const props = { value: chip }
                return combobox
                  .chip(h.span.key(chip), props)
                  .children(
                    value.labels[index],
                    combobox
                      .chipRemove(h.button, props)
                      .attr("aria-label", `Remove ${value.labels[index]}`)
                      .children(remove(h))
                  )
              }),
              combobox
                .chipsOverflow(h.span)
                .attr("title", overflow.labels.join(", "))
                .children(`+${overflow.count}`),
              combobox.input(h.input).attr("placeholder", "Add…")
            ),
            h.p
              .attr("data-slot", "hint")
              .children(combobox.stateOf("value", summary).label)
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
            : null
        )
      },
    }),
})

export { Example }
