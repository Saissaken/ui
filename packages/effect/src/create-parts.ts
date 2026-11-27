// `createParts`: a primitive as an Effect UI headless component, with a part
// for each slot named in `tags`, typed and read from the primitive's schema.
import type {
  Attrs,
  OptionsOf,
  Part,
  Primitive,
  PrimitiveInstance,
  PropSpec,
  PropsOf,
  SlotName,
  StateOf,
  TypesOf,
} from "@ui-sdk/core"
import {
  attrs as partAttrs,
  keep,
  noteEarlyText,
  partState,
  present as isPresent,
  ref,
  renderVersion,
  schemaOf,
  takeOwnId,
  unwatched,
  yieldToAuthor,
} from "@ui-sdk/core/renderer"
import { Component, Mount, Subscription, UiSchema, type View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Effect, Schema, SchemaTransformation, Stream } from "effect"

// What an instance of the component holds beside its Model's version: the
// core instance, made on its first render, and the latest props and controls.
class Core {
  instance: PrimitiveInstance | undefined = undefined
  props: Record<string, unknown> | undefined = undefined
  id = ""
  // While the props are handed over in a render, which then shows what they change.
  applying = false
  // The subscription's `emit`, while the instance runs in a page.
  emit: ((message: CoreMessage) => void) | undefined = undefined
  // A callback per `on<Name>` option, the same for the instance's life.
  callbacks: Record<string, (...args: unknown[]) => unknown> = {}
}

// Never on the wire: the server's page state and history entries hold `null`,
// and a client render that adopts them makes its own instance, with the same ids.
const CoreSlot = Schema.Null.pipe(
  Schema.decodeTo(
    Schema.declare((value): value is Core => value instanceof Core, {
      identifier: "UiSdk.Core",
    }),
    SchemaTransformation.transform({
      decode: () => new Core(),
      encode: () => null,
    })
  )
)

const CoreModel = Schema.Struct({ version: Schema.Number, core: CoreSlot })
type CoreModel = typeof CoreModel.Type

const CoreMessage = UiSchema.TaggedEnum({
  // The instance changed something that affects rendering.
  Rendered: { version: Schema.Number },
  // The instance called an `on<Name>` option, and nothing canceled it.
  Called: { name: Schema.String, args: Schema.Array(Schema.Unknown) },
})
type CoreMessage = typeof CoreMessage.Type

// Options and part props are functions and class instances too, like a
// controller, so they're compared by identity and never encoded.
const Opaque = Schema.declare(
  (value): value is Record<string, unknown> =>
    typeof value === "object" && value !== null,
  { identifier: "UiSdk.Options" }
)

// The element a part binds: its part, the same object while its key holds.
const BindArgs = Schema.Struct({
  part: Schema.declare((value): value is Part => typeof value === "object", {
    identifier: "UiSdk.Part",
  }),
})

// Effect UI writes the attributes, and core attaches the events and the
// attributes it keeps current by itself, like the highlighted item's.
const host = { by: "framework", attaches: [] } as const

/**
 * Binds a part to its element while it's in the page. A part keyed anew, like
 * an item given another value, binds in its place.
 */
const BindPart = Mount.makeStream(
  "BindPart",
  { args: BindArgs },
  (node: unknown, args, changes) =>
    Stream.callback<never>(() =>
      // A part goes on any element, so the host node isn't typed.
      Effect.acquireRelease(
        Effect.sync(() => {
          const el = node as HTMLElement
          let current = ref(args.part, host)
          current(el)
          return (next: Part) => {
            const bind = ref(next, host)
            if (bind !== current) {
              current(null)
              current = bind
              current(el)
            }
          }
        }).pipe(
          Effect.tap((rebind) =>
            Effect.forkScoped(
              Stream.runForEach(changes, ({ part }) =>
                Effect.sync(() => rebind(part))
              )
            )
          )
        ),
        () => Effect.sync(() => ref(args.part, host)(null))
      ).pipe(Effect.andThen(Effect.never))
    )
)

// A parser function reads an attribute, which only custom elements have.
const kindOf = (spec: PropSpec) =>
  typeof spec === "string"
    ? spec
    : typeof spec === "object"
      ? spec.kind
      : "value"

// "tab-icon" is "TabIcon", and "tabIcon" for a part's key.
const pascal = (name: string) =>
  name.replace(/(^|-)(\w)/g, (_, _dash, char: string) => char.toUpperCase())
const camel = (name: string) =>
  name.replace(/-(\w)/g, (_, char: string) => char.toUpperCase())

// A list's api, whose items' values key their parts.
type ListApi = { internal: { keyOf: (value: unknown) => string } }

// Joins what the part adds to what the author gave, where the browser reads a list.
function joined(name: string, author: string, own: string) {
  if (name === "class") {
    return `${author} ${own}`
  }
  if (name === "style") {
    return `${own.replace(/;?\s*$/, ";")}${author}`
  }
  return own
}

/**
 * A part's attributes over the author's, as the other adapters merge them:
 * the part's win, but for an `id` and what `yieldToAuthor` leaves to the
 * author. Classes join, and the author's style comes after the part's.
 */
