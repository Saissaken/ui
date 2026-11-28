import { Html } from "@effect/ui/html"
import { Command } from "@ui-sdk/effect/command"
import { Schema } from "effect"

const commands = [
  { value: "calendar", label: "التقويم" },
  { value: "search", label: "البحث" },
  { value: "settings", label: "الإعدادات" },
  { value: "profile", label: "الملف الشخصي" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ dir: "rtl", "data-slot": "stack" }).children(
      Command(h, {
        view: (command) =>
          command.root(h.div).children(
            command
              .input(h.input)
              .attrs({ "aria-label": "ابحث عن أمر", placeholder: "ابحث…" }),
            command
              .empty(h.div)
              .children(
                command.stateOf("empty").empty ? "لا توجد نتائج." : null
              ),
            command.list(h.div).children(
              ...commands.map((item) =>
                command
                  .item(h.div.key(item.value), {
                    value: item.value,
                    label: item.label,
                  })
                  .children(item.label)
              )
            )
          ),
      })
    ),
})

export { Example }
