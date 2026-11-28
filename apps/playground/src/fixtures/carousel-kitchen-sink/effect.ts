import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { carousel as carouselPrimitive } from "@ui-sdk/core/carousel"
import {
  Carousel,
  type CarouselController,
  createCarouselController,
} from "@ui-sdk/effect/carousel"
import { contents, createConnected } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { slideBasis, slideCount, type Variant } from "./variants"

// The adapter has no connected carousel yet, so the parts outside the
// carousel are made here from the helper `ConnectedPopover` is.
const ConnectedCarousel = createConnected(carouselPrimitive, {
  previous: { type: "button" },
  next: { type: "button" },
  "play-toggle": { type: "button" },
  "indicator-group": {},
  indicator: { type: "button" },
})

const slides = Array.from({ length: slideCount }, (_, index) => index + 1)

const VariantMessage = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number },
})
type H = Html.H<typeof VariantMessage.Type>

// The parts of `Carousel`, or of `ConnectedCarousel` outside it.
type Parts = {
  readonly previous: CarouselParts["previous"]
  readonly next: CarouselParts["next"]
  readonly playToggle: CarouselParts["playToggle"]
  readonly indicatorGroup: CarouselParts["indicatorGroup"]
  readonly indicator: CarouselParts["indicator"]
  readonly playing: boolean
}
type CarouselParts = Parameters<
  NonNullable<Parameters<typeof Carousel>[1]["view"]>
>[0]

function controls(h: H, variant: Variant, parts: Parts) {
  return h.div.class(classes.controls).children(
    parts.previous(h.button).class(classes.step).children("Previous"),
    parts.next(h.button).class(classes.step).children("Next"),
    variant.toggle
      ? parts
          .playToggle(h.button)
          .class(classes.toggle)
          .children(parts.playing ? "Stop rotation" : "Start rotation")
      : null,
    parts
      .indicatorGroup(h.div)
      .class(classes.indicators)
      .attr("aria-label", "Choose a slide")
      .children(
        ...slides.map((slide) =>
          parts
            // Indicators are told apart by their ids, so each is given one.
            .indicator(
              (variant.links
                ? h.a.attr("href", `#kitchen-${variant.id}-${slide}`)
                : h.button
              ).key(String(slide)),
              { id: h.id("indicator", slide) }
            )
            .class(classes.indicator)
            .attr("aria-label", `Slide ${slide}`)
        )
      )
  )
}

function variantCarousel(
  variant: Variant,
  env: Env,
  controller: CarouselController | undefined
) {
  return Html.component({
    name: "VariantCarousel",
    model: Schema.Number,
    message: VariantMessage,
  }).make({
    init: () => 1,
    update: (_$, message) =>
      VariantMessage.match(message, { Paged: ({ page }) => page }),
    view: (h, page) =>
      contents(h).children(
        Carousel(h, {
          props: {
            ...variant.options,
            ...(variant.controlled && { page }),
            controller,
            onPageChange: (next, details) => {
              if (variant.cancel) {
                return details.cancel()
              }
              env.log(
                `pageChange ${next} (${details.reason}, ${details.source})`
              )
            },
            onPlayingChange: (playing, details) =>
              env.log(`playingChange ${playing} (${details.reason})`),
          },
          onEmit: (event) =>
            event._tag === "PageChange" && variant.controlled
              ? VariantMessage.Paged({ page: event.args[0] })
              : undefined,
          view: (carousel) =>
            carousel
              .root(h.div)
              .class(classes.root)
              .attr("aria-label", variant.title)
              .children(
                carousel
                  .viewport(h.div)
                  .class(classes.viewport)
                  .children(
                    carousel
                      .content(h.div)
                      .class(classes.content)
                      .children(
                        ...slides.map((slide, index) =>
                          carousel
                            // Slides are told apart by their ids, so each is given one.
                            .item(h.div.key(String(slide)), {
                              id: h.id("slide", slide),
                            })
                            .class(classes.slide)
                            .style({ flexBasis: slideBasis(variant, index) })
                            .children(String(slide))
                        )
                      )
                  ),
                variant.outside
                  ? null
                  : controls(h, variant, {
                      ...carousel,
                      playing: carousel.stateOf("play-toggle").playing,
                    })
              ),
        }),
        variant.outside && controller
          ? ConnectedCarousel(h, {
              props: { controller },
              view: (remote) =>
                controls(h, variant, {
                  ...remote,
                  playing: !!remote.stateOf("play-toggle")?.playing,
                }),
            })
          : null
      ),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const controller =
      variant.controller || variant.outside
        ? createCarouselController()
        : undefined
    if (controller && variant.controller) {
      env.controls([
        ["next()", () => controller.next()],
        ["previous()", () => controller.previous()],
        ["setPage(4)", () => controller.setPage(4)],
        ["play()", () => controller.play()],
        ["pause()", () => controller.pause()],
        ["getPage()", () => controller.getPage()],
        ["getPageCount()", () => controller.getPageCount()],
      ])
    }
    void mountEffect(variantCarousel(variant, env, controller), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
