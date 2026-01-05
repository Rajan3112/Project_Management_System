const Project = require('../models/Project');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
const getProjects = asyncHandler(async (req, res) => {
  let projects;
  
  // Admins see all projects, managers see projects they manage, employees see assigned projects
  if (req.user.role === 'admin') {
    projects = await Project.find({})
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
  } else if (req.user.role === 'manager') {
    projects = await Project.find({ manager: req.user._id })
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
  } else {
    // Employee - find projects where they are a team member
    projects = await Project.find({ teamMembers: req.user._id })
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
  }
  
  res.json(projects);
});

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('manager', 'name email')
    .populate('teamMembers', 'name email');

  if (project) {
    // Check if user has access to this project
    if (req.user.role === 'admin' || 
        project.manager._id.toString() === req.user._id.toString() ||
        project.teamMembers.some(member => member._id.toString() === req.user._id.toString())) {
      res.json(project);
    } else {
      res.status(403).json({ message: 'Not authorized to access this project' });
    }
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// @desc    Create project
// @route   POST /api/projects
// @access  Private/Manager
const createProject = asyncHandler(async (req, res) => {
  const { name, description, startDate, endDate, teamMembers } = req.body;

  // Validation
  if (!name || !description || !startDate || !endDate) {
    return res.status(400).json({ message: 'Please fill all required fields.' });
  }

  // Additional validation for character limits
  if (name.length > 150) {
    return res.status(400).json({ message: 'Project name must be no more than 150 characters.' });
  }

  if (description.length > 2000) {
    return res.status(400).json({ message: 'Description must be no more than 2000 characters.' });
  }

  // Validate dates
  const start = new Date(startDate);
  const end = new Date(endDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (start < today) {
    return res.status(400).json({ message: 'Start date must be today or later' });
  }

  if (end <= start) {
    return res.status(400).json({ message: 'End date must be after start date' });
  }

  // Create project
  const project = new Project({
    name,
    description,
    startDate: start,
    endDate: end,
    manager: req.user._id, // Manager creating the project
    teamMembers: teamMembers || []
  });

  const createdProject = await project.save();
  
  // Populate references
  const populatedProject = await Project.findById(createdProject._id)
    .populate('manager', 'name email')
    .populate('teamMembers', 'name email');
  
  // Emit socket event for real-time update
  const io = req.app.get('socketio');
  io.emit('projectCreated', populatedProject);
  
  res.status(201).json(populatedProject);
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private/Manager
const updateProject = asyncHandler(async (req, res) => {
  const { name, description, startDate, endDate, teamMembers, status } = req.body;

  const project = await Project.findById(req.params.id);

  if (project) {
    // Check if user is authorized to update this project
    if (req.user.role !== 'admin' && 
        project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    // Additional validation for character limits
    if (name && name.length > 150) {
      return res.status(400).json({ message: 'Project name must be no more than 150 characters.' });
    }

    if (description && description.length > 2000) {
      return res.status(400).json({ message: 'Description must be no more than 2000 characters.' });
    }

    // Validate dates if provided
    if (startDate) {
      const start = new Date(startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (start < today) {
        return res.status(400).json({ message: 'Start date must be today or later' });
      }
      
      project.startDate = start;
    }

    if (endDate) {
      const end = new Date(endDate);
      if (end <= project.startDate) {
        return res.status(400).json({ message: 'End date must be after start date' });
      }
      project.endDate = end;
    }

    project.name = name || project.name;
    project.description = description || project.description;
    project.teamMembers = teamMembers || project.teamMembers;
    project.status = status || project.status;

    const updatedProject = await project.save();
    
    // Populate references
    const populatedProject = await Project.findById(updatedProject._id)
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('projectUpdated', populatedProject);
    
    res.json(populatedProject);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private/Manager
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (project) {
    // Check if user is authorized to delete this project
    if (req.user.role !== 'admin' && 
        project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await project.remove();
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('projectDeleted', project._id);
    
    res.json({ message: 'Project removed' });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// @desc    Assign user to project
// @route   POST /api/projects/:id/assign
// @access  Private/Manager
const assignUserToProject = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  
  const project = await Project.findById(req.params.id);
  
  if (project) {
    // Check if user is authorized to assign users to this project
    if (req.user.role !== 'admin' && 
        project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to assign users to this project' });
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Add user to team members if not already assigned
    if (!project.teamMembers.includes(userId)) {
      project.teamMembers.push(userId);
      await project.save();
      
      // Populate references
      const populatedProject = await Project.findById(project._id)
        .populate('manager', 'name email')
        .populate('teamMembers', 'name email');
      
      // Emit socket event for real-time update
      const io = req.app.get('socketio');
      io.emit('projectUpdated', populatedProject);
      
      res.json(populatedProject);
    } else {
      res.status(400).json({ message: 'User is already assigned to this project' });
    }
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// @desc    Remove user from project
// @route   POST /api/projects/:id/unassign
// @access  Private/Manager
const unassignUserFromProject = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  
  const project = await Project.findById(req.params.id);
  
  if (project) {
    // Check if user is authorized to unassign users from this project
    if (req.user.role !== 'admin' && 
        project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to unassign users from this project' });
    }
    
    // Remove user from team members
    project.teamMembers = project.teamMembers.filter(id => id.toString() !== userId);
    await project.save();
    
    // Populate references
    const populatedProject = await Project.findById(project._id)
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('projectUpdated', populatedProject);
    
    res.json(populatedProject);
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

// @desc    Update project status
// @route   PATCH /api/projects/:id/status
// @access  Private/Employee
const updateProjectStatus = asyncHandler(async (req, res) => {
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

  const project = await Project.findById(id);

  if (project) {
    // Check if user is authorized to update this project status
    // Only assigned employees can update status
    const isTeamMember = project.teamMembers.some(member => member.toString() === req.user._id.toString());
    const isManager = project.manager.toString() === req.user._id.toString();
    
    if (req.user.role !== 'admin' && !isTeamMember && !isManager) {
      return res.status(403).json({ message: 'Not authorized to update this project status' });
    }

    // Update project with status information
    project.statusPercentage = statusPercentage;
    project.statusUpdatedBy = updatedBy;
    project.statusUpdatedAt = Date.now();

    const updatedProject = await project.save();
    
    // Populate references
    const populatedProject = await Project.findById(updatedProject._id)
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
    
    // Emit socket event for real-time update
    const io = req.app.get('socketio');
    io.emit('statusUpdate', { 
      type: 'project', 
      id: populatedProject._id, 
      statusPercentage: populatedProject.statusPercentage,
      updatedBy: populatedProject.statusUpdatedBy,
      updatedAt: populatedProject.statusUpdatedAt
    });
    
    res.json({
      message: 'Status updated successfully',
      project: populatedProject
    });
  } else {
    res.status(404).json({ message: 'Project not found' });
  }
});

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  assignUserToProject,
  unassignUserFromProject,
  updateProjectStatus
};