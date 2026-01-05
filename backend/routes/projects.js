const express = require('express');
const router = express.Router();
const {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  assignUserToProject,
  updateProjectStatus
} = require('../controllers/projectController');
const { protect, manager } = require('../middleware/auth');

// All routes are protected
router.route('/')
  .get(protect, getProjects)
  .post(protect, manager, createProject);

router.route('/:id')
  .get(protect, getProjectById)
  .put(protect, manager, updateProject)
  .delete(protect, manager, deleteProject);

router.route('/:id/assign')
  .post(protect, manager, assignUserToProject);

// Status update route - accessible to employees assigned to the project
router.route('/:id/status')
  .patch(protect, updateProjectStatus);

module.exports = router;