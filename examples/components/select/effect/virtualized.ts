import { Command as EffectCommand, Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Option, Schema } from "effect"

const manyItems = Array.from({ length: 10_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

function visibleRows(
  scrollTop: number,
  height: number,
  count: number,
  row: number
) {
  const start = Math.max(0, Math.floor(scrollTop / row) - 4)
  const end = Math.min(count, Math.ceil((scrollTop + height) / row) + 4)
  return { start, end }
}

function scrollForRow(
  index: number,
  scrollTop: number,
  height: number,
  row: number
) {
  const top = index * row
  if (top < scrollTop) {
    return top
  }
  if (top + row > scrollTop + height) {
    return top + row - height
  }
  return scrollTop
}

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
        return
      }
      const el = found.value
      el.scrollTop = scrollForRow(index, el.scrollTop, el.clientHeight, row)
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Message = UiSchema.TaggedEnum({
  Highlighted: { index: Schema.Number },
  Scrolled: { top: Schema.Number },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => 0,
  update: ($, message) =>
    Message.match(message, {
      Highlighted: ({ index }) =>
        index < 0
          ? $.model
          : $.run(KeepInView.make({ index }).pipe(EffectCommand.asNoop)),
      Scrolled: ({ top }) => $.set(top),
    }),
  view: (h, scrollTop) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Item"),
          Select(h, {
            props: { items: manyItems, placeholder: "Select an item" },
            onEmit: (event) =>
              event._tag === "Highlight"
                ? Message.Highlighted({ index: event.args[1].index })
                : undefined,
            view: (select) => {
              const value = select.stateOf("value")
              const items = select.stateOf("list").items as typeof manyItems
              const rows = visibleRows(scrollTop, height, items.length, row)
              return contents(h).children(
                select
                  .trigger(field.control(h.button), { named: true })
                  .children(
                    select
                      .value(h.span)
                      .children(
                        value.placeholder ? "Select an item" : value.label
                      ),
                    chevron(h)
                  ),
                select.present("content")
                  ? select.content(h.div).children(
                      h.div
                        .ref(Scroller)
                        .style({ height: `${height}px` })
                        .on("scroll", ({ top }) => Message.Scrolled({ top }))
                        .children(
                          select.list(h.div).children(
                            h.div
                              .style({ height: `${items.length * row}px` })
                              .children(
                                ...items
                                  .slice(rows.start, rows.end)
                                  .map((item, offset) =>
                                    select
                                      .item(h.div.key(item.value), {
                                        value: item.value,
                                        label: item.label,
                                        index: rows.start + offset,
                                      })
                                      .style({
                                        top: `${(rows.start + offset) * row}px`,
                                        height: `${row}px`,
                                      })
                                      .children(item.label)
                                  )
                              )
                          )
                        )
                    )
                  : null
              )
            },
          })
        ),
    }),
})

export { Example }
