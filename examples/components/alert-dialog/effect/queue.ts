import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { AlertDialog, createConfirm } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const confirm = createConfirm<{ name: string }>()

const Message = UiSchema.TaggedEnum({
  Reviewed: {},
  Answered: { first: Schema.Boolean, second: Schema.Boolean },
})

const Review = Command.make("Review", {}, () =>
  Effect.promise(() => {
    const acme = confirm({ name: "Acme" })
    const globex = confirm({ name: "Globex" })
    return Promise.all([acme, globex])
  }).pipe(Effect.map(([first, second]) => Message.Answered({ first, second })))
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
      Reviewed: () => $.run(Review.make({})),
      Answered: ({ first, second }) =>
        $.emit(
          log(`Acme: ${first ? "confirmed" : "canceled"}`),
          log(`Globex: ${second ? "confirmed" : "canceled"}`)
        ),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.button
        .attr("type", "button")
        .on("click", () => Message.Reviewed())
        .children("Review Two Projects"),
      AlertDialog(h, {
        props: { controller: confirm.controller },
        view: (alert) => {
          const project = alert.state.payload as { name: string } | undefined
          return contents(h).children(
            alert.present("backdrop") ? alert.backdrop(h.div) : null,
            alert.present("content")
              ? alert
                  .content(h.div)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        alert
                          .title(h.h2)
                          .children(`Archive ${project?.name ?? ""}?`),
                        alert
                          .description(h.p)
                          .children(
                            "Archived projects leave the active list. You can restore them later."
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        alert.close(h.button).children("Cancel"),
                        alert
                          .close(h.button, { value: "confirm" })
                          .attr("data-variant", "solid")
                          .children("Archive")
                      )
                  )
              : null
          )
        },
      })
    ),
})

export { Example }
