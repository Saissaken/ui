import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { createTabsController, Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const folders = [
  {
    value: "inbox",
    label: "Inbox",
    content: "3 unread messages from Hollis Grant and Inès Moreau.",
  },
  {
    value: "drafts",
    label: "Drafts",
    content: "2 drafts, the last one edited yesterday at 4:12 PM.",
  },
  {
    value: "sent",
    label: "Sent",
    content: "12 messages sent this week, all delivered.",
  },
]

const tabs = createTabsController()

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.String), reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.NullOr(Schema.String),
  message: Message,
  events: Log,
}).make({
  init: () => "inbox",
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.set(value).emit(log(`value: ${value} (${reason})`)),
    }),
  view: (h, value) =>
    h.div.children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => {
            tabs.select("sent")
            return undefined
          })
          .children("Show Sent Mail")
      ),
      Tabs(h, {
        props: { value, controller: tabs },
        onEmit: {
          ValueChange: ({ args: [next, details] }) =>
            Message.ChangedValue({ value: next, reason: details.reason }),
        },
        view: (mail) =>
          mail.root(h.div).children(
            mail
              .list(h.div)
              .attr("aria-label", "Mail")
              .children(
                ...folders.map((folder) =>
                  mail
                    .tab(h.button.key(folder.value), { value: folder.value })
                    .children(folder.label)
                ),
                mail.indicator(h.span)
              ),
            ...folders
              .filter((folder) =>
                mail.present("panel", { value: folder.value })
              )
              .map((folder) =>
                mail
                  .panel(h.div.key(folder.value), { value: folder.value })
                  .children(folder.content)
              )
          ),
      })
    ),
})

export { Example }
