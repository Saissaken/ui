import { Html } from "@effect/ui/html"
import { createParts } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { reactions } from "../reactions"

const Reactions = createParts(reactions, {
  root: "div",
  reaction: "button",
})

const emoji = [
  { value: "thumbs-up", label: "Thumbs up", emoji: "👍" },
  { value: "heart", label: "Heart", emoji: "❤️" },
  { value: "laugh", label: "Laugh", emoji: "😂" },
  { value: "celebrate", label: "Celebrate", emoji: "🎉" },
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
        bar
          .root(h.div)
          .attr("aria-label", "Reactions")
          .children(
            ...emoji.map((reaction) =>
              bar
                .reaction(h.button.key(reaction.value), {
                  value: reaction.value,
                })
                .attr("aria-label", reaction.label)
                .children(reaction.emoji)
            )
          ),
    }),
})

export { Example }
