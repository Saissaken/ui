import { Html } from "@effect/ui/html"
import { Autocomplete, type ListData } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const recent = ["react hooks", "tailwind grid", "web components", "vue v-model"]
const topics = [
  ...recent,
  "react server components",
  "tailwind colors",
  "vue router",
]
const recentSearches: ListData<string> = [
  { type: "group", label: "Recent searches", items: recent },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Autocomplete(h, {
      props: {
        items: topics,
        emptyItems: recentSearches,
        openOnFocus: true,
        announcement: (change) =>
          change.type === "results"
            ? `${change.count} ${change.count === 1 ? "topic" : "topics"}`
            : null,
      },
      view: (autocomplete) => {
        const item = (topic: string, group?: string) => {
          const text = { id: topic, text: topic }
          return autocomplete
            .item(h.div.key(topic), { value: topic, group })
            .children(
              autocomplete
                .itemText(h.span, text)
                .children(
                  ...autocomplete
                    .stateOf("item-text", text)
                    .segments.map((segment, index) =>
                      segment.match
                        ? h.mark.key(String(index)).children(segment.text)
                        : segment.text
                    )
                )
            )
        }
        return contents(h).children(
          autocomplete.input(h.input).attrs({
            type: "search",
            "aria-label": "Search docs",
            placeholder: "Search docs…",
          }),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty
                      ? "No topics found."
                      : null
                  ),
                autocomplete.list(h.div).children(
                  ...autocomplete.stateOf("list").items.map((entry) => {
                    if (typeof entry === "string") {
                      return item(entry)
                    }
                    if ("value" in entry) {
                      return item(entry.value)
                    }
                    if (entry.type === "separator") {
                      return null
                    }
                    const id = `group-${entry.label}`
                    return autocomplete
                      .group(h.div.key(id), { id })
                      .children(
                        autocomplete
                          .groupLabel(h.div, { id, group: id })
                          .children(entry.label),
                        ...entry.items.map((topic) =>
                          item(
                            typeof topic === "string" ? topic : topic.value,
                            id
                          )
                        )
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
