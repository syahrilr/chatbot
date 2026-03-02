import { Sidebar } from "@/components/dashboard"
import { Topbar } from "@/components/dashboard"
import { ChatFab } from "@/components/dashboard/layout/chat-fab"


export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background/50">
      <Sidebar />

      {/* [FIX] Ubah ml-60 (240px) menjadi ml-[260px]
        agar sesuai persis dengan lebar fixed Sidebar
      */}
      <div className="flex flex-col flex-1 ml-65 transition-all duration-300">
        <Topbar />
        <main className="flex-1 p-8 relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </main>
        <ChatFab />
      </div>
    </div>
  )
}
