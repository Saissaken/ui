import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const tags = [
  { value: "feature", label: "feature", keywords: ["enhancement", "request"] },
  { value: "fix", label: "fix", keywords: ["bug", "patch"] },
  { value: "docs", label: "docs", keywords: ["documentation", "readme"] },
  { value: "performance", label: "performance", keywords: ["speed", "slow"] },
  { value: "security", label: "security", keywords: ["vulnerability"] },
  { value: "refactor", label: "refactor", keywords: ["cleanup"] },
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
      props: { filter: "startsWith" },
      view: (autocomplete) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              autocomplete.label(h.label).children("Tag"),
              autocomplete.input(h.input).attr("placeholder", "Try “bug”")
            ),
          autocomplete.present("content")
            ? autocomplete.content(h.div).children(
                autocomplete
                  .empty(h.div)
                  .children(
                    autocomplete.stateOf("empty").empty
                      ? "No tags found."
                      : null
                  ),
                autocomplete.list(h.div).children(
                  ...tags.map((tag) =>
                    autocomplete
                      .item(h.div.key(tag.value), {
                        value: tag.value,
                        label: tag.label,
                        keywords: tag.keywords,
                      })
                      .children(
                        tag.label,
                        h.span
                          .attr("data-slot", "hint")
                          .children(tag.keywords[0])
                      )
                  )
                )
              )
            : null
        ),
    }),
})

export { Example }
