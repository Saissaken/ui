import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Command, createCommandController } from "@ui-sdk/effect/command"
import { Schema } from "effect"

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const Moon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
    )
  )

const Users = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"),
    h.path.attr("d", "M16 3.128a4 4 0 0 1 0 7.744"),
    h.path.attr("d", "M22 21v-2a4 4 0 0 0-3-3.87"),
    h.circle.attrs({ cx: "9", cy: "7", r: "4" })
  )

const ArrowLeft = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m12 19-7-7 7-7"),
    h.path.attr("d", "M19 12H5")
  )

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

const teams = [
  { value: "design", label: "Design" },
  { value: "engineering", label: "Engineering" },
  { value: "marketing", label: "Marketing" },
]

const palette = createCommandController()

const Message = UiSchema.TaggedEnum({
  ChangedPages: { pages: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: () => [],
  update: ($, message) =>
    Message.match(message, { ChangedPages: ({ pages }) => $.set(pages) }),
  view: (h, pages) =>
    Command(h, {
      props: {
        controller: palette,
        pages: [...pages],
        onAction: (value) => {
          if (value === "back") {
            palette.pop()
          }
        },
      },
      onEmit: (event) =>
        event._tag === "PagesChange"
          ? Message.ChangedPages({ pages: event.args[0] })
          : undefined,
      view: (command) => {
        const page = (value: string, items: typeof themes) =>
          command.present("page", { value })
            ? items.map((item) =>
                command
                  .item(h.div.key(item.value), {
                    value: item.value,
                    inPage: value,
                  })
                  .children(item.label)
              )
            : []
        return command.root(h.div).children(
          h.div
            .attr("data-slot", "row")
            .children(
              ...pages.map((name, index) =>
                h.span
                  .key(`${index}-${name}`)
                  .attr("data-slot", "badge")
                  .children(name)
              )
            ),
          command.input(h.input).attrs({
            "aria-label": "Search commands",
            placeholder: pages.length
              ? "Search… (Backspace to go back)"
              : "What do you need?",
          }),
          command
            .empty(h.div)
            .children(
              command.stateOf("empty").empty ? "No results found." : null
            ),
          command.list(h.div).children(
            command.present("page", {})
              ? command
                  .group(h.div.key("workspace"), { id: "workspace" })
                  .children(
                    command
                      .groupLabel(h.div, {
                        id: "workspace",
                        group: "workspace",
                      })
                      .children("Workspace"),
                    command
                      .item(h.div.key("theme"), {
                        value: "theme",
                        page: "theme",
                        group: "workspace",
                        inPage: null,
                      })
                      .children(
                        command.itemIcon(h.span).children(Moon(h)),
                        "Change theme…"
                      ),
                    command
                      .item(h.div.key("teams"), {
                        value: "teams",
                        page: "teams",
                        group: "workspace",
                        inPage: null,
                      })
                      .children(
                        command.itemIcon(h.span).children(Users(h)),
                        "Switch team…"
                      )
                  )
              : null,
            ...page("theme", themes),
            ...page("teams", teams),
            pages.length > 0
              ? command
                  .item(h.div.key("back"), { value: "back" })
                  .children(
                    command
                      .itemIcon(h.span, { mirror: true })
                      .children(ArrowLeft(h)),
                    "Go back"
                  )
              : null
          )
        )
      },
    }),
})

export { Example }
