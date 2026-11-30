import { Html } from "@effect/ui/html"
import { Combobox, comboboxChips } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const ComboboxWithChips = Combobox.with(comboboxChips)

const labels = [
  "Bug",
  "Feature",
  "Documentation",
  "Design",
  "Performance",
  "Security",
  "Testing",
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
        maxSelected: 3,
        defaultValue: ["Bug", "Design"],
      },
      view: (combobox) =>
        contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Labels (up to 3)"),
            combobox.chips(h.div).children(
              ...(combobox.stateOf("value").value as string[]).map((label) => {
                const chip = { value: label }
                return combobox
                  .chip(h.span.key(label), chip)
                  .children(
                    label,
                    combobox
                      .chipRemove(h.button, chip)
                      .attr("aria-label", `Remove ${label}`)
                      .children(remove(h))
                  )
              }),
              combobox.input(h.input).attr("placeholder", "Add labels…")
            )
          ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.list(h.div).children(
                  ...labels.map((label) => {
                    const item = { value: label }
                    const indicator = { item: label }
                    return combobox
                      .item(h.div.key(label), item)
                      .children(
                        label,
                        combobox.stateOf("item", item).maxReached
                          ? h.span
                              .attr("data-slot", "hint")
                              .children("Limit reached")
                          : null,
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
    }),
})

export { Example }
