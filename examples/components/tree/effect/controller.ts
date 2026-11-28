import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  createTreeController,
  Tree,
  type TreeItemData,
} from "@ui-sdk/effect/tree"
import { Schema } from "effect"

const sections: TreeItemData[] = [
  {
    value: "account",
    label: "Account",
    children: [
      { value: "profile", label: "Profile" },
      {
        value: "security",
        label: "Security",
        children: [
          { value: "password", label: "Password" },
          { value: "two-factor", label: "Two-factor authentication" },
        ],
      },
    ],
  },
  {
    value: "workspace",
    label: "Workspace",
    children: [
      { value: "members", label: "Members" },
      { value: "billing", label: "Billing" },
    ],
  },
]

const settings = createTreeController()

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
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            settings.expandAll()
            return undefined
          })
          .children("Expand All"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            settings.collapseAll()
            return undefined
          })
          .children("Collapse All"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            settings.setValue("two-factor")
            settings.reveal("two-factor")
            return undefined
          })
          .children("Find Two-Factor")
      ),
      Tree(h, {
        props: { items: sections, controller: settings },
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
            .attr("aria-label", "Settings")
            .children(...render(sections, null))
        },
      })
    ),
})

export { Example }
