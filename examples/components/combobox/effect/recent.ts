import { Html } from "@effect/ui/html"
import { Combobox, type ListAnnouncement } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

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

const recentCountries = [
  {
    type: "group" as const,
    label: "Recent",
    items: [countries[9], countries[12], countries[15]],
  },
]

type Country = (typeof countries)[number]
type Entry = Country | (typeof recentCountries)[number]

const announcement = (change: ListAnnouncement) =>
  change.type === "results" ? `${change.count} countries match` : null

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
      props: { items: countries, emptyItems: recentCountries, announcement },
      view: (combobox) => {
        const country = (entry: Country, group?: string) => {
          const indicator = { item: entry.value }
          return combobox
            .item(h.div.key(entry.value), {
              value: entry.value,
              label: entry.label,
              ...(group && { group }),
            })
            .children(
              combobox
                .itemText(h.span, { id: entry.value, text: entry.label })
                .children(
                  ...combobox
                    .stateOf("item-text", {
                      id: entry.value,
                      text: entry.label,
                    })
                    .segments.map((segment, index) =>
                      segment.match
                        ? h.mark.key(String(index)).children(segment.text)
                        : segment.text
                    )
                ),
              combobox.present("item-indicator", indicator)
                ? combobox.itemIndicator(h.span, indicator).children(check(h))
                : null
            )
        }
        return contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Country"),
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
                  ...(combobox.stateOf("list").items as Entry[]).map(
                    (entry) => {
                      if (!("items" in entry)) {
                        return country(entry)
                      }
                      const id = `group-${entry.label}`
                      return combobox
                        .group(h.div.key(id), { id })
                        .children(
                          combobox
                            .groupLabel(h.div, { id, group: id })
                            .children(entry.label),
                          ...entry.items.map((item) => country(item, id))
                        )
                    }
                  )
                )
              )
            : null
        )
      },
    }),
})

export { Example }
