import { Html } from "@effect/ui/html"
import {
  createScrollAreaController,
  ScrollArea,
} from "@ui-sdk/effect/scroll-area"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import {
  fadeBottom,
  fadeBottomStyle,
  fadeTop,
  fadeTopStyle,
  kitchenSink,
  rootClass,
  variantControls,
  viewportClass,
  type Env,
} from "./shell"
import { fillContent, type Variant } from "./variants"

type Orientation = "vertical" | "horizontal"

// One card's scroll area. Each card mounts its own root, as the other
// frameworks' do, so the variant and its controller are closed over.
function fixture(variant: Variant, controller = createScrollAreaController()) {
  const { scrollbars } = variant
  return Html.component({
    name: "VariantScrollArea",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      ScrollArea(h, {
        props: { ...variant.options, controller },
        view: (area) => {
          const scrollbar = (orientation: Orientation) => {
            const props = { id: orientation, orientation }
            return area
              .scrollbar(h.div.key(orientation), props)
              .class(classes.scrollbar)
              .children(area.thumb(h.div, props).class(classes.thumb))
          }
          return area
            .root(h.div)
            .class(rootClass(variant))
            .children(
              area
                .viewport(h.div)
                .class(viewportClass(variant))
                .children(area.content(h.div).class(classes.content)),
              variant.fade
                ? h.div
                    .key("fade-top")
                    .class(fadeTop)
                    .attr("style", fadeTopStyle)
                : null,
              variant.fade
                ? h.div
                    .key("fade-bottom")
                    .class(fadeBottom)
                    .attr("style", fadeBottomStyle)
                : null,
              scrollbars === "vertical" || scrollbars === "both"
                ? scrollbar("vertical")
                : null,
              scrollbars === "horizontal" || scrollbars === "both"
                ? scrollbar("horizontal")
                : null,
              scrollbars === "both"
                ? area.corner(h.div).class(classes.corner)
                : null,
              variant.jump
                ? area
                    .scrollToEnd(h.button)
                    .class(classes.jump)
                    .children("Jump to latest")
                : null
            )
        },
      }),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env: Env) => {
    const controller = createScrollAreaController()
    void mountEffect(fixture(variant, controller), slot).then(() => {
      // The content is plain DOM, filled once its element is in the page, so
      // every framework shows the same.
      const content = slot.querySelector<HTMLElement>(
        '[data-slot="scroll-area-content"]'
      )!
      fillContent(content, variant)
      variantControls(variant, content, controller, env)
    })
  })
  document.title = "Scroll Area kitchen sink · Effect"
}

export { fixture, mount }
