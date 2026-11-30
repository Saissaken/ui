import { Html } from "@effect/ui/html"
import { selectAllKey } from "@ui-sdk/core/renderer"
import {
  Combobox,
  comboboxChips,
  comboboxSelectAll,
} from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const ComboboxWithChipsAndSelectAll = Combobox.with(
  comboboxChips,
  comboboxSelectAll
)

const timezones = [
  {
    label: "Americas",
    items: [
      { value: "America/New_York", label: "New York" },
      { value: "America/Chicago", label: "Chicago" },
      { value: "America/Denver", label: "Denver" },
      { value: "America/Los_Angeles", label: "Los Angeles" },
      { value: "America/Sao_Paulo", label: "São Paulo" },
    ],
  },
  {
    label: "Europe",
    items: [
      { value: "Europe/London", label: "London" },
      { value: "Europe/Paris", label: "Paris" },
      { value: "Europe/Berlin", label: "Berlin" },
      { value: "Europe/Madrid", label: "Madrid" },
    ],
  },
  {
    label: "Asia & Pacific",
    items: [
      { value: "Asia/Tokyo", label: "Tokyo" },
      { value: "Asia/Singapore", label: "Singapore" },
      { value: "Asia/Kolkata", label: "Kolkata" },
      { value: "Australia/Sydney", label: "Sydney" },
    ],
  },
]

const selectAll = { id: selectAllKey() }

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

const dash = <M>(h: Html.H<M>) => svg(h).children(h.path.attr("d", "M5 12h14"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ComboboxWithChipsAndSelectAll(h, {
      props: { multiple: true, defaultValue: ["Europe/Paris"] },
      view: (combobox) => {
        const value = combobox.stateOf("value")
        return contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Timezones"),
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
              combobox.input(h.input).attr("placeholder", "Add timezones…")
            )
          ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        combobox.stateOf("empty").empty
                          ? "No timezones found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  combobox.present("select-all", selectAll)
                    ? combobox
                        .selectAll(h.div.key(selectAll.id), selectAll)
                        .children(
                          h.span.children(check(h), dash(h)),
                          "Select all"
                        )
                    : null,
                  ...timezones.map((group) => {
                    const id = `group-${group.label}`
                    const groupAll = { id: selectAllKey(id) }
                    return combobox.group(h.div.key(id), { id }).children(
                      combobox
                        .groupLabel(h.div, { id, group: id })
                        .children(group.label),
                      combobox.present("select-all", groupAll)
                        ? combobox
                            .selectAll(h.div.key(groupAll.id), groupAll)
                            .children(
                              combobox.stateOf("select-all", groupAll).checked
                                ? `Clear ${group.label}`
                                : `Select all in ${group.label}`
                            )
                        : null,
                      ...group.items.map((zone) => {
                        const indicator = { item: zone.value }
                        return combobox
                          .item(h.div.key(zone.value), {
                            value: zone.value,
                            label: zone.label,
                            group: id,
                          })
                          .children(
                            h.span.children(
                              combobox.present("item-indicator", indicator)
                                ? combobox
                                    .itemIndicator(h.span, indicator)
                                    .children(check(h))
                                : null
                            ),
                            zone.label
                          )
                      })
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
