'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { Toaster } from 'sonner' // Pastikan import dari 'sonner'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 60_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="bottom-right"
        // Mengaktifkan richColors agar varian success/error punya warna default yang bagus
        richColors
        // Menggunakan theme system bawaan sonner yang otomatis mendeteksi class 'dark' di html
        theme="system"
        toastOptions={{
          // Kita override style default agar match dengan token CSS global Anda
          style: {
            background: 'var(--background)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-sans)', // Menggunakan font utama aplikasi, bukan mono
            fontSize: '13px',
            borderRadius: 'var(--radius)', // Mengikuti radius tema global
            boxShadow: 'var(--shadow-md)',
          },
          classNames: {
            toast: 'group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg',
            description: 'group-[.toast]:text-muted-foreground',
            actionButton: 'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
            cancelButton: 'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
          },
        }}
      />
    </QueryClientProvider>
  )
}
