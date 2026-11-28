import { Html } from "@effect/ui/html"
import { ScrollArea } from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"

const notes = [
  {
    version: "v1.12.0",
    date: "Oct 28",
    text: "Scroll areas follow streamed content and stop when you scroll up.",
  },
  {
    version: "v1.11.2",
    date: "Oct 14",
    text: "Focus returns to the right trigger when a nested dialog closes.",
  },
  {
    version: "v1.11.1",
    date: "Oct 2",
    text: "Date pickers keep the selected month when the locale changes.",
  },
  {
    version: "v1.11.0",
    date: "Sep 23",
    text: "Menus open on Arrow Down and skip disabled items while typing.",
  },
  {
    version: "v1.10.3",
    date: "Sep 9",
    text: "Toasts pause their timers while the window is in the background.",
  },
  {
    version: "v1.10.2",
    date: "Aug 27",
    text: "Sliders snap to the nearest step when dragged past either end.",
  },
  {
    version: "v1.10.1",
    date: "Aug 18",
    text: "Tooltips wait for a short delay before moving to a new trigger.",
  },
  {
    version: "v1.10.0",
    date: "Aug 5",
    text: "Comboboxes can load their options while you type.",
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      view: (area) =>
        area.root(h.div).children(
          area
            .viewport(h.div)
            .attrs({ role: "region", "aria-label": "Release notes" })
            .children(
              area
                .content(h.div)
                .children(
                  ...notes.map((note) =>
                    h.article
                      .key(note.version)
                      .children(
                        h.h3(
                          `${note.version} `,
                          h.span.attr("data-slot", "hint").children(note.date)
                        ),
                        h.p(note.text)
                      )
                  )
                )
            ),
          h.div.attr("data-slot", "top-fade"),
          h.div.attr("data-slot", "bottom-fade"),
          area.scrollbar(h.div).children(area.thumb(h.div))
        ),
    }),
})

export { Example }
