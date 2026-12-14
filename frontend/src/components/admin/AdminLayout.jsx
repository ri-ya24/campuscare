
import { Outlet } from 'react-router-dom'

import AdminSidebar from './AdminSidebar'
import AdminTopbar from './AdminTopbar'

function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50">

      <AdminSidebar />

      <main className="lg:ml-64">

        <AdminTopbar />

        <Outlet />

      </main>

    </div>
  )
}

export default AdminLayout
