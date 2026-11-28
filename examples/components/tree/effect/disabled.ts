import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Switch } from "@ui-sdk/effect/switch"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

const items: TreeItemData[] = [
  {
    value: "plans",
    label: "Plans",
    children: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "enterprise", label: "Enterprise", disabled: true },
    ],
  },
  {
    value: "legacy",
    label: "Legacy plans",
    disabled: true,
    children: [{ value: "starter", label: "Starter" }],
  },
  { value: "custom", label: "Custom" },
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
  Toggled: { focusable: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => true,
  update: ($, message) =>
    Message.match(message, {
      Toggled: ({ focusable }) => $.set(focusable),
    }),
  view: (h, focusable) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Switch(h, {
          key: "focusable",
          props: { checked: focusable },
          onEmit: {
            CheckedChange: ({ args: [checked] }) =>
              Message.Toggled({ focusable: checked }),
          },
          view: (control) =>
            h.label
              .attr("data-slot", "label")
              .children(
                control.root(h.button).children(control.thumb(h.span)),
                control.input(h.input),
                "Focusable when disabled"
              ),
        })
      ),
      Tree(h, {
        key: "plans",
        props: {
          items,
          defaultExpanded: ["plans"],
          focusableWhenDisabled: focusable,
        },
        view: (tree) => {
          const render = (
            list: TreeItemData[],
            parent: string | null
          ): View.Children<typeof Message.Type, never> =>
            list.map(({ value, label, children, disabled }) =>
              tree
                .item(h.div.key(value), {
                  value,
                  parent,
                  branch: children !== undefined,
                  disabled,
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
            .attr("aria-label", "Plans")
            .children(...render(items, null))
        },
      })
    ),
})

export { Example }
