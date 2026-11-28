import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const countries = [
  { value: "ar", label: "Argentina", keywords: ["república argentina"] },
  { value: "au", label: "Australia" },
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

function fuzzy(item: { label: string }, query: string) {
  let at = 0
  for (const char of item.label.toLowerCase()) {
    if (char === query[at]?.toLowerCase()) {
      at++
    }
  }
  return at === query.length
}

const filters = {
  contains: "contains",
  startsWith: "startsWith",
  fuzzy,
} as const
const modes = [
  { value: "contains", label: "Contains" },
  { value: "startsWith", label: "Starts with" },
  { value: "fuzzy", label: "Fuzzy" },
]
const Mode = Schema.Literals(["contains", "startsWith", "fuzzy"])
type Mode = typeof Mode.Type

const Message = UiSchema.TaggedEnum({ ChangedMode: { mode: Mode } })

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
  model: Mode,
  message: Message,
}).make({
  init: () => "contains" as Mode,
  update: ($, message) =>
    Message.match(message, { ChangedMode: ({ mode }) => $.set(mode) }),
  view: (h, mode) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          key: "mode",
          props: { items: modes, value: mode },
          onEmit: (event) =>
            event._tag === "ValueChange" && event.args[0]
              ? Message.ChangedMode({ mode: event.args[0] as Mode })
              : undefined,
          view: (select) => {
            const value = select.stateOf("value")
            return contents(h).children(
              select.label(h.div).children("Filter"),
              select
                .trigger(h.button)
                .children(
                  select
                    .value(h.span)
                    .children(value.placeholder ? null : value.label),
                  chevron(h)
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...modes.map((option) => {
                      const indicator = { item: option.value }
                      return select
                        .item(h.div.key(option.value), { value: option.value })
                        .children(
                          option.label,
                          select.present("item-indicator", indicator)
                            ? select
                                .itemIndicator(h.span, indicator)
                                .children(check(h))
                            : null
                        )
                    })
                  )
                : null
            )
          },
        })
      ),
      Combobox(h, {
        key: "countries",
        props: { filter: filters[mode] },
        view: (combobox) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                combobox.label(h.label).children("Country"),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    combobox
                      .input(h.input)
                      .attr("placeholder", "Try “an”, “swd” or “deutschland”"),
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
                          keywords: country.keywords,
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
    ),
})

export { Example }
