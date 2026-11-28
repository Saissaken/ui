import { Command, UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, treeFromPaths, type TreeItemData } from "@ui-sdk/effect/tree"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const paths = [
  "src/index.ts",
  "src/lib/format.ts",
  "src/lib/parse.ts",
  "src/routes/home.tsx",
  "src/routes/about.tsx",
  "tests/",
  "package.json",
  "tsconfig.json",
]

const items = treeFromPaths(paths)
const files = new Set(paths.filter((path) => !path.endsWith("/")))

const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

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
const loaderCircle = "M21 12a9 9 0 1 1-6.219-8.56"

const Message = UiSchema.TaggedEnum({
  Acted: { value: Schema.String },
  Opened: { value: Schema.String },
})

const Open = Command.make(
  "Open",
  { args: { value: Schema.String } },
  ({ value }) => Effect.promise(wait).pipe(Effect.as(Message.Opened({ value })))
)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Acted: ({ value }) => $.run(Open.make({ value })),
      Opened: ({ value }) => $.emit(log(`Opened ${value}`)),
    }),
  view: (h) =>
    Tree(h, {
      props: {
        paths,
        defaultExpanded: ["src"],
        defaultValue: "src/index.ts",
        activation: "automatic",
        onAction: (value) => (files.has(value) ? wait() : undefined),
      },
      onEmit: (event) =>
        event._tag === "Action" && files.has(event.args[0])
          ? Message.Acted({ value: event.args[0] })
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
                      ? tree
                          .indicator(h.span, { value })
                          .children(icon(h, chevronRight))
                      : null,
                    h.span.children(label),
                    tree.stateOf("label", { value }).pending
                      ? icon(h, loaderCircle)
                      : null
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
          .attr("aria-label", "Project")
          .children(...render(items, null))
      },
    }),
})

export { Example }
