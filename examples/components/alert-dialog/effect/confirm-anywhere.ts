import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { confirm } from "@ui-sdk/effect/alert-dialog"
import { OverlayHost } from "@ui-sdk/effect/overlays"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Message = UiSchema.TaggedEnum({
  Archived: {},
  Answered: { yes: Schema.Boolean },
})

const Archive = Command.make("Archive", {}, () =>
  Effect.promise(() =>
    confirm({
      title: "Archive this project?",
      description: "It moves to Archived, and you can restore it anytime.",
      confirmLabel: "Archive",
    })
  ).pipe(Effect.map((yes) => Message.Answered({ yes })))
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
      Archived: () => $.run(Archive.make({})),
      Answered: ({ yes }) =>
        $.emit(log(yes ? "Archived the project" : "Kept the project")),
    }),
  view: (h) =>
    contents(h).children(
      h.button
        .attr("type", "button")
        .on("click", () => Message.Archived())
        .children("Archive Project"),
      OverlayHost(h, {})
    ),
})

export { Example }
