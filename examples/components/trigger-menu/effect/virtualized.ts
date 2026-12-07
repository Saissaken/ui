import { Command as EffectCommand, Renderer, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Effect, Option, Schema } from "effect"

const issues = Array.from({ length: 10_000 }, (_, index) => ({
  value: `issue-${index + 1}`,
  label: `Issue ${index + 1}`,
}))

const triggers = [{ char: "#", items: issues }]

const row = 32
const height = 256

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
      const top = index * row
      if (top < el.scrollTop) {
        el.scrollTop = top
      } else if (top + row > el.scrollTop + el.clientHeight) {
        el.scrollTop = top + row - el.clientHeight
      }
    })
)

const Message = UiSchema.TaggedEnum({
  Opened: {},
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
      Opened: () => $.set(0),
      Highlighted: ({ index }) =>
        index < 0
          ? $.model
          : $.run(KeepInView.make({ index }).pipe(EffectCommand.asNoop)),
      Scrolled: ({ top }) => $.set(top),
    }),
  view: (h, scrollTop) =>
    TriggerMenu(h, {
      props: { triggers },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? event.args[0]
            ? Message.Opened()
            : undefined
          : event._tag === "Highlight"
            ? Message.Highlighted({ index: event.args[1].index })
            : undefined,
      view: (menu) => {
        const items = menu.stateOf("list").items as TriggerMenuDataItem[]
        const start = Math.max(0, Math.floor(scrollTop / row) - 4)
        const end = Math.min(
          items.length,
          Math.ceil((scrollTop + height) / row) + 4
        )
        return contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field
                .root(h.div)
                .children(
                  field.label(h.label).children("Message"),
                  menu
                    .input(field.control(h.textarea))
                    .attr("placeholder", "Type # to link an issue…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                h.div
                  .ref(Scroller)
                  .on("scroll", ({ top }) => Message.Scrolled({ top }))
                  .children(
                    menu.list(h.div).children(
                      h.div
                        .style({ height: `${items.length * row}px` })
                        .children(
                          ...items.slice(start, end).map((item, offset) =>
                            menu
                              .item(h.div.key(item.value), {
                                value: item.value,
                                label: item.label,
                                index: start + offset,
                              })
                              .style({
                                top: `${(start + offset) * row}px`,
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
    }),
})

export { Example }
