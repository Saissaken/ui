import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Schema } from "effect"

const pages = ["Composition", "Installation", "Styling"]

const enter = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(
      h.path.attr("d", "M20 4v7a4 4 0 0 1-4 4H4"),
      h.path.attr("d", "m9 10-5 5 5 5")
    )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Command(h, {
      view: (command) =>
        command.root(h.div).children(
          command.input(h.input).attrs({
            "aria-label": "Search docs",
            placeholder: "Search docs…",
          }),
          command.list(h.div).children(
            ...pages.map((page) => {
              const text = { id: page, text: page }
              return command
                .item(h.a.key(page), { value: page })
                .attr("href", `#${page.toLowerCase()}`)
                .children(
                  command
                    .itemText(h.span, text)
                    .children(
                      ...command
                        .stateOf("item-text", text)
                        .segments.map((segment, index) =>
                          segment.match
                            ? h.strong.key(String(index)).children(segment.text)
                            : segment.text
                        )
                    ),
                  command.stateOf("item", { value: page }).highlighted
                    ? enter(h)
                    : null
                )
            })
          )
        ),
    }),
})

export { Example }
