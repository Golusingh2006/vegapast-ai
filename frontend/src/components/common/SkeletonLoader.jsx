import React from 'react'

export function PageSkeleton() {
  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse'>
      <div className='h-8 w-64 rounded-xl bg-slate-200' />
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
        <div className='h-40 rounded-2xl bg-white border border-slate-200 shadow-sm' />
        <div className='h-40 rounded-2xl bg-white border border-slate-200 shadow-sm' />
        <div className='h-40 rounded-2xl bg-white border border-slate-200 shadow-sm' />
      </div>
      <div className='h-64 rounded-2xl bg-white border border-slate-200 shadow-sm' />
    </div>
  )
}

export function CardSkeleton({ rows = 3 }) {
  return (
    <div className='rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4 animate-pulse'>
      <div className='h-5 w-44 rounded-lg bg-slate-200' />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className='h-12 w-full rounded-xl bg-slate-100' />
      ))}
    </div>
  )
}
