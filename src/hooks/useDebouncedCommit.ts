"use client"

import * as React from "react"

/**
 * Local text state that mirrors a URL value. Edits are committed after `delay` ms;
 * external URL changes (back/forward, clear all) overwrite the local value.
 */
export function useDebouncedCommit(
  urlValue: string,
  commit: (value: string) => void,
  delay = 400
) {
  const [value, setValue] = React.useState(urlValue)
  const lastCommitted = React.useRef(urlValue)
  const commitRef = React.useRef(commit)

  React.useEffect(() => {
    commitRef.current = commit
  })

  React.useEffect(() => {
    if (urlValue !== lastCommitted.current) {
      lastCommitted.current = urlValue
      setValue(urlValue)
    }
  }, [urlValue])

  React.useEffect(() => {
    if (value === lastCommitted.current) return
    const timer = setTimeout(() => {
      lastCommitted.current = value
      commitRef.current(value)
    }, delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return [value, setValue] as const
}
