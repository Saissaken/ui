import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const types = [
  { label: "Documents", checked: true },
  { label: "Images", checked: false },
  { label: "Shared with me", checked: true },
]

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

const FiltersIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M10 5H3"),
    h.path.attr("d", "M12 19H3"),
    h.path.attr("d", "M14 3v4"),
    h.path.attr("d", "M16 17v4"),
    h.path.attr("d", "M21 12h-9"),
    h.path.attr("d", "M21 19h-5"),
    h.path.attr("d", "M21 5h-7"),
    h.path.attr("d", "M8 10v4"),
    h.path.attr("d", "M8 12H3")
  )

const CheckIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const placement = {
  anchor: 'input[aria-label="Search files"]',
  align: "start",
  sideOffset: 8,
} as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      h.input.attrs({
        type: "search",
        placeholder: "Search files…",
        "aria-label": "Search files",
      }),
      Popover(h, {
        view: (popover) =>
          contents(h).children(
            popover
              .trigger(h.button)
              .attr("aria-label", "Search filters")
              .children(FiltersIcon(h)),
            popover.present("content", placement)
              ? popover.content(h.div, placement).children(
                  popover.title(h.h2).children("Filters"),
                  popover
                    .description(h.p)
                    .children("Show only these kinds of files."),
                  h.div.attr("data-slot", "stack").children(
                    ...types.map((type) =>
                      h.label
                        .key(type.label)
                        .attr("data-slot", "label")
                        .children(
                          Checkbox(h, {
                            props: { defaultChecked: type.checked },
                            view: (checkbox) =>
                              checkbox
                                .root(h.button)
                                .children(
                                  checkbox.present("indicator")
                                    ? checkbox
                                        .indicator(h.span)
                                        .children(CheckIcon(h))
                                    : null,
                                  checkbox.input(h.input)
                                ),
                          }),
                          type.label
                        )
                    )
                  ),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      popover.close(h.button).children("Cancel"),
                      popover
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Apply")
                    )
                )
              : null
          ),
      })
    ),
})

export { Example }
