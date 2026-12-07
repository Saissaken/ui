import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Schema } from "effect"
import { toastProgressFixture as f } from "tests/fixtures/toast-progress.ts"
import { mountEffect } from "../../effect/mount"

const FixtureMessage = UiSchema.TaggedEnum({
  ToggledBar: {},
})

// The toaster belongs to one page.
function fixture() {
  const toast = createToaster()
  const run = (show: () => unknown) => () => {
    show()
    return undefined
  }

  return Html.component({
    name: "Fixture",
    model: Schema.Boolean,
    message: FixtureMessage,
  }).make({
    init: () => true,
    update: ($, message) =>
      FixtureMessage.match(message, { ToggledBar: () => !$.model }),
    view: (h, bar) =>
      h.div.class("fixture").children(
        h.button("Before"),
        h.button
          .on(
            "click",
            run(() => toast(f.title, { id: f.id, duration: f.duration }))
          )
          .children(f.show),
        h.button
          .on(
            "click",
            run(() => toast(f.kept, { duration: Infinity }))
          )
          .children(f.keep),
        h.button
          .on(
            "click",
            run(() => toast.update(f.id, { title: f.updated }))
          )
          .children(f.update),
        h.button.on("click", () => FixtureMessage.ToggledBar()).children(f.bar),
        ToastRegion(h, {
          props: { toaster: toast },
          view: (region) =>
            region
              .region(h.section)
              .class("toast-region")
              .children(
                region.list(h.ol).children(
                  ...region.stateOf("region").toasts.map(({ toast: item }) => {
                    const part = { id: item.id }
                    return region
                      .root(h.li.key(item.id), part)
                      .class("toast")
                      .children(
                        region.title(h.div, part).children(String(item.title)),
                        bar && region.present("progress", part)
                          ? region.progress(h.div, part).class("toast-progress")
                          : null
                      )
                  })
                )
              ),
        })
      ),
  })
}

function mount(root: HTMLElement) {
  return mountEffect(fixture(), root)
}

export { fixture, mount }
