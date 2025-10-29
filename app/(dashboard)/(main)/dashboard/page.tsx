export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">Dashboard</h1>
      <p className="text-gray-600">
        Welcome to your firm's dashboard. This is where you'll see an overview of all your cases,
        tasks, and team activity.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Active Cases</h3>
          <p className="mt-2 text-3xl font-bold text-indigo-600">12</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Pending Tasks</h3>
          <p className="mt-2 text-3xl font-bold text-orange-600">8</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900">Due This Week</h3>
          <p className="mt-2 text-3xl font-bold text-red-600">3</p>
        </div>
      </div>

      <div className="mt-8 rounded-lg bg-blue-50 p-6">
        <h3 className="font-semibold text-blue-900">🎉 Setup Complete!</h3>
        <p className="mt-2 text-sm text-blue-700">
          Your ClearCase foundation is ready. The database models, authentication structure, and
          routing are all set up.
        </p>
      </div>
    </div>
  );
}
