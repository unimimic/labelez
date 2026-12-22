import { createContext, useState, useEffect } from 'react'
import paper from 'paper'
import { setActivePaperScope } from '@renderer/components/canvas/canvasController'

const PaperContext = createContext<{
  scope: null | paper.PaperScope
}>({
  scope: null
})

export default PaperContext

interface ContextProviderProps {
  children: JSX.Element | JSX.Element[]
}

export function PaperProvider({ children }: ContextProviderProps): JSX.Element {
  const [scope, setScope] = useState<null | paper.PaperScope>(null)

  useEffect(() => {
    const existing = paper.PaperScope.get(1)
    const activeScope = existing ?? new paper.PaperScope()
    setActivePaperScope(activeScope)
    setScope(activeScope)
    return () => {
      setActivePaperScope(null)
    }
  }, [])

  return <PaperContext.Provider value={{ scope }}>{children}</PaperContext.Provider>
}
