import { Html } from "@effect/ui/html"
import { Collapsible } from "@ui-sdk/effect/collapsible"
import { createTimelineController, Timeline } from "@ui-sdk/effect/timeline"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

// One card's timeline. Each card mounts its own root, as the other
// frameworks' do, so the variant, its controller and its log are closed over.
function fixture(variant: Variant, env: Env) {
  const controller = variant.controller ? createTimelineController() : undefined
  if (controller) {
    env.controls([
      ['focus("shipped")', () => controller.focus("shipped")],
      ["focus()", () => controller.focus()],
    ])
  }
  return Html.component({
    name: "VariantTimeline",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Timeline(h, {
        props: { ...variant.options, controller },
        view: (timeline) =>
          timeline
            .root(h.div)
            .class(classes.root)
            .attr("aria-label", variant.title)
            .children(
              ...variant.events.map((event) => {
                // Parts inside an item take its value and status, which the
                // other adapters read from the item around them.
                const item = { value: event.value, status: event.status }
                return timeline
                  .item(h.div.key(event.value), item)
                  .class(classes.item)
                  .on("focus", () => {
                    env.log(`focus ${event.value}`)
                    return undefined
                  })
                  .children(
                    timeline.marker(h.div, item).class(classes.marker),
                    timeline.connector(h.div, item).class(classes.connector),
                    timeline
                      .title(h.div, item)
                      .class(classes.title)
                      .children(event.title),
                    timeline
                      .time(h.time, item)
                      .class(classes.time)
                      .attr("datetime", event.dateTime)
                      .children(event.time),
                    timeline
                      .description(h.div, item)
                      .class(classes.description)
                      .children(event.description),
                    event.link
                      ? h.a
                          .class(classes.link)
                          .attr("href", `#${event.value}`)
                          .children(event.link)
                      : null,
                    variant.details
                      ? Collapsible(h, {
                          key: event.value,
                          view: (collapsible) =>
                            collapsible
                              .root(h.div)
                              .class("col-start-2")
                              .children(
                                collapsible
                                  .trigger(h.button)
                                  .class(classes.link)
                                  .children("Details"),
                                collapsible.present("panel")
                                  ? collapsible
                                      .panel(h.div)
                                      .class(classes.description)
                                      .children(
                                        `Handled by the ${event.title.toLowerCase()} team.`
                                      )
                                  : null
                              ),
                        })
                      : null
                  )
              })
            ),
      }),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { fixture, mount }
