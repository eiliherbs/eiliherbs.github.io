import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type DialogProps = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

export function Dialog({ open, title, onClose, children }: DialogProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="w-full max-w-lg rounded-2xl bg-alabaster text-charcoal shadow-2xl"
      onClose={() => {
        if (open) onClose()
      }}
    >
      <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="font-serif text-3xl leading-tight text-olive">{title}</h2>
          <button
            type="button"
            className="text-sm font-semibold text-terracotta"
            onClick={onClose}
          >
            {t('auth.close')}
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
