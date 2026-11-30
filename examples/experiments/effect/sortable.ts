import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createParts } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { sortable } from "../sortable"

const Sortable = createParts(sortable, {
  root: "div",
  item: "div",
  handle: "span",
  instructions: "div",
})

const tracks: Record<
  string,
  { title: string; artist: string; length: string }
> = {
  t1: { title: "Northern Lights", artist: "Halden", length: "3:42" },
  t2: { title: "Glass Harbor", artist: "Mira Vale", length: "4:05" },
  t3: { title: "Copper Sky", artist: "The Fieldnotes", length: "2:58" },
  t4: { title: "Ash and Ember", artist: "Halden", length: "3:17" },
  t5: { title: "Slow Tide", artist: "Oona Reyes", length: "5:01" },
  t6: { title: "Paper Moons", artist: "Mira Vale", length: "3:33" },
}

const photos: Record<string, { label: string; tone: string }> = {
  p1: { label: "Dunes", tone: "#f97316" },
  p2: { label: "Fjord", tone: "#6366f1" },
  p3: { label: "Meadow", tone: "#10b981" },
  p4: { label: "Dusk", tone: "#9333ea" },
  p5: { label: "Glacier", tone: "#0ea5e9" },
  p6: { label: "Canyon", tone: "#dc2626" },
  p7: { label: "Forest", tone: "#15803d" },
  p8: { label: "Harbor", tone: "#475569" },
  p9: { label: "Lagoon", tone: "#0891b2" },
}

const grip = <M>(h: Html.H<M>) =>
  h.svg
    .attrs({
      viewBox: "0 0 16 16",
      width: "16",
      height: "16",
      fill: "currentColor",
      "aria-hidden": "true",
    })
    .children(
      ...[
        [6, 4],
        [10, 4],
        [6, 8],
        [10, 8],
        [6, 12],
        [10, 12],
      ].map(([cx, cy]) =>
        h.circle.attrs({ cx: String(cx), cy: String(cy), r: "1.2" })
      )
    )

const Playlist = Schema.Array(Schema.String)

const Message = UiSchema.TaggedEnum({
  Reordered: { value: Playlist },
  SortedByTitle: {},
  Reversed: {},
})

const Example = Html.component({
  name: "Example",
  model: Playlist,
  message: Message,
}).make({
  init: () => Object.keys(tracks),
  update: ($, message) =>
    Message.match(message, {
      Reordered: ({ value }) => $.set(value),
      SortedByTitle: () =>
        $.set(
          [...$.model].sort((a, b) =>
            tracks[a].title.localeCompare(tracks[b].title)
          )
        ),
      Reversed: () => $.set([...$.model].reverse()),
    }),
  view: (h, playlist) =>
    h.div.attr("data-slot", "sortable-layout").children(
      h.div.attr("data-slot", "stack").children(
        h.div.attr("data-slot", "row").children(
          h.button
            .attrs({ type: "button", "data-size": "sm" })
            .on("click", () => Message.SortedByTitle())
            .children("Sort by title"),
          h.button
            .attrs({ type: "button", "data-size": "sm" })
            .on("click", () => Message.Reversed())
            .children("Reverse")
        ),
        Sortable(h, {
          key: "playlist",
          props: { value: [...playlist] },
          onEmit: (event) =>
            event._tag === "ValueChange"
              ? Message.Reordered({ value: event.args[0] })
              : undefined,
          view: (list) =>
            list
              .root(h.div)
              .attr("aria-label", "Playlist")
              .children(
                ...list
                  .stateOf("root")
                  .order.map((key, index) =>
                    list
                      .item(h.div.key(key), { value: key })
                      .children(
                        list.handle(h.span, { value: key }).children(grip(h)),
                        h.span
                          .attr("data-slot", "sortable-index")
                          .children(String(index + 1)),
                        h.span
                          .attr("data-slot", "stack")
                          .children(
                            h.span.children(tracks[key].title),
                            h.span
                              .attr("data-slot", "hint")
                              .children(tracks[key].artist)
                          ),
                        h.span
                          .attr("data-slot", "hint")
                          .children(tracks[key].length)
                      )
                  ),
                list
                  .instructions(h.div.key("instructions"))
                  .children(
                    "Space picks up the focused track, or every selected track; then Up and Down move them, Space drops them and Escape puts them back. Shift with an arrow selects, Control or Command with A selects all."
                  )
              ),
        })
      ),
      Sortable(h, {
        key: "photos",
        props: { defaultValue: Object.keys(photos), orientation: "grid" },
        view: (grid) =>
          grid
            .root(h.div)
            .attr("aria-label", "Photos")
            .children(
              ...grid
                .stateOf("root")
                .order.map((key) =>
                  grid
                    .item(h.div.key(key), { value: key })
                    .style({ "--tone": photos[key].tone })
                    .children(photos[key].label)
                ),
              grid
                .instructions(h.div.key("instructions"))
                .children(
                  "Space picks up the focused photo, or every selected photo; then the arrows move them, Space drops them and Escape puts them back."
                )
            ),
      })
    ),
})

export { Example, Sortable }
