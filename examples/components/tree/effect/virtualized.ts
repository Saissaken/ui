import { Command as EffectCommand, Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tree, visibleTreeRows, type TreeItemData } from "@ui-sdk/effect/tree"
import { Effect, Option, Schema } from "effect"

const items: TreeItemData[] = Array.from({ length: 100 }, (_, folder) => ({
  value: `folder-${folder + 1}`,
  label: `Folder ${folder + 1}`,
  children: Array.from({ length: 100 }, (_, file) => ({
    value: `folder-${folder + 1}/file-${file + 1}`,
    label: `File ${file + 1}.txt`,
  })),
}))

const row = 32
const height = 288

const Scroller = Html.ref("Scroller", "div")

const KeepInView = EffectCommand.make(
  "KeepInView",
  { args: { index: Schema.Number } },
  ({ index }) =>
    Effect.gen(function* () {
      const refs = yield* Renderer.Refs
      const found = yield* refs.lookup(Scroller)
      if (Option.isNone(found)) {
        return Message.Scrolled({ top: 0 })
      }
      const el = found.value
      const top = index * row
      if (top < el.scrollTop) {
        el.scrollTop = top
      } else if (top + row > el.scrollTop + el.clientHeight - 10) {
        el.scrollTop = top + row - el.clientHeight + 10
      }
      return Message.Scrolled({ top: el.scrollTop })
    })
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
  Expanded: { expanded: Schema.Array(Schema.String) },
  Highlighted: { index: Schema.Number },
  Scrolled: { top: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    expanded: Schema.Array(Schema.String),
    scrollTop: Schema.Number,
  }),
  message: Message,
}).make({
  init: () => ({ expanded: ["folder-1"], scrollTop: 0 }),
  update: ($, message) =>
    Message.match(message, {
      Expanded: ({ expanded }) => $.evolve({ expanded: () => expanded }),
      Highlighted: ({ index }) => $.run(KeepInView.make({ index })),
      Scrolled: ({ top }) => $.evolve({ scrollTop: () => top }),
    }),
  view: (h, { expanded, scrollTop }) => {
    const rows = visibleTreeRows(items, expanded)
    const start = Math.max(0, Math.floor(scrollTop / row) - 4)
    const end = Math.min(rows.length, Math.ceil((scrollTop + height) / row) + 4)
    return h.div
      .attr("data-slot", "scroll")
      .ref(Scroller)
      .on("scroll", ({ top }) => Message.Scrolled({ top }))
      .children(
        Tree(h, {
          props: { items, expanded: [...expanded] },
          onEmit: (event) => {
            switch (event._tag) {
              case "ExpandedChange":
                return Message.Expanded({ expanded: event.args[0] })
              case "Highlight":
                return Message.Highlighted({ index: event.args[1].index })
              default:
                return undefined
            }
          },
          view: (tree) =>
            tree
              .root(h.div)
              .attr("aria-label", "Archive")
              .style({ height: `${rows.length * row}px` })
              .children(
                ...rows.slice(start, end).map(({ item, parent, index }) =>
                  tree
                    .item(h.div.key(item.value), {
                      value: item.value,
                      parent,
                      branch: item.children !== undefined,
                    })
                    .style({ top: `${index * row}px` })
                    .children(
                      tree
                        .label(h.span, { value: item.value })
                        .children(
                          item.children
                            ? tree
                                .indicator(h.span, { value: item.value })
                                .children(chevron(h))
                            : null,
                          item.label
                        )
                    )
                )
              ),
        })
      )
  },
})

export { Example }
