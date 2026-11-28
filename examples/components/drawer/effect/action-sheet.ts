import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createDrawerController, Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

type PhotoAction = "share" | "duplicate" | "delete" | "cancel"

const photoActions = createDrawerController<undefined, PhotoAction>()

const actions = [
  { value: "share", label: "Share" },
  { value: "duplicate", label: "Duplicate" },
  { value: "delete", label: "Delete" },
  { value: "cancel", label: "Cancel" },
]

const Message = UiSchema.TaggedEnum({
  Asked: {},
  Chose: { action: Schema.String },
})

const Choose = Command.make("Choose", {}, () =>
  Effect.promise(() => photoActions.open()).pipe(
    Effect.map(({ returnValue = "cancel" }) =>
      Message.Chose({ action: returnValue })
    )
  )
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
      Asked: () => $.run(Choose.make({})),
      Chose: ({ action }) =>
        $.emit(log(action === "cancel" ? "Canceled" : `Chose ${action}`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      h.button
        .attr("type", "button")
        .on("click", () => Message.Asked())
        .children("Photo Options"),
      Drawer(h, {
        props: { controller: photoActions },
        view: (drawer) => {
          const panel = drawer.content(h.div).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                drawer.title(h.h2).children("Beach.jpg"),
                drawer.description(h.p).children("Taken today at 9:41.")
              ),
            h.div.attr("data-slot", "stack").children(
              ...actions.map((action) =>
                drawer
                  .close(h.button.key(action.value), {
                    value: action.value,
                  })
                  .children(action.label)
              )
            )
          )
          return contents(h).children(
            drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
            drawer.present("content")
              ? drawer.present("viewport")
                ? drawer.viewport(h.div).children(panel)
                : panel
              : null
          )
        },
      })
    ),
})

export { Example }
