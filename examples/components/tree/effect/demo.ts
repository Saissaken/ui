import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

type Node = { value: string; label: string; children?: Node[] }

const files: Node[] = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [{ value: "app/settings/page.tsx", label: "page.tsx" }],
      },
    ],
  },
  {
    value: "components",
    label: "components",
    children: [
      { value: "components/button.tsx", label: "button.tsx" },
      { value: "components/card.tsx", label: "card.tsx" },
    ],
  },
  { value: "components.json", label: "components.json" },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
]

const icon = <M>(h: Html.H<M>, ...paths: string[]) =>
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
    .children(...paths.map((d) => h.path.attr("d", d)))

const chevronRight = "m9 18 6-6-6-6"
const folder =
  "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
const folderOpen =
  "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"
const file = [
  "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
  "M14 2v5a1 1 0 0 0 1 1h5",
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tree(h, {
      props: { defaultExpanded: ["app"], defaultValue: "app/page.tsx" },
      view: (tree) => {
        const render = (
          list: Node[],
          parent: string | null
        ): View.Children<never, never> =>
          list.map(({ value, label, children }) =>
            tree
              .item(h.div.key(value), {
                value,
                parent,
                branch: children !== undefined,
              })
              .children(
                tree
                  .label(h.span, { value })
                  .children(
                    ...(children
                      ? [
                          tree
                            .indicator(h.span, { value })
                            .children(icon(h, chevronRight)),
                          icon(h, folder),
                          icon(h, folderOpen),
                        ]
                      : [icon(h, ...file)]),
                    h.span.children(label)
                  ),
                children && tree.present("group", { value })
                  ? tree
                      .group(h.div, { value })
                      .children(...render(children, value))
                  : null
              )
          )
        return tree
          .root(h.div)
          .attr("aria-label", "Files")
          .children(...render(files, null))
      },
    }),
})

export { Example }
