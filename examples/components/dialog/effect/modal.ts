import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const modes = [
  { value: "true", label: "Modal" },
  { value: "trap-focus", label: "Trap focus" },
  { value: "false", label: "Non-modal" },
]

const Mode = Schema.Literals(["true", "trap-focus", "false"])
type Mode = typeof Mode.Type

const notes = {
  true: "The rest of the page is inert and doesn't scroll.",
  "trap-focus":
    "Tab stays inside, and the page still scrolls and takes clicks.",
  false:
    "The page stays usable. Tab leaves the notes, and Escape closes them while focus is inside.",
}

const Message = UiSchema.TaggedEnum({
  Chose: { mode: Mode },
  CheckedOutside: { outside: Schema.Boolean },
  Typed: { text: Schema.String },
})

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
  model: Schema.Struct({
    mode: Mode,
    outside: Schema.Boolean,
    text: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({
    mode: "false" as const,
    outside: false,
    text: "Call the printer about the proofs.",
  }),
  update: ($, message) =>
    Message.match(message, {
      Chose: ({ mode }) => $.evolve({ mode }),
      CheckedOutside: ({ outside }) => $.evolve({ outside }),
      Typed: ({ text }) => $.evolve({ text }),
    }),
  view: (h, { mode, outside, text }) => {
    const modal =
      mode === "true" ? true : mode === "false" ? false : "trap-focus"
    return h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        choice(h, "Modal", modes, mode, (next) =>
          Message.Chose({ mode: next as Mode })
        ),
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: outside },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? Message.CheckedOutside({ outside: event.args[0] === true })
                : undefined,
            view: (checkbox) =>
              checkbox
                .root(h.button)
                .children(
                  checkbox.present("indicator")
                    ? checkbox
                        .indicator(h.span)
                        .children(
                          icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))
                        )
                    : null,
                  checkbox.input(h.input)
                ),
          }),
          "Close on outside press"
        )
      ),
      Dialog(h, {
        props: { modal, closeOnOutsidePress: outside },
        view: (dialog) =>
          contents(h).children(
            dialog.trigger(h.button).children("Open Notes"),
            modal === true && dialog.present("backdrop")
              ? dialog.backdrop(h.div)
              : null,
            dialog.present("content")
              ? dialog.content(h.div).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      dialog.title(h.h2).children("Notes"),
                      dialog.description(h.p).children(notes[mode])
                    ),
                  h.textarea
                    .attr("aria-label", "Notes")
                    .value(text)
                    .on("input", ({ value }) => Message.Typed({ text: value })),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      dialog
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Done")
                    )
                )
              : null
          ),
      })
    )
  },
})

export { Example }
