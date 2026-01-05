const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus
} = require('../controllers/taskController');
const { protect, manager } = require('../middleware/auth');

// All routes are protected
router.route('/')
  .get(protect, getTasks)
  .post(protect, manager, createTask);

router.route('/:id')
  .get(protect, getTaskById)
  .put(protect, updateTask)
  .delete(protect, manager, deleteTask);

// Status update route - accessible to employees assigned to the task
router.route('/:id/status')
  .patch(protect, updateTaskStatus);

module.exports = router;