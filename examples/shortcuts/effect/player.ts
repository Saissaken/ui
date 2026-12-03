import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  registerShortcut,
  type ShortcutOptions,
  shortcuts,
} from "@ui-sdk/effect/shortcuts"
import { Effect, Queue, Schema, Stream } from "effect"

const length = 42 * 60 + 10

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

const Message = UiSchema.TaggedEnum({
  Focused: { focused: Schema.Boolean },
  Toggled: {},
  Seeked: { by: Schema.Number },
  Muted: {},
  Ticked: {},
})
type Message = typeof Message.Type

function shortcut(keys: string, message: Message, options: ShortcutOptions) {
  return Subscription.make(
    keys,
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() =>
          registerShortcut(
            keys,
            () => {
              Queue.offerUnsafe(queue, message)
            },
            options
          )
        ),
        (unregister) => Effect.sync(unregister)
      )
    )
  )
}

const playerScope = Subscription.make(
  "player-scope",
  Stream.callback<Message>(() =>
    Effect.acquireRelease(
      Effect.sync(() => shortcuts.setScope("player", true)),
      () => Effect.sync(() => shortcuts.setScope("player", false))
    )
  )
)

const ticks = Subscription.make(
  "ticks",
  Stream.callback<Message>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() =>
        setInterval(() => {
          Queue.offerUnsafe(queue, Message.Ticked())
        }, 1000)
      ),
      (timer) => Effect.sync(() => clearInterval(timer))
    )
  )
)

const icon = <M>(h: Html.H<M>, ...paths: ReadonlyArray<string>) =>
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

const speaker =
  "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"

const BackIcon = <M>(h: Html.H<M>) =>
  icon(h, "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", "M3 3v5h5")

const ForwardIcon = <M>(h: Html.H<M>) =>
  icon(h, "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", "M21 3v5h-5")

const PlayIcon = <M>(h: Html.H<M>) =>
  icon(
    h,
    "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
  )

const PauseIcon = <M>(h: Html.H<M>) =>
  icon(
    h,
    "M15 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    "M7 4h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
  )

const VolumeIcon = <M>(h: Html.H<M>) =>
  icon(h, speaker, "M16 9a5 5 0 0 1 0 6", "M19.364 18.364a9 9 0 0 0 0-12.728")

const MutedIcon = <M>(h: Html.H<M>) =>
  icon(h, speaker, "m22 9-6 6", "m16 9 6 6")

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    playing: Schema.Boolean,
    muted: Schema.Boolean,
    time: Schema.Number,
    focused: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ playing: false, muted: false, time: 754, focused: false }),
  update: ($, message) =>
    Message.match(message, {
      Focused: ({ focused }) => $.evolve({ focused }),
      Toggled: () => $.evolve({ playing: !$.model.playing }),
      Seeked: ({ by }) =>
        $.evolve({ time: Math.min(Math.max($.model.time + by, 0), length) }),
      Muted: () => $.evolve({ muted: !$.model.muted }),
      Ticked: () => $.evolve({ time: Math.min($.model.time + 1, length) }),
    }),
  subscriptions: ({ model }) => [
    model.focused && playerScope,
    model.playing && ticks,
    shortcut("k", Message.Toggled(), {
      scope: "player",
      description: "Play or pause",
    }),
    shortcut("j", Message.Seeked({ by: -10 }), {
      scope: "player",
      repeat: true,
      description: "Back 10 seconds",
    }),
    shortcut("l", Message.Seeked({ by: 10 }), {
      scope: "player",
      repeat: true,
      description: "Forward 10 seconds",
    }),
    shortcut("m", Message.Muted(), { scope: "player", description: "Mute" }),
  ],
  view: (h, model) =>
    h.div
      .attrs({
        role: "group",
        "aria-label": "Player",
        tabindex: "0",
        "data-slot": "player",
      })
      .on("focusin", () => Message.Focused({ focused: true }))
      .on("focusout", ({ within }) =>
        within ? undefined : Message.Focused({ focused: false })
      )
      .children(
        h.strong.children("Shipping on Fridays"),
        h.span
          .attr("data-slot", "hint")
          .children("The Changelog Hour, episode 12"),
        h.progress.attrs({
          "aria-label": "Position",
          value: String(model.time),
          max: String(length),
        }),
        h.div.attr("data-slot", "row").children(
          h.button
            .attrs({
              type: "button",
              "data-size": "sm",
              "aria-label": "Back 10 seconds",
              "aria-keyshortcuts": "J",
            })
            .on("click", () => Message.Seeked({ by: -10 }))
            .children(BackIcon(h)),
          h.button
            .attrs({
              type: "button",
              "data-size": "sm",
              "aria-label": model.playing ? "Pause" : "Play",
              "aria-keyshortcuts": "K",
            })
            .on("click", () => Message.Toggled())
            .children(model.playing ? PauseIcon(h) : PlayIcon(h)),
          h.button
            .attrs({
              type: "button",
              "data-size": "sm",
              "aria-label": "Forward 10 seconds",
              "aria-keyshortcuts": "L",
            })
            .on("click", () => Message.Seeked({ by: 10 }))
            .children(ForwardIcon(h)),
          h.button
            .attrs({
              type: "button",
              "data-size": "sm",
              "aria-label": model.muted ? "Unmute" : "Mute",
              "aria-keyshortcuts": "M",
            })
            .on("click", () => Message.Muted())
            .children(model.muted ? MutedIcon(h) : VolumeIcon(h)),
          h.span
            .attr("data-slot", "output")
            .children(`${clock(model.time)} / ${clock(length)}`)
        )
      ),
})

export { Example }
