import { Html } from "@effect/ui/html"
import { todayDate } from "@ui-sdk/effect/date"
import { Calendar, createCalendarController } from "@ui-sdk/effect/calendar"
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

const calendar = createCalendarController()

const select = (date: string) => {
  calendar.setValue(date)
  calendar.focus(date)
  return undefined
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => select("2026-12-25"))
          .children("Go to Christmas"),
        h.button
          .attr("type", "button")
          .on("click", () => select(todayDate()))
          .children("Today")
      ),
      Calendar(h, {
        props: {
          controller: calendar,
          defaultValue: "2026-10-16",
          defaultMonth: "2026-10",
        },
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
