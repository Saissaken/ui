import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { AlertDialog } from "@ui-sdk/effect/alert-dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Message = UiSchema.TaggedEnum({
  ChangedOpen: { open: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { ChangedOpen: ({ open }) => $.set(open) }),
  view: (h, open) =>
    AlertDialog(h, {
      props: { open },
      onEmit: (event) =>
        event._tag === "OpenChange"
          ? Message.ChangedOpen({ open: event.args[0] })
          : undefined,
      view: (alert) =>
        contents(h).children(
          alert.trigger(h.button).children("Delete Workspace"),
          alert.present("backdrop") ? alert.backdrop(h.div) : null,
          alert.present("content")
            ? alert.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    alert.title(h.h2).children("Delete this workspace?"),
                    alert
                      .description(h.p)
                      .children(
                        "All 12 projects and their deployments will be deleted for everyone on your team."
                      )
                  ),
                h.div.attr("data-slot", "row").children(
                  alert.close(h.button).children("Cancel"),
                  AlertDialog(h, {
                    onEmit: (event) =>
                      event._tag === "OpenChange" &&
                      !event.args[0] &&
                      event.args[1].returnValue === "confirm"
                        ? Message.ChangedOpen({ open: false })
                        : undefined,
                    view: (sure) =>
                      contents(h).children(
                        sure
                          .trigger(h.button)
                          .attr("data-variant", "solid")
                          .children("Delete"),
                        sure.present("backdrop") ? sure.backdrop(h.div) : null,
                        sure.present("content")
                          ? sure
                              .content(h.div)
                              .children(
                                h.div
                                  .attr("data-slot", "stack")
                                  .children(
                                    sure
                                      .title(h.h2)
                                      .children("Are you absolutely sure?"),
                                    sure
                                      .description(h.p)
                                      .children(
                                        "There's no way to get the workspace back."
                                      )
                                  ),
                                h.div
                                  .attr("data-slot", "row")
                                  .children(
                                    sure.close(h.button).children("Go Back"),
                                    sure
                                      .close(h.button, { value: "confirm" })
                                      .attr("data-variant", "solid")
                                      .children("Delete Workspace")
                                  )
                              )
                          : null
                      ),
                  })
                )
              )
            : null
        ),
    }),
})

export { Example }
