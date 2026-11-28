import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { Tooltip } from "@ui-sdk/effect/tooltip"
import { Effect, Schema } from "effect"

const command = "npm install @ui-sdk/effect"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const Message = UiSchema.TaggedEnum({ Pressed: {}, Copied: {}, Reset: {} })

const Copy = Command.make("Copy", {}, () =>
  Effect.promise(() =>
    Promise.resolve(navigator.clipboard?.writeText(command)).catch(() => {})
  ).pipe(Effect.as(Message.Copied()))
)

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      Pressed: () => $.set(true).run(Copy.make({})),
      Copied: () => $.set(true),
      Reset: () => $.set(false),
    }),
  view: (h, copied) =>
    h.div.attr("data-slot", "row").children(
      h.code.children(command),
      Tooltip(h, {
        props: { closeOnPress: false },
        onEmit: (event) =>
          event._tag === "OpenChangeComplete" && !event.args[0]
            ? Message.Reset()
            : undefined,
        view: (tooltip) =>
          contents(h).children(
            tooltip
              .trigger(h.button)
              .attr("aria-label", copied ? "Copied" : "Copy")
              .on("click", () => Message.Pressed())
              .children(
                copied
                  ? icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))
                  : icon(h).children(
                      h.rect.attrs({
                        width: "14",
                        height: "14",
                        x: "8",
                        y: "8",
                        rx: "2",
                        ry: "2",
                      }),
                      h.path.attr(
                        "d",
                        "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
                      )
                    )
              ),
            tooltip.present("content")
              ? tooltip.content(h.div).children(copied ? "Copied" : "Copy")
              : null
          ),
      })
    ),
})

export { Example }
