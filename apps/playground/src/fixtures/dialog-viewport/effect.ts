import { Html } from "effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import {
  dialogViewportContentOptions,
  dialogViewportFixture,
  dialogViewportOptions,
  dialogViewportWrapped,
} from "tests/fixtures/dialog-viewport.ts"
import { mountEffect } from "../../effect/mount"
import { recordOpenChange } from "../dialog/shared"

const { nested } = dialogViewportFixture

// Everything read from the URL belongs to one page or server render.
function fixture() {
  const options = dialogViewportOptions()
  // The viewport the app places around the content.
  const viewport = { placed: true, ...dialogViewportContentOptions() }
  const wrapped = dialogViewportWrapped()

  return Html.component({
    name: "Fixture",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      h.div.class("fixture").children(
        h.button("Before"),
        Dialog(h, {
          props: {
            ...options,
            onOpenChange: (open, details) =>
              recordOpenChange("dialog", open, details),
          },
          view: (d) => {
            // A nested dialog with no viewport of its own.
            const inner = Dialog(h, {
              props: {
                onOpenChange: (open, details) =>
                  recordOpenChange("nested", open, details),
              },
              view: (n) => {
                const panel = n
                  .content(h.div)
                  .class("dialog")
                  .children(
                    n.title(h.h2).class("title").children(nested.title),
                    n.close(h.button).children(nested.close)
                  )
                return contents(h).children(
                  n.trigger(h.button).children(nested.trigger),
                  n.present("content")
                    ? n.present("viewport")
                      ? n.viewport(h.div).children(panel)
                      : panel
                    : null
                )
              },
            })
            const shown = d.present("viewport", viewport)
            const page = d.present("content")
              ? d
                  .content(h.div)
                  .class("dialog-page")
                  .children(
                    d
                      .title(h.h2)
                      .class("title")
                      .children(dialogViewportFixture.title),
                    h.p.class("long").children(dialogViewportFixture.long),
                    inner,
                    d.close(h.button).children(dialogViewportFixture.close)
                  )
              : null
            return contents(h).children(
              d.trigger(h.button).children(dialogViewportFixture.trigger),
              d.present("backdrop")
                ? d.backdrop(h.div).class("dialog-backdrop")
                : null,
              shown
                ? d
                    .viewport(h.div, viewport)
                    .class("dialog-viewport")
                    .children(
                      wrapped
                        ? h.div.class("dialog-center").children(page)
                        : page
                    )
                : null
            )
          },
        }),
        h.button("After")
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
