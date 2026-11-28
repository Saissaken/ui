import { UiSchema } from "@effect/ui"
import { Html, HtmlCommand } from "@effect/ui/html"
import { Accordion, createAccordionController } from "@ui-sdk/effect/accordion"
import { Schema } from "effect"

const weeks = [
  {
    value: "week-1",
    label: "Week 1: Foundations",
    content:
      "Set up your editor, meet the command line and write your first script.",
  },
  {
    value: "week-2",
    label: "Week 2: Data and types",
    content:
      "Strings, numbers, lists and objects, and how to tell them apart when a program runs.",
  },
  {
    value: "week-3",
    label: "Week 3: Control flow",
    content:
      "Conditions, loops and functions. The project this week is a small text adventure.",
  },
  {
    value: "week-4",
    label: "Week 4: Working with files",
    content:
      "Read and write files, parse CSV and JSON, and handle the errors that come with them.",
  },
  {
    value: "week-5",
    label: "Week 5: Final project",
    content:
      "Build a tool you'll use yourself, then present it to the group in a five-minute demo.",
  },
]

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const refs = Object.fromEntries(
  weeks.map((week) => [week.value, Html.ref(week.value, "div")])
)

const syllabus = createAccordionController()

const Model = Schema.Struct({
  open: Schema.Array(Schema.String),
  pressed: Schema.NullOr(Schema.String),
})

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.Array(Schema.String), reason: Schema.String },
  Completed: { open: Schema.Boolean },
  Scrolled: {},
})

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => ({ open: [], pressed: null }),
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) => {
        const opened = value.find((week) => !$.model.open.includes(week))
        return $.set({
          open: value,
          pressed: reason === "trigger-press" ? (opened ?? null) : null,
        })
      },
      Completed: ({ open }) => {
        const ref = $.model.pressed ? refs[$.model.pressed] : undefined
        return open && ref
          ? $.evolve({ pressed: null }).run(
              HtmlCommand.scrollIntoView(ref, () => Message.Scrolled(), {
                block: "nearest",
                behavior: "smooth",
              })
            )
          : $.model
      },
      Scrolled: () => $.model,
    }),
  view: (h) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            syllabus.openAll()
            return undefined
          })
          .children("Expand all"),
        h.button
          .attr("type", "button")
          .on("click", () => {
            syllabus.closeAll()
            return undefined
          })
          .children("Collapse all")
      ),
      h.div.attr("data-slot", "scroll").children(
        Accordion(h, {
          props: { multiple: true, controller: syllabus },
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? Message.ChangedValue({
                  value: event.args[0],
                  reason: event.args[1].reason,
                })
              : event._tag === "ItemOpenChangeComplete"
                ? Message.Completed({ open: event.args[0] })
                : undefined,
          view: (accordion) =>
            accordion.root(h.div).children(
              ...weeks.map((week) => {
                const value = { value: week.value }
                return accordion
                  .item(h.div.key(week.value).ref(refs[week.value]!), value)
                  .children(
                    accordion
                      .header(h.h3, value)
                      .children(
                        accordion
                          .trigger(h.button, value)
                          .children(week.label, chevron(h))
                      ),
                    accordion.present("panel", value)
                      ? accordion.panel(h.div, value).children(week.content)
                      : null
                  )
              })
            ),
        })
      )
    ),
})

export { Example }
