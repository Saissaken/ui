import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const orientations = [
  { value: "horizontal", label: "Horizontal" },
  { value: "vertical", label: "Vertical" },
] as const

const media = [
  {
    value: "music",
    label: "Music",
    content: "312 songs in 24 albums, synced to this device.",
  },
  {
    value: "podcasts",
    label: "Podcasts",
    content: "8 shows you follow, with 3 new episodes.",
  },
  {
    value: "audiobooks",
    label: "Audiobooks",
    content: "2 books in progress, 6 hours left in total.",
  },
]

const Orientation = Schema.Literals(["horizontal", "vertical"])

const Message = UiSchema.TaggedEnum({
  ChoseOrientation: { orientation: Orientation },
})

const Example = Html.component({
  name: "Example",
  model: Orientation,
  message: Message,
}).make({
  init: () => "horizontal" as const,
  update: ($, message) =>
    Message.match(message, {
      ChoseOrientation: ({ orientation }) => $.set(orientation),
    }),
  view: (h, orientation) =>
    h.div.children(
      h.div
        .attrs({
          "data-slot": "controls",
          role: "group",
          "aria-label": "Orientation",
        })
        .children(
          ...orientations.map((option) =>
            h.button
              .key(option.value)
              .attrs({
                type: "button",
                "data-size": "sm",
                "aria-pressed": orientation === option.value ? "true" : "false",
              })
              .on("click", () =>
                Message.ChoseOrientation({ orientation: option.value })
              )
              .children(option.label)
          )
        ),
      Tabs(h, {
        props: { defaultValue: "music", orientation },
        view: (tabs) =>
          tabs.root(h.div).children(
            tabs
              .list(h.div)
              .attr("aria-label", "Library")
              .children(
                ...media.map((item) =>
                  tabs
                    .tab(h.button.key(item.value), { value: item.value })
                    .children(item.label)
                ),
                tabs.indicator(h.span)
              ),
            ...media
              .filter((item) => tabs.present("panel", { value: item.value }))
              .map((item) =>
                tabs
                  .panel(h.div.key(item.value), { value: item.value })
                  .children(item.content)
              )
          ),
      })
    ),
})

export { Example }
