
import { Outlet } from 'react-router-dom'

import DepartmentSidebar from './DepartmentSidebar'
import DepartmentTopbar from './DepartmentTopbar'

function DepartmentLayout() {
  return (
    <div className="min-h-screen bg-slate-50">

      <DepartmentSidebar />

      <main className="min-w-0 lg:ml-64">

        <DepartmentTopbar />

        <Outlet />

      </main>

    </div>
  )
}

export default DepartmentLayout
