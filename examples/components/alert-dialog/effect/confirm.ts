import { Command, UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { AlertDialog, createConfirm } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"

const projects = ["Acme", "Globex", "Initech"]

const confirm = createConfirm<{ name: string }>()

const Reset = Html.ref("Reset", "button")
const Remove = Html.ref("Remove", "button")

const Message = UiSchema.TaggedEnum({
  Reset: {},
  Asked: { name: Schema.String },
  Deleted: { name: Schema.String },
  Kept: {},
})

const Ask = Command.make("Ask", { args: { name: Schema.String } }, ({ name }) =>
  Effect.promise(() => confirm({ name })).pipe(
    Effect.map((yes) => (yes ? Message.Deleted({ name }) : Message.Kept()))
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: () => projects,
  update: ($, message) =>
    Message.match(message, {
      Reset: () => $.set(projects),
      Asked: ({ name }) => $.run(Ask.make({ name })),
      Deleted: ({ name }) => {
        const index = $.model.indexOf(name)
        const next = $.model[index + 1] ?? $.model[index - 1]
        return $.set($.model.filter((project) => project !== name)).run(
          Command.asNoop(
            HtmlCommand.Focus.make({
              ref: next === undefined ? Reset : Remove.at(next),
            })
          )
        )
      },
      Kept: () => $.model,
    }),
  view: (h, list) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .ref(Reset)
          .attr("type", "button")
          .on("click", () => Message.Reset())
          .children("Reset Projects")
      ),
      h.ul.attrs({ "data-slot": "list", "aria-label": "Projects" }).children(
        ...(list.length === 0
          ? [
              h.li
                .key("empty")
                .attr("data-slot", "row")
                .children("All projects deleted."),
            ]
          : list.map((name) =>
              h.li
                .key(name)
                .attr("data-slot", "row")
                .children(
                  name,
                  h.button
                    .ref(Remove.at(name))
                    .attrs({
                      type: "button",
                      "data-size": "sm",
                      "aria-label": `Delete ${name}`,
                    })
                    .on("click", () => Message.Asked({ name }))
                    .children("Delete")
                )
            ))
      ),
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
                          .children(`Delete ${project?.name ?? ""}?`),
                        alert
                          .description(h.p)
                          .children(
                            "The project and its files will be deleted for everyone on your team."
                          )
                      ),
                    h.div
                      .attr("data-slot", "row")
                      .children(
                        alert.close(h.button).children("Cancel"),
                        alert
                          .close(h.button, { value: "confirm" })
                          .attr("data-variant", "solid")
                          .children("Delete")
                      )
                  )
              : null
          )
        },
      })
    ),
})

export { Example }
