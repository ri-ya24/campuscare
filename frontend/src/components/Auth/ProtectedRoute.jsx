
import { useContext } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { AuthContext } from '../../context/AuthContext'

function ProtectedRoute({ allowedRoles }) {
  const { user } = useContext(AuthContext)

  // User is not logged in
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // User is accessing a different role's portal
  if (!allowedRoles.includes(user.role)) {
    const dashboards = {
      student: '/',
      admin: '/admin',
      department: '/department',
    }

    return (
      <Navigate
        to={dashboards[user.role] || '/login'}
        replace
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