function mergeAttrs(author: Readonly<Record<string, string>>, attrs: Attrs) {
  const own = yieldToAuthor(attrs, (name) => author[name] != null)
  const result: Record<string, string | undefined> = {}
  for (const name in own) {
    const value = own[name]
    if (value === undefined || (name === "id" && author.id != null)) {
      continue
    }
    const given = author[name]
    result[name] =
      given != null && (name === "class" || name === "style")
        ? joined(name, given, value)
        : value
  }
  return result
}

// The callbacks among a schema's props, as `on<Name>` keys. An action, like a
// menu's `onAction`, is one too.
const callbacksOf = (schema: Record<string, PropSpec>) =>
  Object.keys(schema).filter((key) =>
    ["callback", "action"].includes(kindOf(schema[key]))
  )

// The event an `on<Name>` option emits: `<Name>`, with the callback's arguments.
const eventOf = (key: string) => key.slice(2)

// "tab-icon" is `TabIcon`.
type Pascal<Name extends string> = Name extends `${infer Head}-${infer Tail}`
  ? `${Capitalize<Head>}${Pascal<Tail>}`
  : Capitalize<Name>
// "tab-icon" is `tabIcon`.
type Camel<Name extends string> = Uncapitalize<Pascal<Name>>

// The options that are callbacks.
type CallbackKeys<Options> = {
  [Key in keyof Options & `on${string}`]-?: NonNullable<Options[Key]> extends (
    ...args: never[]
  ) => unknown
    ? Key
    : never
}[keyof Options & `on${string}`]
type CallbackArgs<Options, Key extends keyof Options> = Parameters<
  Extract<NonNullable<Options[Key]>, (...args: never[]) => unknown>
>

/**
 * A component's events: `<Name>` for each `on<Name>` option, with the
 * arguments it was called with, sent once nothing canceled the change.
 * @stable
 */
type PartsEvents<Options> = {
  [Key in CallbackKeys<Options>]: Key extends `on${infer Name}`
    ? {
        readonly _tag: Name
        readonly args: Readonly<CallbackArgs<Options, Key>>
      }
    : never
}[CallbackKeys<Options>]

// Every slot's props may be left out when none of them is required.
type PartArgs<Props> = {} extends Props ? [props?: Props] : [props: Props]

/**
 * What the `view` closure of a component `createParts` made gets: the
 * instance's state and api, whether a slot's element should exist, a slot's
 * state, and a part for each slot named in `tags`, in camel case.
 * @stable
 */
type Parts<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
> = {
  /** The core instance, with its `get()`, `part()` and `api`. */
  readonly instance: ReturnType<P>
  /** The methods its definition declares, like Tabs' `setValue`. */
  readonly api: TypesOf<P>["api"]
  /** The instance's state, as this render shows it. */
  readonly state: TypesOf<P>["state"]
  /** Whether a slot's element should exist, like a selected tab's panel. */
  present: <S extends SlotName<P>>(slot: S, props?: PropsOf<P, S>) => boolean
  /** A slot's state, which its data attributes show too. */
  stateOf: <S extends SlotName<P>>(
    slot: S,
    props?: PropsOf<P, S>
  ) => StateOf<P, S>
} & {
  readonly [S in keyof Tags & SlotName<P> as Camel<S & string>]: View.Part<
    string,
    PartArgs<PropsOf<P, S>>
  >
}

/**
 * The headless component `createParts` makes: its props are the primitive's
 * options, and its events are their callbacks.
 * @stable
 */
type PartsComponent<
  P extends Primitive,
  Tags extends { [S in SlotName<P>]?: string },
> = Component.Headless<
  OptionsOf<P>,
  PartsEvents<OptionsOf<P>>,
  Parts<P, Tags>,
  never,
  never,
  never
>

/**
 * A primitive as a headless Effect UI component: its props are the
 * primitive's options, its events their callbacks, and its parts the slots
 * named in `tags`, in camel case. The consumer's `view` closure applies each
 * part to an element of its own, like `tabs.tab(h.button, { value })`, and
 * reads `present` for parts that come and go, like a tab's panel.
 *
 * A callback option runs as it's called, so it can cancel the change, and
 * the component emits it as the event `<Name>` after, with its arguments,
 * for the consumer's `onEmit`. Each part takes the slot's props, and the
 * element's own attributes from the consumer's chain, which win for an `id`.
 *
 * @example
 * const Tabs = createParts(tabs, { list: "div", tab: "button", panel: "div" })
 * @stable
 */
function createParts<
  P extends Primitive,
  const Tags extends { [S in SlotName<P>]?: string },
