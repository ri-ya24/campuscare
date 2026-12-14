
import { useState, useEffect, useCallback } from 'react'
import { AuthContext } from './AuthContext'
import { GrievanceContext } from './GrievanceContext'
import { useContext } from 'react'
import { API_BASE_URL } from '../config/api'

const API_URL = `${API_BASE_URL}/api/grievances`

function formatGrievance(item) {
  return {
    ...item,
    date: item.createdAt
      ? new Date(item.createdAt).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : 'Not available',
    adminRemarks: item.adminRemarks || '',
    departmentRemarks: item.departmentRemarks || '',
    departmentUpdatedAt: item.departmentUpdatedAt || null,
  }
}

export function GrievanceProvider({ children }) {
  const { user } = useContext(AuthContext)

  const [grievances, setGrievances] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const getToken = () => sessionStorage.getItem('campuscare_token')

  const apiRequest = async (endpoint, options = {}) => {
    const token = getToken()

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })

    const data = await response.json()

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Something went wrong.')
    }

    return data
  }

  const refreshGrievances = useCallback(async () => {
    if (!user) {
      setGrievances([])
      setError('')
      setLoading(false)
      return
    }

    const endpoint =
      user.role === 'student'
        ? '/my'
        : user.role === 'admin'
        ? '/all'
        : user.role === 'department'
        ? '/department'
        : null

    if (!endpoint) {
      setGrievances([])
      return
    }

    setLoading(true)
    setError('')

    try {
      const data = await apiRequest(endpoint)

      setGrievances(
        (data.grievances || []).map(formatGrievance)
      )
    } catch (err) {
      setGrievances([])
      setError(err.message)
      console.error('Fetch grievances error:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.id, user?.role])

  useEffect(() => {
    refreshGrievances()
  }, [refreshGrievances])

  const addGrievance = async (grievanceData) => {
    try {
      const data = await apiRequest('', {
        method: 'POST',
        body: JSON.stringify(grievanceData),
      })

      const newGrievance = formatGrievance(data.grievance)

      await refreshGrievances()

      return {
        success: true,
        grievance: newGrievance,
        trackingPin: data.grievance.trackingPin || null,
        message: data.message,
      }
    } catch (err) {
      return {
        success: false,
        message: err.message,
      }
    }
  }

  const trackGrievance = async (id, pin) => {
    try {
      const data = await apiRequest('/track', {
        method: 'POST',
        body: JSON.stringify({
          id: id.trim().toUpperCase(),
          trackingPin: pin.trim(),
        }),
        headers: {},
      })

      return {
        success: true,
        grievance: formatGrievance(data.grievance),
      }
    } catch (err) {
      return {
        success: false,
        message: err.message,
      }
    }
  }

  const updateGrievance = async (id, updatedData) => {
    try {
      const data = await apiRequest(`/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(updatedData),
      })

      await refreshGrievances()

      return {
        success: true,
        message: data.message,
        grievance: formatGrievance(data.grievance),
      }
    } catch (err) {
      return {
        success: false,
        message: err.message,
      }
    }
  }

  const updateDepartmentGrievance = async (
    id,
    department,
    updatedData
  ) => {
    if (!department || department !== user?.department) {
      return {
        success: false,
        message: 'This grievance is not assigned to your department.',
      }
    }

    try {
      const data = await apiRequest(
        `/department/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updatedData),
        }
      )

      await refreshGrievances()

      return {
        success: true,
        message: data.message,
        grievance: data.grievance,
      }
    } catch (err) {
      return {
        success: false,
        message: err.message,
      }
    }
  }

  return (
    <GrievanceContext.Provider
      value={{
        grievances,
        loading,
        error,
        refreshGrievances,
        addGrievance,
        trackGrievance,
        updateGrievance,
        updateDepartmentGrievance,
      }}
    >
      {children}
    </GrievanceContext.Provider>
  )
}
