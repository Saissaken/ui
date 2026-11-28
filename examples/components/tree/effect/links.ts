import { UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, type TreeItemData } from "@ui-sdk/effect/tree"
import { Schema } from "effect"

const pages: TreeItemData[] = [
  {
    value: "getting-started",
    label: "Getting started",
    children: [
      { value: "introduction", label: "Introduction", href: "#introduction" },
      { value: "installation", label: "Installation", href: "#installation" },
    ],
  },
  {
    value: "components",
    label: "Components",
    children: [
      { value: "accordion", label: "Accordion", href: "#accordion" },
      { value: "dialog", label: "Dialog", href: "#dialog" },
      { value: "tree", label: "Tree", href: "#tree" },
    ],
  },
  { value: "changelog", label: "Changelog", href: "#changelog" },
]

const links = new Set(
  pages
    .flatMap((page) => [page, ...(page.children ?? [])])
    .filter((page) => page.href)
    .map((page) => page.value)
)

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
  Navigated: { value: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "tree",
  update: ($, message) =>
    Message.match(message, {
      Navigated: ({ value }) => $.set(value),
    }),
  view: (h, current) =>
    Tree(h, {
      props: {
        items: pages,
        mode: "none",
        current,
        onAction: (value, { event }) => {
          if (links.has(value)) {
            event?.preventDefault()
          }
        },
      },
      onEmit: (event) =>
        event._tag === "Action" && links.has(event.args[0])
          ? Message.Navigated({ value: event.args[0] })
          : undefined,
      view: (tree) => {
        const render = (
          list: TreeItemData[],
          parent: string | null
        ): View.Children<typeof Message.Type, never> =>
          list.map(({ value, label, children, href }) => {
            const content = [
              children
                ? tree.indicator(h.span, { value }).children(chevron(h))
                : null,
              label,
            ]
            return tree
              .item(h.div.key(value), {
                value,
                parent,
                branch: children !== undefined,
              })
              .children(
                href
                  ? tree
                      .label(h.a, { value })
                      .attr("href", href)
                      .children(...content)
                  : tree.label(h.span, { value }).children(...content),
                children && tree.present("group", { value })
                  ? tree
                      .group(h.div, { value })
                      .children(...render(children, value))
                  : null
              )
          })
        return tree
          .root(h.div)
          .attr("aria-label", "Docs")
          .children(...render(pages, null))
      },
    }),
})

export { Example }
