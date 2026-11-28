import { Html } from "@effect/ui/html"
import { Toggle, ToggleGroup } from "@ui-sdk/effect/toggle"
import { Schema } from "effect"

const icon = <M>(h: Html.H<M>, ...paths: ReadonlyArray<string>) =>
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
    .children(...paths.map((d) => h.path.key(d).attr("d", d)))

const alignments = [
  {
    value: "start",
    label: "Align start",
    paths: ["M21 5H3", "M15 12H3", "M17 19H3"],
    mirror: true,
  },
  {
    value: "center",
    label: "Align center",
    paths: ["M21 5H3", "M17 12H7", "M19 19H5"],
    mirror: false,
  },
  {
    value: "end",
    label: "Align end",
    paths: ["M21 5H3", "M21 12H9", "M21 19H7"],
    mirror: true,
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ToggleGroup(h, {
      props: { defaultValue: ["start"], deselectable: false },
      view: (group) =>
        group
          .group(h.div)
          .attr("aria-label", "Text alignment")
          .children(
            ...alignments.map((item) =>
              Toggle(h, {
                key: item.value,
                props: { group: () => group.api, value: item.value },
                view: (toggle) =>
                  toggle
                    .root(h.button)
                    .attr("aria-label", item.label)
                    .children(
                      toggle
                        .icon(h.span, { mirror: item.mirror })
                        .children(icon(h, ...item.paths))
                    ),
              })
            )
          ),
    }),
})

export { Example }
