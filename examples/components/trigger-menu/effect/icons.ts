import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { TriggerMenu } from "@ui-sdk/effect/trigger-menu"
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

const Reply = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M20 18v-2a4 4 0 0 0-4-4H4"),
    h.path.attr("d", "m9 17-5-5 5-5")
  )

const Clock = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "M12 6v6l4 2")
  )

const Search = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m21 21-4.34-4.34"),
    h.circle.attrs({ cx: "11", cy: "11", r: "8" })
  )

const Share = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 2v13"),
    h.path.attr("d", "m16 6-4-4-4 4"),
    h.path.attr("d", "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8")
  )

const Trash = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M10 11v6"),
    h.path.attr("d", "M14 11v6"),
    h.path.attr("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"),
    h.path.attr("d", "M3 6h18"),
    h.path.attr("d", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2")
  )

const commands = [
  { value: "reply", icon: Reply, mirror: true },
  { value: "remind", icon: Clock, mirror: false },
  { value: "search", icon: Search, mirror: false },
  { value: "share", icon: Share, mirror: false },
  { value: "clear", icon: Trash, mirror: false },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    TriggerMenu(h, {
      props: {
        triggers: [{ char: "/", boundary: "start", type: "command" }],
      },
      view: (menu) =>
        contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field
                .root(h.div)
                .children(
                  field.label(h.label).children("Message"),
                  menu
                    .input(field.control(h.textarea))
                    .attr("placeholder", "Type / for commands…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu.list(h.div).children(
                  ...commands.map((command) =>
                    menu
                      .item(h.div.key(command.value), {
                        value: command.value,
                      })
                      .children(
                        menu
                          .itemIcon(h.span, {
                            id: `${command.value}-icon`,
                            item: command.value,
                            mirror: command.mirror,
                          })
                          .children(command.icon(h)),
                        command.value
                      )
                  )
                )
              )
            : null
        ),
    }),
})

export { Example }
