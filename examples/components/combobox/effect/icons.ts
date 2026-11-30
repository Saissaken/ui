import { Component, Mount } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Combobox, comboboxItemIcons } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Schema } from "effect"

const ComboboxWithIcons = Combobox.with(comboboxItemIcons)

const statuses = [
  { value: "backlog", label: "Backlog", mirror: false },
  { value: "in-progress", label: "In progress", mirror: true },
  { value: "done", label: "Done", mirror: false },
  { value: "canceled", label: "Canceled", mirror: false },
]

let field: HTMLElement | null = null

const Capture = Mount.make("Capture", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    field = node
    return Component.noop
  })
)

const circle = <M>(h: Html.H<M>) =>
  h.circle.key("circle").attrs({ cx: "12", cy: "12", r: "10" })

const glyph = <M>(h: Html.H<M>, status: string) => {
  switch (status) {
    case "in-progress":
      return svg(h).children(
        h.path.key("a").attr("d", "M5 12h14"),
        h.path.key("b").attr("d", "m12 5 7 7-7 7")
      )
    case "done":
      return svg(h).children(
        circle(h),
        h.path.key("a").attr("d", "m16 9-5.5 5.5L8 12")
      )
    case "canceled":
      return svg(h).children(
        circle(h),
        h.path.key("a").attr("d", "m15 9-6 6"),
        h.path.key("b").attr("d", "m9 9 6 6")
      )
    default:
      return svg(h).children(circle(h))
  }
}

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ComboboxWithIcons(h, {
      view: (combobox) => {
        const anchor = { anchor: field }
        return contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Status"),
            h.div
              .attr("data-slot", "row")
              .onMount(Capture())
              .children(
                combobox.present("value-icon")
                  ? combobox.valueIcon(h.span)
                  : null,
                combobox.input(h.input).attr("placeholder", "Select a status"),
                combobox
                  .trigger(h.button)
                  .attr("aria-label", "Show statuses")
                  .children(chevron(h))
              )
          ),
          combobox.present("content", anchor)
            ? combobox.content(h.div, anchor).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        combobox.stateOf("empty").empty
                          ? "No statuses found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...statuses.map((status) => {
                    const icon = {
                      id: `${status.value}-icon`,
                      item: status.value,
                      mirror: status.mirror,
                    }
                    const indicator = { item: status.value }
                    return combobox
                      .item(h.div.key(status.value), {
                        value: status.value,
                        label: status.label,
                      })
                      .children(
                        combobox
                          .itemIcon(h.span, icon)
                          .children(glyph(h, status.value)),
                        combobox
                          .itemText(h.span, {
                            id: status.value,
                            text: status.label,
                          })
                          .children(
                            ...combobox
                              .stateOf("item-text", {
                                id: status.value,
                                text: status.label,
                              })
                              .segments.map((segment, index) =>
                                segment.match
                                  ? h.mark
                                      .key(String(index))
                                      .children(segment.text)
                                  : segment.text
                              )
                          ),
                        combobox.present("item-indicator", indicator)
                          ? combobox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  })
                )
              )
            : null
        )
      },
    }),
})

export { Example }
