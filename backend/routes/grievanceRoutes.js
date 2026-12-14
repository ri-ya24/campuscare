
import express from 'express'

import {
  authenticateToken,
  authorizeRoles,
} from '../middleware/authMiddleware.js'

import {
  createGrievance,
  getMyGrievances,
  trackAnonymousGrievance,
  getAllGrievances,
  updateGrievance,
  getDepartmentGrievances,
  updateDepartmentGrievance,
} from '../controllers/grievanceController.js'

const router = express.Router()

router.post('/', authenticateToken, createGrievance)

router.get('/my', authenticateToken, getMyGrievances)

router.get(
  '/all',
  authenticateToken,
  authorizeRoles('admin'),
  getAllGrievances
)

router.patch(
  '/:id',
  authenticateToken,
  authorizeRoles('admin'),
  updateGrievance
)
// Department: Get assigned grievances
router.get(
  '/department',
  authenticateToken,
  authorizeRoles('department'),
  getDepartmentGrievances
)
// Department: Update assigned grievance
router.patch(
  '/department/:id',
  authenticateToken,
  authorizeRoles('department'),
  updateDepartmentGrievance
)
router.post('/track', trackAnonymousGrievance)

export default router
