import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

let attempts = 0

async function deleteProject() {
  await new Promise((resolve) => setTimeout(resolve, 1200))
  if (attempts++ === 0) {
    throw new Error("Couldn't delete the project.")
  }
}

const confirm = { value: "confirm", action: deleteProject }

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      AlertDialog(h, {
        props: { pendingAnnouncement: "Deleting project" },
        view: (alert) => {
          const state = alert.stateOf("close", confirm)
          return contents(h).children(
            alert.trigger(h.button).children("Delete Project"),
            alert.present("backdrop") ? alert.backdrop(h.div) : null,
            alert.present("content")
              ? alert.content(h.div).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      alert.title(h.h2).children("Delete project?"),
                      alert
                        .description(h.p)
                        .children(
                          "This permanently deletes the project, its files and its deployment history for everyone on your team."
                        )
                    ),
                  h.div.attr("data-slot", "stack").children(
                    h.p
                      .attrs({ "data-slot": "hint", role: "alert" })
                      .children(
                        state.error instanceof Error
                          ? state.error.message
                          : null
                      ),
                    h.div.attr("data-slot", "row").children(
                      alert.close(h.button).children("Cancel"),
                      alert
                        .close(h.button, confirm)
                        .attr("data-variant", "solid")
                        .children(
                          state.pending
                            ? "Deleting…"
                            : state.error
                              ? "Try Again"
                              : "Delete"
                        )
                    )
                  )
                )
              : null
          )
        },
      })
    ),
})

export { Example }
