import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command, createCommandController } from "@ui-sdk/effect/command"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

const palette = createCommandController()

const Message = UiSchema.TaggedEnum({ Logged: { message: Schema.String } })

const control = <M>(h: Html.H<M>, label: string, run: () => void) =>
  h.button
    .key(label)
    .attr("type", "button")
    .on("click", () => {
      run()
      return undefined
    })
    .children(label)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, { Logged: ({ message }) => $.emit(log(message)) }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        control(h, "Open Themes", () => palette.push("theme")),
        control(h, "Back", () => palette.pop()),
        control(h, "Highlight Dark", () => palette.setValue("dark")),
        control(h, "Search “li”", () => palette.setQuery("li")),
        control(h, "Run Highlighted", () => palette.run()),
        control(h, "Focus", () => palette.focus())
      ),
      Command(h, {
        props: { controller: palette },
        onEmit: (event) =>
          event._tag === "Action"
            ? Message.Logged({ message: `Ran ${event.args[0]}` })
            : undefined,
        view: (command) =>
          command.root(h.div).children(
            command.input(h.input).attr("aria-label", "Search commands"),
            command.list(h.div).children(
              command.present("page", {})
                ? command
                    .item(h.div.key("theme"), {
                      value: "theme",
                      page: "theme",
                      inPage: null,
                    })
                    .children("Change theme…")
                : null,
              ...(command.present("page", { value: "theme" })
                ? themes.map((theme) =>
                    command
                      .item(h.div.key(theme.value), {
                        value: theme.value,
                        inPage: "theme",
                      })
                      .children(theme.label)
                  )
                : [])
            )
          ),
      })
    ),
})

export { Example }
