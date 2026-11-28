import { Command, Renderer, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { ConnectedMenu, createMenuController, Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Option, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

type File = { name: string; size: string }

const files: File[] = [
  { name: "Roadmap.pdf", size: "2.4 MB" },
  { name: "Budget.xlsx", size: "860 KB" },
  { name: "Team photo.jpg", size: "5.1 MB" },
]

const actions = createMenuController<File>()

const First = Html.ref("First", "button")

const Message = UiSchema.TaggedEnum({
  OpenedFirst: {},
  Closed: { reason: Schema.String },
  Acted: { action: Schema.String },
})

const OpenFirst = Command.make("OpenFirst", { args: {} }, () =>
  Renderer.Refs.use((refs) => refs.lookup(First)).pipe(
    Effect.flatMap((anchor) =>
      Effect.promise(() =>
        actions.open({
          payload: files[0],
          anchor: Option.getOrUndefined(anchor),
        })
      )
    ),
    Effect.map((result) => Message.Closed({ reason: result.reason }))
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
      OpenedFirst: () => $.run(OpenFirst.make({})),
      Closed: ({ reason }) => $.emit(log(`Closed with ${reason}`)),
      Acted: ({ action }) =>
        $.emit(log(`${action} ${actions.getPayload()?.name}`)),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .ref(First)
          .on("click", () => Message.OpenedFirst())
          .children(`Open ${files[0].name} Actions`)
      ),
      h.ul.attr("data-slot", "list").children(
        ...files.map((file) =>
          h.li
            .key(file.name)
            .attr("data-slot", "row")
            .children(
              file.name,
              h.span.attr("data-slot", "hint").children(file.size),
              ConnectedMenu(h, {
                key: file.name,
                props: { controller: actions },
                view: (remote) =>
                  remote
                    .trigger(h.button, { payload: file })
                    .attrs({
                      "aria-label": `Actions for ${file.name}`,
                      "data-variant": "ghost",
                      "data-size": "sm",
                    })
                    .children(
                      h.svg
                        .attrs({
                          viewBox: "0 0 24 24",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "2",
                          "stroke-linecap": "round",
                          "stroke-linejoin": "round",
                          "aria-hidden": "true",
                        })
                        .children(
                          h.circle.attrs({ cx: "12", cy: "12", r: "1" }),
                          h.circle.attrs({ cx: "19", cy: "12", r: "1" }),
                          h.circle.attrs({ cx: "5", cy: "12", r: "1" })
                        )
                    ),
              })
            )
        )
      ),
      Menu(h, {
        props: { controller: actions },
        onEmit: (event) =>
          event._tag === "Action"
            ? Message.Acted({ action: event.args[0] })
            : undefined,
        view: (menu) => {
          const placement = { align: "end" } as const
          const payload = menu.stateOf("content", placement).payload as
            File | undefined
          return contents(h).children(
            menu.present("content", placement)
              ? menu
                  .content(h.div, placement)
                  .children(
                    menu
                      .group(h.div.key("file"), { id: "file" })
                      .children(
                        menu
                          .groupLabel(h.div, { id: "file", group: "file" })
                          .children(payload?.name ?? ""),
                        menu
                          .item(h.div.key("open"), { value: "open" })
                          .children("Open"),
                        menu
                          .item(h.div.key("rename"), { value: "rename" })
                          .children("Rename"),
                        menu
                          .item(h.div.key("duplicate"), { value: "duplicate" })
                          .children("Duplicate")
                      ),
                    menu.separator(h.div.key("separator")),
                    menu
                      .item(h.div.key("delete"), { value: "delete" })
                      .children("Delete")
                  )
              : null
          )
        },
      })
    ),
})

export { Example }
