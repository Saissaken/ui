import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const items: TreeItemData[] = [
  {
    value: "frontend",
    label: "Frontend",
    children: [
      { value: "react", label: "React" },
      { value: "vue", label: "Vue" },
      { value: "svelte", label: "Svelte" },
    ],
  },
  {
    value: "backend",
    label: "Backend",
    children: [
      { value: "node", label: "Node" },
      {
        value: "databases",
        label: "Databases",
        children: [
          { value: "postgres", label: "Postgres" },
          { value: "sqlite", label: "SQLite" },
        ],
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

const Message = UiSchema.TaggedEnum({
  Checked: { checked: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Checked: ({ checked }) =>
        $.emit(log(`Checked ${checked.join(", ") || "nothing"}`)),
    }),
  view: (h) =>
    Tree(h, {
      props: {
        items,
        checkable: true,
        mode: "none",
        checkStrategy: "trunk",
        defaultChecked: ["react", "postgres"],
        defaultExpanded: ["frontend", "backend", "databases"],
      },
      onEmit: (event) =>
        event._tag === "CheckedChange"
          ? Message.Checked({ checked: event.args[0] })
          : undefined,
      view: (tree) => {
        const render = (
          list: TreeItemData[],
          parent: string | null
        ): View.Children<typeof Message.Type, never> =>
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
                    tree.checkbox(h.span, { value }),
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
          .attr("aria-label", "Stack")
          .children(...render(items, null))
      },
    }),
})

export { Example }
