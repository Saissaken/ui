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

function isoWeek(date: string) {
  const day = new Date(`${date}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() + 3 - ((day.getUTCDay() + 6) % 7))
  const firstThursday = new Date(Date.UTC(day.getUTCFullYear(), 0, 4))
  const days = (day.getTime() - firstThursday.getTime()) / 86400000
  return 1 + Math.round((days - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7)
}

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Calendar(h, {
      props: { defaultValue: "2026-10-16", weekStartsOn: 1 },
      view: (calendar) => {
        const grid = (offset: number) => {
          const id = String(offset)
          const state = calendar.stateOf("grid", { offset, id })
          return calendar.grid(h.table.key(id), { offset, id }).children(
            h.thead.children(
              calendar.weekdays(h.tr, { id }).children(
                h.th
                  .key("week")
                  .attr("scope", "col")
                  .children(h.abbr.attr("title", "Week").children("Wk")),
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
                    h.th
                      .key("week")
                      .attrs({ scope: "row", "data-slot": "hint" })
                      .children(String(isoWeek(week[0]!.date))),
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
        return calendar.root(h.div).children(
          h.div.attr("data-slot", "row").children(
            calendar
              .previous(h.button)
              .attrs({
                "data-variant": "ghost",
                title: `Show ${calendar.stateOf("previous").month}`,
              })
              .children(PreviousIcon(h)),
            calendar.heading(h.h2).children(calendar.stateOf("heading").label),
            calendar
              .next(h.button)
              .attr("data-variant", "ghost")
              .children(NextIcon(h))
          ),
          grid(0)
        )
      },
    }),
})

export { Example }
