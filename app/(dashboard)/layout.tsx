export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Placeholder for sidebar and header */}
      <div className="flex">
        {/* Sidebar will go here */}
        <aside className="w-64 bg-gray-900 p-6 text-white">
          <h2 className="mb-4 text-xl font-bold">ClearCase</h2>
          <nav className="space-y-2">
            <a href="/dashboard" className="block rounded px-4 py-2 hover:bg-gray-800">
              Dashboard
            </a>
            <a href="/cases" className="block rounded px-4 py-2 hover:bg-gray-800">
              Cases
            </a>
            <a href="/clients" className="block rounded px-4 py-2 hover:bg-gray-800">
              Clients
            </a>
            <a href="/settings" className="block rounded px-4 py-2 hover:bg-gray-800">
              Settings
            </a>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
