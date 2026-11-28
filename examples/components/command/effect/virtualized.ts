import { Command as EffectCommand, Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Effect, Option, Schema } from "effect"

const commands = Array.from({ length: 10_000 }, (_, index) => ({
  value: `command-${index + 1}`,
  label: `Command ${index + 1}`,
}))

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
    Command(h, {
      props: { items: commands },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Highlighted({ index: event.args[1].index })
          : undefined,
      view: (command) => {
        const items = command.stateOf("list").items as typeof commands
        const start = Math.max(0, Math.floor(scrollTop / row) - 4)
        const end = Math.min(
          items.length,
          Math.ceil((scrollTop + height) / row) + 4
        )
        return command.root(h.div).children(
          command.input(h.input).attrs({
            "aria-label": "Search 10,000 commands",
            placeholder: "Search 10,000 commands…",
          }),
          h.div
            .ref(Scroller)
            .on("scroll", ({ top }) => Message.Scrolled({ top }))
            .children(
              command.list(h.div).children(
                h.div.style({ height: `${items.length * row}px` }).children(
                  ...items.slice(start, end).map((item, offset) =>
                    command
                      .item(h.div.key(item.value), {
                        value: item.value,
                        label: item.label,
                        index: start + offset,
                      })
                      .style({ top: `${(start + offset) * row}px` })
                      .children(item.label)
                  )
                )
              )
            )
        )
      },
    }),
})

export { Example }
