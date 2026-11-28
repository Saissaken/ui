import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Button } from "@ui-sdk/effect/button"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const save = async () => {
  await wait(1000)
  throw new Error("Couldn't save")
}

const Message = UiSchema.TaggedEnum({ Pressed: {}, Failed: {} })

const Report = Command.make("Report", {}, () =>
  Effect.promise(() => wait(1000)).pipe(Effect.as(Message.Failed()))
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
      Pressed: () => $.run(Report.make()),
      Failed: () =>
        $.emit(log("Couldn't save. Check your connection and try again.")),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Button(h, {
        props: { action: save },
        view: (button) =>
          button
            .root(h.button)
            .on("click", () =>
              button.state.pending ? undefined : Message.Pressed()
            )
            .children(
              button.state.pending
                ? "Saving…"
                : button.state.error
                  ? "Try Again"
                  : "Save Changes"
            ),
      })
    ),
})

export { Example }
