import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const items: TreeItemData[] = [
  {
    value: "inbox",
    label: "Inbox",
    children: [
      { value: "updates", label: "Updates" },
      { value: "forums", label: "Forums" },
      { value: "promotions", label: "Promotions" },
    ],
  },
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "website", label: "Website" },
      { value: "mobile", label: "Mobile app" },
    ],
  },
  { value: "archive", label: "Archive" },
  { value: "trash", label: "Trash" },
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
  Selected: { value: Schema.Array(Schema.String) },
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
      Selected: ({ value }) =>
        $.emit(log(`${value.length} selected: ${value.join(", ")}`)),
    }),
  view: (h) =>
    Tree(h, {
      props: {
        items,
        mode: "multiple",
        defaultValue: ["updates", "website"],
        expandOnPress: false,
        defaultExpanded: ["inbox", "projects"],
      },
      onEmit: (event) =>
        event._tag === "ValueChange" && Array.isArray(event.args[0])
          ? Message.Selected({ value: event.args[0] })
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
          .attr("aria-label", "Folders")
          .children(...render(items, null))
      },
    }),
})

export { Example }
