import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Textarea } from "@ui-sdk/effect/textarea"
import { Schema } from "effect"

const modes = [
  { value: "false", label: "Non-modal" },
  { value: "trap-focus", label: "Trap focus" },
  { value: "true", label: "Modal" },
]

const Mode = Schema.Literals(["false", "trap-focus", "true"])
type Mode = typeof Mode.Type

const notes = {
  false: "Tab can leave, and focus leaving closes it.",
  "trap-focus": "Tab stays inside. The page still scrolls and takes clicks.",
  true: "Tab stays inside. The page is inert and doesn't scroll.",
}

const Message = UiSchema.TaggedEnum({ Chose: { mode: Mode } })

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

function choice<M>(
  h: Html.H<M>,
  label: string,
  options: ReadonlyArray<{ value: string; label: string }>,
  value: string,
  choose: (value: string) => M
) {
  return Select(h, {
    key: label,
    props: { items: [...options], value },
    onEmit: (event) =>
      event._tag === "ValueChange" && typeof event.args[0] === "string"
        ? choose(event.args[0])
        : undefined,
    view: (select) => {
      const shown = select.stateOf("value")
      return contents(h).children(
        select.label(h.div).children(label),
        select
          .trigger(h.button)
          .children(
            select
              .value(h.span)
              .children(shown.placeholder ? null : shown.label),
            icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
          ),
        select.present("content")
          ? select.content(h.div).children(
              ...options.map((option) => {
                const key = select.api.internal.keyOf(option.value)
                const indicator = { item: key }
                return select
                  .item(h.div.key(key), option)
                  .children(
                    option.label,
                    select.present("item-indicator", indicator)
                      ? select
                          .itemIndicator(h.span, indicator)
                          .children(
                            icon(h).children(
                              h.path.attr("d", "M20 6 9 17l-5-5")
                            )
                          )
                      : null
                  )
              })
            )
          : null,
        select.formInput(h.textarea)
      )
    },
  })
}

const Example = Html.component({
  name: "Example",
  model: Mode,
  message: Message,
}).make({
  init: (): Mode => "false",
  update: ($, message) =>
    Message.match(message, { Chose: ({ mode }) => $.set(mode) }),
  view: (h, mode) =>
    h.div.attr("data-slot", "stack").children(
      h.div
        .attr("data-slot", "controls")
        .children(
          choice(h, "Modal", modes, mode, (next) =>
            Message.Chose({ mode: next as Mode })
          )
        ),
      Popover(h, {
        props: {
          modal:
            mode === "true" ? true : mode === "false" ? false : "trap-focus",
        },
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Add Comment"),
            popover.present("content")
              ? popover.content(h.div).children(
                  popover.title(h.h2).children("Add a comment"),
                  popover.description(h.p).children(notes[mode]),
                  Field(h, {
                    view: (field) =>
                      field.root(h.div).children(
                        field.label(h.label).children("Comment"),
                        Textarea(h, {
                          props: { defaultValue: "Looks good to me." },
                          view: (textarea) =>
                            textarea.root(field.control(h.textarea)),
                        })
                      ),
                  }),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      popover.close(h.button).children("Cancel"),
                      popover
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Comment")
                    )
                )
              : null
          ),
      })
    ),
})

export { Example }
