import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

const ToastContext = createContext<(msg: string) => void>(() => {})

/** Avisos breves y accesibles (región aria-live). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)
  const [visible, setVisible] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((msg: string) => {
    window.clearTimeout(timer.current)
    setMessage(msg)
    setVisible(true)
    timer.current = window.setTimeout(() => setVisible(false), 2600)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
        <p
          data-visible={visible}
          className="translate-y-4 bg-forest px-5 py-3 text-small text-ivory opacity-0 transition-[opacity,transform] duration-400 ease-[var(--ease-out-expo)] data-[visible=true]:translate-y-0 data-[visible=true]:opacity-100"
        >
          {message}
        </p>
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
