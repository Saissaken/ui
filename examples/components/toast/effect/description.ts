import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import { createToaster, ToastRegion } from "@ui-sdk/effect/toast"
import { Schema } from "effect"

const toast = createToaster()

const show = (open: () => unknown) => () => {
  open()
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
    contents(h).children(
      h.button
        .on(
          "click",
          show(() =>
            toast({
              title: "Event has been created",
              description: "Monday, January 3rd at 6:00pm",
            })
          )
        )
        .children("Show toast"),
      ToastRegion(h, {
        props: { toaster: toast },
        view: (region) =>
          region.region(h.section).children(
            region.list(h.ol).children(
              ...region.stateOf("region").toasts.map(({ toast: item }) => {
                const part = { id: item.id }
                return region
                  .root(h.li.key(item.id), part)
                  .children(
                    h.div
                      .attr("data-slot", "stack")
                      .children(
                        item.title != null
                          ? region
                              .title(h.div, part)
                              .children(String(item.title))
                          : null,
                        item.description != null
                          ? region
                              .description(h.div, part)
                              .children(String(item.description))
                          : null
                      )
                  )
              })
            )
          ),
      })
    ),
})

export { Example }
