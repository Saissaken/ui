import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  NavigationMenu,
  type NavigationMenuApi,
} from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import {
  hasViewport,
  href,
  items,
  moreLinks,
  nestedLinks,
  type Item,
  type Variant,
} from "./variants"

const VariantModel = Schema.Struct({
  value: Schema.NullOr(Schema.String),
  grown: Schema.Boolean,
})

const VariantMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.NullOr(Schema.String) },
  Grew: {},
})
type VariantMessage = typeof VariantMessage.Type

// One card's navigation menu. The select outside the menu, for controlled
// variants, shares its value through a listener the subscription attaches.
function variantMenu(variant: Variant, env: Env) {
  return Html.component({
    name: "VariantMenu",
    model: VariantModel,
    message: VariantMessage,
  }).make({
    init: () => ({ value: null, grown: false }),
    update: ($, message) =>
      VariantMessage.match(message, {
        Changed: ({ value }) => $.evolve({ value }),
        Grew: () => $.evolve({ grown: !$.model.grown }),
      }),
    subscriptions: () => [
      Subscription.direct<null, VariantMessage>(
        "select",
        undefined,
        null,
        (_context, { emit }) => {
          const select = env.select
          if (!select) {
            return () => {}
          }
          const change = () =>
            emit(VariantMessage.Changed({ value: select.value || null }))
          select.addEventListener("change", change)
          return () => select.removeEventListener("change", change)
        }
      ),
    ],
    view: (h, model) => {
      const chevron = () =>
        h.svg
          .class(classes.chevron)
          .attrs({ viewBox: "0 0 12 12", fill: "none", "aria-hidden": "true" })
          .children(
            h.path.attrs({
              d: "M3 4.5 6 7.5l3-3",
              stroke: "currentColor",
              "stroke-width": "1.5",
              "stroke-linecap": "round",
            })
          )

      type Parts = Parameters<
        NonNullable<Parameters<typeof NavigationMenu>[1]["view"]>
      >[0]
      // A link's only key is an id the other adapters generate per link, so
      // its href, unique per variant, tells links apart here.
      const link = (
        menu: Parts,
        label: string,
        description?: string,
        closeOnSelect?: boolean
      ) =>
        h.li.key(label).children(
          menu
            .link(h.a, { id: href(variant, label), closeOnSelect })
            .class(classes.link)
            .attr("href", href(variant, label))
            .children(
              h.span.class(classes.linkTitle).children(label),
              description
                ? h.span.class(classes.linkDescription).children(description)
                : null
            )
        )

      // A vertical menu inside the first panel, whose content is its own popup.
      const nested = (parent: NavigationMenuApi, item: string) =>
        NavigationMenu(h, {
          props: {
            orientation: "vertical",
            parent: { api: parent, item },
            onValueChange: (value, { reason }) =>
              env.log(`nested valueChange ${value} (${reason})`),
          },
          view: (menu) => {
            const value = "learn"
            return menu
              .root(h.div)
              .class(classes.nestedRoot)
              .children(
                menu
                  .list(h.ul)
                  .class(classes.list)
                  .children(
                    menu.item(h.li, { value }).children(
                      menu
                        .trigger(h.button, { value })
                        .class(classes.trigger)
                        .children("Learn ", chevron()),
                      menu.present("content", { value })
                        ? menu
                            .content(h.div, { value })
                            .class(classes.nestedContent)
                            .children(
                              h.ul
                                .class(classes.links)
                                .children(
                                  ...nestedLinks.map((label) =>
                                    link(menu, label)
                                  )
                                )
                            )
                        : null
                    )
                  )
              )
          },
        })

      const panel = (menu: Parts, item: Item) => {
        const first = item.value === "products"
        const grown = first && model.grown
        const menuCloses = variant.options?.closeOnSelect ?? true
        const links =
          first && variant.body === "long"
            ? Array.from({ length: 30 }, (_, index) => ({
                label: `Product ${index + 1}`,
                description: "",
              }))
            : item.links
        const props = {
          value: item.value,
          ...variant.content,
          anchor: hasViewport(variant) ? undefined : env.anchor,
        }
        return menu.present("content", props)
          ? menu
              .content(h.div.key(item.value), props)
              .class(classes.content(variant, item.value, grown))
              .children(
                h.ul
                  .class(classes.links)
                  .children(
                    ...links.map((entry, index) =>
                      link(
                        menu,
                        entry.label,
                        entry.description,
                        variant.linkCloseOnSelect && index === 0
                          ? !menuCloses
                          : undefined
                      )
                    ),
                    ...(grown
                      ? moreLinks.map((label) => link(menu, label))
                      : [])
                  ),
                first && variant.body === "dynamic"
                  ? h.button
                      .class(classes.more)
                      .on("click", () => VariantMessage.Grew())
                      .children(grown ? "Show less" : "Show more")
                  : null,
                first && variant.body === "nested"
                  ? nested(menu.api, item.value)
                  : null
              )
          : null
      }

      return NavigationMenu(h, {
        props: {
          ...variant.options,
          ...(variant.controlled && { value: model.value }),
          container: env.container,
          controller: env.controller,
          onValueChange: (next, details) => {
            env.log(`valueChange ${next} (${details.reason})`)
            // The select shows the controlled value, as the menu does.
            if (variant.controlled && !details.canceled && env.select) {
              env.select.value = next ?? ""
            }
          },
          onOpenChangeComplete: (open) => env.log(`openChangeComplete ${open}`),
        },
        onEmit: (event) =>
          event._tag === "ValueChange" && variant.controlled
            ? VariantMessage.Changed({ value: event.args[0] })
            : undefined,
        view: (menu) => {
          // The other adapters move an open content into the viewport with
          // a portal. Here the view renders it there instead of in its item.
          const inViewport = (value: string) =>
            hasViewport(variant) && menu.api.internal.inViewport(value)
          return menu
            .root(h.nav)
            .attr("id", env.navId)
            .attr("aria-label", `Main ${variant.id}`)
            .class(classes.root)
            .children(
              menu
                .list(h.ul)
                .class(classes.list)
                .children(
                  ...items.map((item) =>
                    menu
                      .item(h.li.key(item.value), { value: item.value })
                      .children(
                        menu
                          .trigger(h.button, {
                            value: item.value,
                            disabled: variant.disabled === item.value,
                          })
                          .class(classes.trigger)
                          .children(`${item.label} `, chevron()),
                        inViewport(item.value) ? null : panel(menu, item)
                      )
                  ),
                  menu.item(h.li.key("pricing")).children(
                    menu
                      .link(h.a, {
                        id: href(variant, "pricing"),
                        current: variant.activeLink !== false,
                      })
                      .class(classes.topLink)
                      .attr("href", href(variant, "pricing"))
                      .children("Pricing")
                  )
                ),
              menu.indicator(h.div).class(classes.indicator),
              hasViewport(variant)
                ? menu
                    .viewport(h.div, {
                      ...(variant.viewport || {}),
                      anchor: env.anchor,
                    })
                    .class(classes.viewport(variant.animation))
                    .children(
                      ...items.map((item) =>
                        inViewport(item.value) ? panel(menu, item) : null
                      )
                    )
                : null
            )
        },
      })
    },
  })
}

function mount(root: HTMLElement) {
  // The shell names the frameworks it links to, and Effect isn't one of them yet.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(variantMenu(variant, env), slot)
  })
  document.title = "Navigation menu kitchen sink · Effect"
}

export { mount }
