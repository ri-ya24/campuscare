
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from 'react-router-dom'

// Context Providers
import { AuthProvider } from './context/AuthProvider'
import { GrievanceProvider } from './context/GrievanceProvider'

// Authentication
import ProtectedRoute from './components/Auth/ProtectedRoute'
import Login from './pages/Login'

// Layouts
import MainLayout from './components/layout/MainLayout'
import AdminLayout from './components/admin/AdminLayout'
import DepartmentLayout from './components/department/DepartmentLayout'

// Student Pages
import Dashboard from './pages/Dashboard'
import SubmitGrievance from './pages/SubmitGrievance'
import MyGrievances from './pages/MyGrievances'
import GrievanceDetails from './pages/GrievanceDetails'
import TrackGrievance from './pages/TrackGrievance'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageGrievances from './pages/admin/ManageGrievances'
import AdminGrievanceDetails from './pages/admin/AdminGrievanceDetails'
import Departments from './pages/admin/Departments'
import Analytics from './pages/admin/Analytics'
import AIInsights from './pages/admin/AIInsights'

// Department Pages
import DepartmentDashboard from './pages/department/DepartmentDashboard'
import AssignedGrievances from './pages/department/AssignedGrievances'
import DepartmentGrievanceDetails from './pages/department/DepartmentGrievanceDetails'

function PublicTracking() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <h1 className="text-xl font-bold text-blue-800">
          CampusCare
        </h1>

        <Link
          to="/login"
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Back to Login
        </Link>
      </header>

      <div className="mx-auto max-w-5xl">
        <TrackGrievance />
      </div>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <GrievanceProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>

            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            <Route
              path="/public-track"
              element={<PublicTracking />}
            />

            {/* Student Portal */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['student']} />
              }
            >
              <Route path="/" element={<MainLayout />}>
                <Route index element={<Dashboard />} />

                <Route
                  path="submit-grievance"
                  element={<SubmitGrievance />}
                />

                <Route
                  path="my-grievances"
                  element={<MyGrievances />}
                />

                <Route
                  path="grievance/:id"
                  element={<GrievanceDetails />}
                />

                <Route
                  path="track-grievance"
                  element={<TrackGrievance />}
                />
              </Route>
            </Route>

            {/* Admin Portal */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['admin']} />
              }
            >
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />

                <Route
                  path="grievances"
                  element={<ManageGrievances />}
                />

                <Route
                  path="grievances/:id"
                  element={<AdminGrievanceDetails />}
                />

                <Route
                  path="departments"
                  element={<Departments />}
                />

                <Route
                  path="analytics"
                  element={<Analytics />}
                />

                <Route
                  path="ai-insights"
                  element={<AIInsights />}
                />
              </Route>
            </Route>

            {/* Department Portal */}
            <Route
              element={
                <ProtectedRoute allowedRoles={['department']} />
              }
            >
              <Route
                path="/department"
                element={<DepartmentLayout />}
              >
                <Route
                  index
                  element={<DepartmentDashboard />}
                />

                <Route
                  path="grievances"
                  element={<AssignedGrievances />}
                />

                <Route
                  path="grievances/:id"
                  element={<DepartmentGrievanceDetails />}
                />
              </Route>
            </Route>

            {/* Invalid Routes */}
            <Route
              path="*"
              element={<Navigate to="/login" replace />}
            />

          </Routes>
        </BrowserRouter>
      </GrievanceProvider>
    </AuthProvider>
  )
}

export default App
