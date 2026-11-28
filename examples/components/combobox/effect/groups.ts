import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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
    Combobox(h, {
      view: (combobox) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Timezone"),
              h.div
                .attr("data-slot", "row")
                .children(
                  combobox.input(h.input).attr("placeholder", "Search cities…"),
                  combobox
                    .trigger(h.button)
                    .attr("aria-label", "Show timezones")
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
                          ? "No cities found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...timezones.flatMap((group, index) => {
                    const id = `group-${group.label}`
                    return [
                      index > 0
                        ? combobox.separator(h.div.key(`separator-${index}`))
                        : null,
                      combobox.group(h.div.key(id), { id }).children(
                        combobox
                          .groupLabel(h.div, { id, group: id })
                          .children(group.label),
                        ...group.items.map((entry) => {
                          const indicator = { item: entry.value }
                          return combobox
                            .item(h.div.key(entry.value), {
                              value: entry.value,
                              label: entry.label,
                              group: id,
                            })
                            .children(
                              entry.label,
                              combobox.present("item-indicator", indicator)
                                ? combobox
                                    .itemIndicator(h.span, indicator)
                                    .children(check(h))
                                : null
                            )
                        })
                      ),
                    ]
                  })
                )
              )
            : null
        ),
    }),
})

export { Example }
