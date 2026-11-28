import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const files = [
  { value: "readme", label: "README.md" },
  { value: "package", label: "package.json" },
  { value: "tsconfig", label: "tsconfig.json" },
  { value: "index", label: "index.ts" },
  { value: "styles", label: "styles.css" },
  { value: "logo", label: "logo.svg" },
]

const fileIcon = <M>(h: Html.H<M>) =>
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
    .children(
      h.path.attr(
        "d",
        "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
      ),
      h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
    )

const Message = UiSchema.TaggedEnum({
  Changed: { count: Schema.Number, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ count, reason }) =>
        $.emit(log(`${count} selected (${reason})`)),
    }),
  view: (h) =>
    Listbox(h, {
      props: {
        multiple: true,
        activation: "automatic",
        defaultValue: ["readme"],
      },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({
              count: event.args[0].length,
              reason: event.args[1].reason,
            })
          : undefined,
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Files")
          .children(
            ...files.map((file) =>
              listbox
                .item(h.div.key(file.value), { value: file.value })
                .children(
                  listbox
                    .itemIcon(h.span, { item: file.value })
                    .children(fileIcon(h)),
                  file.label
                )
            )
          ),
    }),
})

export { Example }
