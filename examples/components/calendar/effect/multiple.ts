import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Calendar } from "@ui-sdk/effect/calendar"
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

const PreviousIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m15 18-6-6 6-6"))

const NextIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const Message = UiSchema.TaggedEnum({
  Changed: { dates: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: () => ["2026-10-07", "2026-10-16", "2026-10-26"],
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ dates }) => $.set(dates),
    }),
  view: (h, dates) =>
    h.div.children(
      Calendar(h, {
        props: { mode: "multiple", value: [...dates] },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.Changed({
                dates: (event.args[0] ?? []) as ReadonlyArray<string>,
              })
            : undefined,
        view: (calendar) => {
          const grid = (offset: number) => {
            const id = String(offset)
            const state = calendar.stateOf("grid", { offset, id })
            return calendar.grid(h.table.key(id), { offset, id }).children(
              h.thead.children(
                calendar.weekdays(h.tr, { id }).children(
                  ...state.weekdays.map((_, index) => {
                    const weekday = { index, id: `${offset}-${index}` }
                    return calendar
                      .weekday(h.th.key(String(index)), weekday)
                      .attr("scope", "col")
                      .children(calendar.stateOf("weekday", weekday).label)
                  })
                )
              ),
              h.tbody.children(
                ...state.weeks.map((week, index) =>
                  calendar
                    .week(h.tr.key(week[0]!.date), { id: `${offset}-${index}` })
                    .children(
                      ...week.map((cell) => {
                        if (cell.hidden) {
                          return h.td.key(cell.date)
                        }
                        const day = { value: cell.date, offset }
                        return calendar
                          .day(h.td.key(cell.date), day)
                          .children(calendar.stateOf("day", day).label)
                      })
                    )
                )
              )
            )
          }
          return calendar
            .root(h.div)
            .children(
              h.div
                .attr("data-slot", "row")
                .children(
                  calendar
                    .previous(h.button)
                    .attr("data-variant", "ghost")
                    .children(PreviousIcon(h)),
                  calendar
                    .heading(h.h2)
                    .children(calendar.stateOf("heading").label),
                  calendar
                    .next(h.button)
                    .attr("data-variant", "ghost")
                    .children(NextIcon(h))
                ),
              grid(0)
            )
        },
      })
    ),
})

export { Example }
