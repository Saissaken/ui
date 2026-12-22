import { hydrateEffect } from "../../ssr/effect-hydrate"
import { fixture } from "./effect"

// Server renders in Node, then the client hydrates. Every mismatch is
// recorded, and the server's markup is kept for specs that read it.
async function mount(root: HTMLElement) {
  await hydrateEffect(root, fixture())
  const page = window as unknown as {
    __serverHtml: string
    __serverMarkup: string
  }
  page.__serverMarkup = page.__serverHtml
}

export { fixture, mount }
