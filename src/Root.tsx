import { useSyncExternalStore } from 'react'
import { Theme } from '@radix-ui/themes'
import App from './App.tsx'

const dark = window.matchMedia('(prefers-color-scheme: dark)')
const subscribe = (cb: () => void) => {
  dark.addEventListener('change', cb)
  return () => dark.removeEventListener('change', cb)
}

export function Root() {
  const isDark = useSyncExternalStore(subscribe, () => dark.matches)
  return (
    <Theme
      appearance={isDark ? 'dark' : 'light'}
      accentColor="indigo"
      grayColor="slate"
      radius="medium"
      scaling="95%"
      panelBackground="solid"
    >
      <App />
    </Theme>
  )
}

