import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const recent = ["react hooks", "tailwind grid", "web components", "vue v-model"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Autocomplete(h, {
      props: { openOnFocus: true },
      view: (autocomplete) =>
        contents(h).children(
          autocomplete
            .input(h.input)
            .attrs({ "aria-label": "Search", placeholder: "Search…" }),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty ? "No results." : null
                  ),
                autocomplete.list(h.div).children(
                  autocomplete.group(h.div, { id: "recent" }).children(
                    autocomplete
                      .groupLabel(h.div, { id: "recent", group: "recent" })
                      .children("Recent searches"),
                    ...recent.map((search) =>
                      autocomplete
                        .item(h.div.key(search), {
                          value: search,
                          group: "recent",
                        })
                        .children(search)
                    )
                  )
                )
              )
            : null
        ),
    }),
})

export { Example }
