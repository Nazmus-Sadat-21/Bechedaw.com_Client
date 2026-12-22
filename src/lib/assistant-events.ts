const OPEN_ASSISTANT = "bechedaw:open-assistant"

/** Lets any page section open the floating assistant. */
export function openAssistant() {
  window.dispatchEvent(new Event(OPEN_ASSISTANT))
}

export function onOpenAssistant(listener: () => void) {
  window.addEventListener(OPEN_ASSISTANT, listener)
  return () => window.removeEventListener(OPEN_ASSISTANT, listener)
}
