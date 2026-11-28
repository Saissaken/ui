import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  createPaginationController,
  Pagination,
  type PaginationController,
} from "@ui-sdk/effect/pagination"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import type { Variant } from "./variants"

const VariantMessage = UiSchema.TaggedEnum({
  Paged: { page: Schema.Number },
})

function variantPagination(
  variant: Variant,
  env: Env,
  controller: PaginationController | undefined
) {
  const text = variant.steps === "text"
  const getHref = variant.links
    ? (target: number) => `#kitchen-${variant.id}-${target}`
    : undefined

  // Runs before the change, so it can cancel it, and logs it.
  function onPageChange(
    next: number,
    details: { reason: string; source?: string; cancel: () => void }
  ) {
    if (variant.cancel) {
      details.cancel()
      return
    }
    env.log(`pageChange ${next} (${details.reason}, ${details.source})`)
  }

  return Html.component({
    name: "VariantPagination",
    model: Schema.Number,
    message: VariantMessage,
  }).make({
    init: () => 1,
    update: (_$, message) =>
      VariantMessage.match(message, { Paged: ({ page }) => page }),
    view: (h, page) =>
      Pagination(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { page }),
          getHref,
          controller,
          onPageChange,
        },
        onEmit: (event) =>
          event._tag === "PageChange" && variant.controlled
            ? VariantMessage.Paged({ page: event.args[0] })
            : undefined,
        view: (pagination) => {
          // Parts are links with `getHref`, and buttons without.
          const tag = () => (getHref ? h.a : h.button)
          const step = (
            name: "first" | "previous" | "next" | "last",
            label: string | undefined,
            children: string
          ) => {
            const part = pagination[name](tag()).class(classes.step)
            return pagination
              .item(h.li.key(name))
              .children(
                (label ? part.attr("aria-label", label) : part).children(
                  children
                )
              )
          }
          return pagination
            .root(h.nav)
            .attr("aria-label", variant.title)
            .children(
              pagination
                .list(h.ul)
                .class(classes.list)
                .children(
                  text ? null : step("first", "First page", "«"),
                  step(
                    "previous",
                    text ? undefined : "Previous page",
                    text ? "‹ Previous" : "‹"
                  ),
                  ...pagination.stateOf("list").items.map((item) =>
                    pagination.item(h.li.key(String(item))).children(
                      typeof item === "number"
                        ? pagination
                            .link(tag(), { page: item, id: String(item) })
                            .class(classes.link)
                            .children(String(item))
                        : pagination
                            .ellipsis(h.span)
                            .class(classes.ellipsis)
                            .children("…")
                    )
                  ),
                  step(
                    "next",
                    text ? undefined : "Next page",
                    text ? "Next ›" : "›"
                  ),
                  text ? null : step("last", "Last page", "»")
                )
            )
        },
      }),
  })
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    const controller = variant.controller
      ? createPaginationController()
      : undefined
    if (controller) {
      env.controls([
        ["next()", () => controller.next()],
        ["previous()", () => controller.previous()],
        ["first()", () => controller.first()],
        ["last()", () => controller.last()],
        ["setPage(5)", () => controller.setPage(5)],
        ["getPage()", () => controller.getPage()],
        ["getPageCount()", () => controller.getPageCount()],
      ])
    }
    void mountEffect(variantPagination(variant, env, controller), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { mount }
