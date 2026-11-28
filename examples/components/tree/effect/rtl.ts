import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

const folders: TreeItemData[] = [
  {
    value: "documents",
    label: "المستندات",
    children: [
      { value: "reports", label: "التقارير" },
      { value: "invoices", label: "الفواتير" },
    ],
  },
  {
    value: "photos",
    label: "الصور",
    children: [
      { value: "trips", label: "الرحلات" },
      { value: "family", label: "العائلة" },
    ],
  },
  { value: "downloads", label: "التنزيلات" },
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
    h.div.attr("dir", "rtl").children(
      Tree(h, {
        props: { defaultExpanded: ["documents"] },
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
            .attr("aria-label", "الملفات")
            .children(...render(folders, null))
        },
      })
    ),
})

export { Example }
