const Task = require('../models/Task');
const Project = require('../models/Project');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  let tasks;
  
  // Admins see all tasks, managers see tasks in their projects, employees see assigned tasks
  if (req.user.role === 'admin') {
    tasks = await Task.find({})
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
  } else if (req.user.role === 'manager') {
    // Find projects managed by this user
    const projects = await Project.find({ manager: req.user._id });
    const projectIds = projects.map(project => project._id);
    
    tasks = await Task.find({ project: { $in: projectIds } })
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
  } else {
    // Employee - find tasks assigned to them
    tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
  }
  
  res.json(tasks);
});

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('project', 'name')
    .populate('assignedTo', 'name email');

  if (task) {
    // Check if user has access to this task
    const project = await Project.findById(task.project._id);
    
    if (req.user.role === 'admin' || 
        project.manager.toString() === req.user._id.toString() ||
        task.assignedTo._id.toString() === req.user._id.toString()) {
      res.json(task);
    } else {
      res.status(403).json({ message: 'Not authorized to access this task' });
    }
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
});

// @desc    Create task
// @route   POST /api/tasks
// @access  Private/Manager
const createTask = asyncHandler(async (req, res) => {
  const { title, description, project, assignedTo, startDate, dueDate, priority } = req.body;

  // Validation
  if (!title || !description || !project || !assignedTo || !startDate || !dueDate) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  // Additional validation for character limits
  if (title.length > 150) {
    return res.status(400).json({ message: 'Task title must be no more than 150 characters.' });
  }

  if (description.length > 2000) {
    return res.status(400).json({ message: 'Description must be no more than 2000 characters.' });
  }

  // Validate dates
  const start = new Date(startDate);
  const due = new Date(dueDate);

  if (due <= start) {
    return res.status(400).json({ message: 'Due date must be after start date' });
  }

  // Check if project exists and user has access
  const projectDoc = await Project.findById(project);
  if (!projectDoc) {
    return res.status(404).json({ message: 'Project not found' });
  }

  // Check if user is authorized to create tasks in this project
  if (req.user.role !== 'admin' && 
      projectDoc.manager.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to create tasks in this project' });
  }

  // Create task
  const task = new Task({
    title,
    description,
    project,
    assignedTo,
    startDate: start,
    dueDate: due,
    priority: priority || 'medium'
  });

  const createdTask = await task.save();
  
  // Populate references
  const populatedTask = await Task.findById(createdTask._id)
    .populate('project', 'name')
    .populate('assignedTo', 'name email');
  
  // Emit socket event for real-time update
  const io = req.app.get('socketio');
  io.emit('taskCreated', populatedTask);
  
  res.status(201).json(populatedTask);
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const { title, description, project, assignedTo, startDate, dueDate, status, priority } = req.body;

  const task = await Task.findById(req.params.id);

  if (task) {
    // Check if user is authorized to update this task
    const projectDoc = await Project.findById(task.project);
    const isManager = req.user.role === 'admin' || 
                     projectDoc.manager.toString() === req.user._id.toString();
    const isAssignee = task.assignedTo.toString() === req.user._id.toString();
    
    if (!isManager && !isAssignee) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    // Additional validation for character limits
    if (title && title.length > 150) {
      return res.status(400).json({ message: 'Task title must be no more than 150 characters.' });
    }

    if (description && description.length > 2000) {
      return res.status(400).json({ message: 'Description must be no more than 2000 characters.' });
    }

    // Validate dates if provided
    if (startDate) {
      const start = new Date(startDate);
      task.startDate = start;
    }

    if (dueDate) {
      const due = new Date(dueDate);
      if (due <= task.startDate) {
        return res.status(400).json({ message: 'Due date must be after start date' });
      }
      task.dueDate = due;
    }

    task.title = title || task.title;
    task.description = description || task.description;
    task.project = project || task.project;
    task.assignedTo = assignedTo || task.assignedTo;
    task.status = status || task.status;
    task.priority = priority || task.priority;

    const updatedTask = await task.save();
    
    // Populate references
    const populatedTask = await Task.findById(updatedTask._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('taskUpdated', populatedTask);
    
    res.json(populatedTask);
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
});

// @desc    Update task status
// @route   PATCH /api/tasks/:id/status
// @access  Private/Employee
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { statusPercentage, updatedBy } = req.body;
  const { id } = req.params;

  // Validation
  if (statusPercentage === undefined || statusPercentage === null) {
    return res.status(400).json({ message: 'Status percentage is required' });
  }

  if (isNaN(statusPercentage) || statusPercentage < 0 || statusPercentage > 100) {
    return res.status(400).json({ message: 'Status percentage must be a number between 0 and 100' });
  }

  if (!updatedBy) {
    return res.status(400).json({ message: 'Updated by is required' });
  }

  const task = await Task.findById(id);

  if (task) {
    // Check if user is authorized to update this task status
    // Only assigned employees can update status
    const isAssignee = task.assignedTo.toString() === req.user._id.toString();
    const project = await Project.findById(task.project);
    const isManager = project.manager.toString() === req.user._id.toString();
    
    if (req.user.role !== 'admin' && !isAssignee && !isManager) {
      return res.status(403).json({ message: 'Not authorized to update this task status' });
    }

    // Update task with status information
    task.statusPercentage = statusPercentage;
    task.statusUpdatedBy = updatedBy;
    task.statusUpdatedAt = Date.now();

    const updatedTask = await task.save();
    
    // Populate references
    const populatedTask = await Task.findById(updatedTask._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('statusUpdate', { 
      type: 'task', 
      id: populatedTask._id, 
      statusPercentage: populatedTask.statusPercentage,
      updatedBy: populatedTask.statusUpdatedBy,
      updatedAt: populatedTask.statusUpdatedAt
    });
    
    res.json({
      message: 'Status updated successfully',
      task: populatedTask
    });
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private/Manager
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (task) {
    // Check if user is authorized to delete this task
    const project = await Project.findById(task.project);
    if (req.user.role !== 'admin' && 
        project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.remove();
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('taskDeleted', task._id);
    
    res.json({ message: 'Task removed' });
  } else {
    res.status(404).json({ message: 'Task not found' });
  }
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus
};