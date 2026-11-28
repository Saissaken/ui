import { Html } from "@effect/ui/html"
import { Toggle, ToggleGroup } from "@ui-sdk/effect/toggle"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const MousePointer2 = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z"
    )
  )

const Pencil = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
    ),
    h.path.attr("d", "m15 5 4 4")
  )

const Square = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.rect.attrs({ width: "18", height: "18", x: "3", y: "3", rx: "2" })
  )

const Type = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M12 4v16"),
    h.path.attr("d", "M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"),
    h.path.attr("d", "M9 20h6")
  )

const tools = [
  { value: "select", label: "Select", icon: MousePointer2 },
  { value: "draw", label: "Draw", icon: Pencil },
  { value: "shape", label: "Shape", icon: Square },
  { value: "text", label: "Text", icon: Type },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Toolbar(h, {
      props: { orientation: "vertical" },
      view: (toolbar) => {
        const scope = () => toolbar.api.internal.scopeIn(false)
        return toolbar
          .root(h.div)
          .attr("aria-label", "Canvas")
          .children(
            ToggleGroup(h, {
              key: "tool",
              props: {
                defaultValue: ["select"],
                deselectable: false,
                orientation: "vertical",
                toolbar: scope,
              },
              onEmit: (event) =>
                event._tag === "ValueChange"
                  ? log(
                      `${tools.find((tool) => tool.value === event.args[0][0])?.label} tool`
                    )
                  : undefined,
              view: (group) =>
                group
                  .group(h.div)
                  .attr("aria-label", "Tool")
                  .children(
                    ...tools.map((tool) =>
                      Toggle(h, {
                        key: tool.value,
                        props: {
                          value: tool.value,
                          group: () => group.api,
                          toolbar: scope,
                        },
                        view: (toggle) =>
                          toggle
                            .root(h.button)
                            .attr("aria-label", tool.label)
                            .children(
                              toggle.icon(h.span).children(tool.icon(h))
                            ),
                      })
                    )
                  ),
            }),
            toolbar.separator(h.div.key("separator")),
            toolbar
              .button(h.button.key("delete"))
              .attr("aria-label", "Delete")
              .on("click", () => log("Deleted selection"))
              .children(
                icon(h).children(
                  h.path.attr("d", "M10 11v6"),
                  h.path.attr("d", "M14 11v6"),
                  h.path.attr("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"),
                  h.path.attr("d", "M3 6h18"),
                  h.path.attr("d", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2")
                )
              )
          )
      },
    }),
})

export { Example }
