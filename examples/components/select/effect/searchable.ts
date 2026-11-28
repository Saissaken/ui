import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { type ListAnnouncement, Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const countries = [
  { value: "ar", label: "Argentina", code: "+54" },
  { value: "au", label: "Australia", code: "+61" },
  { value: "at", label: "Austria", code: "+43" },
  { value: "be", label: "Belgium", code: "+32" },
  { value: "br", label: "Brazil", code: "+55" },
  { value: "ca", label: "Canada", code: "+1" },
  { value: "cl", label: "Chile", code: "+56" },
  { value: "cn", label: "China", code: "+86" },
  { value: "dk", label: "Denmark", code: "+45" },
  { value: "fi", label: "Finland", code: "+358" },
  { value: "fr", label: "France", code: "+33" },
  { value: "de", label: "Germany", code: "+49" },
  { value: "gr", label: "Greece", code: "+30" },
  { value: "in", label: "India", code: "+91" },
  { value: "ie", label: "Ireland", code: "+353" },
  { value: "it", label: "Italy", code: "+39" },
  { value: "jp", label: "Japan", code: "+81" },
  { value: "mx", label: "Mexico", code: "+52" },
  { value: "nl", label: "Netherlands", code: "+31" },
  { value: "no", label: "Norway", code: "+47" },
  { value: "pt", label: "Portugal", code: "+351" },
  { value: "es", label: "Spain", code: "+34" },
  { value: "se", label: "Sweden", code: "+46" },
  { value: "ch", label: "Switzerland", code: "+41" },
]

const popularCountries = [
  {
    type: "group" as const,
    label: "Popular",
    items: [countries[5], countries[11], countries[16]],
  },
]

type Country = (typeof countries)[number]
type Entry = Country | (typeof popularCountries)[number]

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

const announcement = (change: ListAnnouncement) =>
  change.type === "results"
    ? `${change.count} ${change.count === 1 ? "country" : "countries"} found`
    : null

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Country"),
          Select(h, {
            props: {
              items: countries,
              emptyItems: popularCountries,
              placeholder: "Select a country",
              filter: "contains",
              announcement,
            },
            view: (select) => {
              const value = select.stateOf("value")
              const country = (entry: Country, group?: string) => {
                const text = { id: entry.value, text: entry.label }
                const indicator = { item: entry.value }
                return select
                  .item(h.div.key(entry.value), {
                    value: entry.value,
                    label: entry.label,
                    ...(group && { group }),
                  })
                  .children(
                    select
                      .itemText(h.span, text)
                      .children(
                        ...select
                          .stateOf("item-text", text)
                          .segments.map(({ text, match }, index) =>
                            match
                              ? h.mark.key(String(index)).children(text)
                              : text
                          )
                      ),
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
                        value.placeholder ? "Select a country" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      select.input(h.input).attrs({
                        "aria-label": "Search countries",
                        placeholder: "Search countries…",
                      }),
                      select.present("empty")
                        ? select
                            .empty(h.div)
                            .children(
                              select.stateOf("empty").empty
                                ? "No countries found."
                                : null
                            )
                        : null,
                      select.list(h.div).children(
                        ...(select.stateOf("list").items as Entry[]).map(
                          (entry) => {
                            if (!("items" in entry)) {
                              return country(entry)
                            }
                            const id = `group-${entry.label}`
                            return select
                              .group(h.div.key(id), { id })
                              .children(
                                select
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
          })
        ),
    }),
})

export { Example }
