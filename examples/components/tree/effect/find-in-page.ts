import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

const items: TreeItemData[] = [
  {
    value: "planets",
    label: "Planets",
    children: [
      { value: "mercury", label: "Mercury" },
      { value: "venus", label: "Venus" },
      {
        value: "earth",
        label: "Earth",
        children: [{ value: "moon", label: "The Moon" }],
      },
      {
        value: "mars",
        label: "Mars",
        children: [
          { value: "phobos", label: "Phobos" },
          { value: "deimos", label: "Deimos" },
        ],
      },
    ],
  },
  {
    value: "dwarf-planets",
    label: "Dwarf planets",
    children: [
      { value: "ceres", label: "Ceres" },
      {
        value: "pluto",
        label: "Pluto",
        children: [{ value: "charon", label: "Charon" }],
      },
    ],
  },
]

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m9 18 6-6-6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tree(h, {
      props: { items, hiddenUntilFound: true },
      view: (tree) => {
        const render = (
          list: TreeItemData[],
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
                    children
                      ? tree.indicator(h.span, { value }).children(chevron(h))
                      : null,
                    label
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
          .attr("aria-label", "Solar system")
          .children(...render(items, null))
      },
    }),
})

export { Example }