>(primitive: P, tags: Tags) {
  const schema = schemaOf(primitive)
  const name = pascal(primitive.name)
  const callbacks = callbacksOf(schema.options)
  const keyed = new Set(
    Object.entries(schema.slots).flatMap(([slot, props]) =>
      Object.values(props).some((spec) => kindOf(spec) === "key") ? [slot] : []
    )
  )
  // `id` props a slot makes unique when they're left out.
  const ids = Object.fromEntries(
    Object.entries(schema.slots).map(([slot, props]) => [
      slot,
      Object.keys(props).filter((prop) => kindOf(props[prop]) === "id"),
    ])
  )

  // Typed by `PartsEvents`, so the Schema only checks the tags.
  const Events: Schema.Codec<any, any> =
    callbacks.length === 0
      ? Schema.Never
      : UiSchema.TaggedEnum(
          Object.fromEntries(
            callbacks.map((key) => [
              eventOf(key),
              { args: Schema.Array(Schema.Unknown) },
            ])
          )
        )

  // The options the instance gets: the props, with callbacks that also
  // emit their event, and the instance's id.
  function optionsOf(core: Core) {
    const options: Record<string, unknown> = { ...core.props, id: core.id }
    for (const key of callbacks) {
      options[key] = core.callbacks[key] ??= (...args: unknown[]) => {
        const result = (core.props?.[key] as Function | undefined)?.(...args)
        if (!(args[1] as { canceled?: boolean } | undefined)?.canceled) {
          core.emit?.(CoreMessage.Called({ name: eventOf(key), args }))
        }
        return result
      }
    }
    return options as OptionsOf<P>
  }

  // The instance, made on the first render with what it renders, and
  // handed new props on each render after.
  function instanceOf(core: Core, props: object, id: string) {
    if (!core.instance) {
      core.props = props as Record<string, unknown>
      core.id = id
      noteEarlyText()
      core.instance = unwatched(() => primitive(optionsOf(core)))
    } else if (core.props !== props) {
      core.props = props as Record<string, unknown>
      core.applying = true
      try {
        core.instance.setOptions(optionsOf(core))
      } finally {
        core.applying = false
      }
    }
    return core.instance as ReturnType<P>
  }

  // A slot's props, with `id` props left out made unique, and a keyed
  // part's id from its list's key.
  function slotProps(
    instance: PrimitiveInstance,
    slot: string,
    given: Record<string, unknown> | undefined,
    unique: (prop: string, key: string | undefined) => string
  ) {
    const props: Record<string, unknown> = { ...given }
    if (keyed.has(slot) && "value" in props) {
      props.id = (instance.api as ListApi).internal.keyOf(props.value)
    }
    for (const prop of ids[slot] ?? []) {
      if (props[prop] === undefined) {
        props[prop] = unique(slot, props.id as string | undefined)
      }
    }
    return props
  }

  return Html.component({
    name,
    props: Opaque,
    model: CoreModel,
    message: CoreMessage,
    events: Events,
  }).make({
    init: () => ({ version: 0, core: new Core() }),
    update: ($, message) =>
      CoreMessage.match(message, {
        Rendered: ({ version }) =>
          version === $.model.version ? $.model : $.evolve({ version }),
        Called: ({ name, args }) =>
          $.emit({ _tag: name, args } as never) as never,
      }),
    subscriptions: ({ model }) => [
      Subscription.direct<Core, CoreMessage>(
        "ui-sdk",
        undefined,
        model.core,
        (_context, { emit }) => {
          const core = model.core
          const instance = core.instance
          if (!instance) {
            return () => {}
          }
          core.emit = (message) => emit(message)
          // What reaches outside the instance, like its controller, starts
          // once it runs in a page, since a server never stops it.
          keep(instance)
          const unsubscribe = instance.subscribe(() => {
            if (!core.applying) {
              emit(CoreMessage.Rendered({ version: renderVersion(instance) }))
            }
          })
          return () => {
            unsubscribe()
            core.emit = undefined
            // Leaving the page settles a pending controller `open()` and detaches the controller.
            instance.destroy()
          }
        }
      ),
    ],
    parts: (p, model) => {
      const instance = instanceOf(
        model.core,
        p.props,
        `ui-sdk-${p.id("root")}`
      ) as unknown as PrimitiveInstance
      const unique = (slot: string, key: string | undefined) => p.id(slot, key)
      const partOf = (slot: string, props?: Record<string, unknown>) =>
        instance.part(slot, slotProps(instance, slot, props, unique) as never)

      const parts: Record<string, unknown> = {
        instance,
        get api() {
          return instance.api
        },
        get state() {
          return instance.get()
        },
        present: (slot: string, props?: Record<string, unknown>) =>
          isPresent(partOf(slot, props)),
        stateOf: (slot: string, props?: Record<string, unknown>) =>
          partState(partOf(slot, props)),
      }
      for (const slot in tags) {
        parts[camel(slot)] = p.part(
          (builder, props?: Record<string, unknown>) => {
            const part = partOf(slot, props)
            return builder
              .forward((node) => {
                const author = node.elementAttrs
                takeOwnId(part, author.id)
                return node.attrs(mergeAttrs(author, partAttrs(part)))
              })
              .onMount(BindPart({ part }))
          }
        )
      }
      return parts as Parts<P, Tags>
    },
  }) as unknown as PartsComponent<P, Tags>
}

export {
  createParts,
  type Parts,
  type PartsComponent,
  type PartsEvents,
  pascal,
}
