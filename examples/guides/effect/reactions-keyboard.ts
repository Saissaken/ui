import { Html } from "@effect/ui/html"
import { createParts } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { reactions } from "../reactions-keyboard"

const Reactions = createParts(reactions, {
  root: "div",
  reaction: "button",
})

const emoji = [
  { value: "thumbs-up", emoji: "👍" },
  { value: "heart", emoji: "❤️" },
  { value: "laugh", emoji: "😂" },
  { value: "celebrate", emoji: "🎉" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Reactions(h, {
      view: (bar) =>
        bar.root(h.div).children(
          ...emoji.map((reaction) =>
            bar
              .reaction(h.button.key(reaction.value), {
                value: reaction.value,
              })
              .children(reaction.emoji)
          )
        ),
    }),
})

export { Example }
