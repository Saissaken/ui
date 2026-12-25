const waiting = new Map<() => void, Element>()
let additions: MutationObserver | undefined

function stopWhenIdle() {
  if (!waiting.size) {
    additions?.disconnect()
    additions = undefined
  }
}

function connectWaiting() {
  for (const [connected, el] of waiting) {
    if (el.isConnected) {
      waiting.delete(connected)
      connected()
    }
  }
  stopWhenIdle()
}

/** Runs `connected` once `el` is in its document, now if it is. Returns a function that stops waiting. */
function whenConnected(el: Element, connected: () => void) {
  if (el.isConnected) {
    connected()
    return () => {}
  }
  waiting.set(connected, el)
  additions ??= new MutationObserver(connectWaiting)
  additions.observe(el.ownerDocument, { childList: true, subtree: true })
  return () => {
    waiting.delete(connected)
    stopWhenIdle()
  }
}

export { whenConnected }
