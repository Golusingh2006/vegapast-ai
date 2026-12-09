import React from 'react'
import { AlertTriangle, X } from 'lucide-react'

function ConfirmModal({
  isOpen,
  title = 'Confirm Action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDestructive = false,
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4'
      role='dialog'
      aria-modal='true'
      onClick={onCancel}
    >
      <div
        className='w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-center gap-3'>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDestructive ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'
              }`}
            >
              <AlertTriangle className='h-5 w-5' />
            </div>
            <div>
              <h3 className='text-base font-semibold text-slate-900 m-0'>{title}</h3>
              <p className='mt-1 text-sm text-slate-600'>{message}</p>
            </div>
          </div>
          <button
            type='button'
            onClick={onCancel}
            aria-label='Close dialog'
            className='rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        <div className='mt-6 flex items-center justify-end gap-2.5'>
          <button
            type='button'
            disabled={isBusy}
            onClick={onCancel}
            className='rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60'
          >
            {cancelLabel}
          </button>
          <button
            type='button'
            disabled={isBusy}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm disabled:opacity-60 ${
              isDestructive
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-blue-600 hover:brightness-110'
            }`}
          >
            {isBusy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
