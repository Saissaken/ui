import { carousel } from "@ui-sdk/core/carousel"
import { createParts } from "./create-parts"

/**
 * A region of slides that scroll a page at a time. Name it with `aria-label`.
 * Its `view` gets the parts: `root`, `viewport`, `content`, `item`, `previous`, `next`, `indicatorGroup`, `indicator` and `playToggle`.
 * @stable
 */
const Carousel = createParts(carousel, {
  root: "div",
  viewport: "div",
  content: "div",
  item: "div",
  previous: "button",
  next: "button",
  "indicator-group": "div",
  indicator: "div",
  "play-toggle": "button",
})

export { createCarouselController } from "@ui-sdk/core/carousel"
export type {
  CarouselAlign,
  CarouselApi,
  CarouselContentState,
  CarouselControlProps,
  CarouselController,
  CarouselIndicatorGroupState,
  CarouselIndicatorProps,
  CarouselIndicatorState,
  CarouselItemState,
  CarouselNextState,
  CarouselOptions,
  CarouselOrientation,
  CarouselPageChangeReason,
  CarouselPageOptions,
  CarouselPlayToggleState,
  CarouselPlayingChangeReason,
  CarouselPlayingOptions,
  CarouselPreviousState,
  CarouselPrimitive,
  CarouselSlidesPerPage,
  CarouselState,
  CarouselStepState,
  CarouselViewportState,
} from "@ui-sdk/core/carousel"

export { Carousel }
