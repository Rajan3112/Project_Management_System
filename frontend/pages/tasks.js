import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { io } from 'socket.io-client';
import styles from '../styles/Tasks.module.css';

export default function Tasks({ user }) {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    assignedTo: user.role === 'employee' ? user._id : '',
    startDate: '',
    dueDate: '',
    status: 'todo',
    priority: 'medium'
  });
  const [editingTask, setEditingTask] = useState(null);
  const [errors, setErrors] = useState({});
  const [socket, setSocket] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchTasks();
    fetchProjects();
    fetchUsers();

    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Listen for real-time updates
    newSocket.on('taskCreated', (task) => {
      setTasks(prev => [...prev, task]);
    });

    newSocket.on('taskUpdated', (task) => {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    });

    newSocket.on('taskDeleted', (taskId) => {
      setTasks(prev => prev.filter(t => t._id !== taskId));
    });

    // Clean up socket connection
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [user, router]);

  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        console.error('Failed to fetch tasks');
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      } else {
        console.error('Failed to fetch projects');
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        console.error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title || !formData.title.trim()) {
      newErrors.title = 'Please enter the task title.';
    } else if (formData.title.length > 150) {
      newErrors.title = 'Task title must be no more than 150 characters.';
    }
    
    if (!formData.description || !formData.description.trim()) {
      newErrors.description = 'Please enter the task description.';
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Description must be no more than 2000 characters.';
    }
    
    if (!formData.project) {
      newErrors.project = 'Please select a project.';
    }
    
    if (!formData.assignedTo) {
      newErrors.assignedTo = 'Please assign this task to a user.';
    }
    
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required.';
    } else {
      const startDate = new Date(formData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (startDate < today) {
        newErrors.startDate = 'Start date must be today or later.';
      }
    }
    
    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required.';
    } else {
      const startDate = new Date(formData.startDate);
      const dueDate = new Date(formData.dueDate);
      
      // Check if dates are valid
      if (isNaN(startDate.getTime()) || isNaN(dueDate.getTime())) {
        newErrors.dueDate = 'Please enter valid dates.';
      } else if (dueDate <= startDate) {
        newErrors.dueDate = 'Due date must be after start date.';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const url = editingTask 
        ? `http://localhost:5000/api/tasks/${editingTask._id}`
        : 'http://localhost:5000/api/tasks';
        
      const method = editingTask ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...formData,
          startDate: new Date(formData.startDate).toISOString(),
          dueDate: new Date(formData.dueDate).toISOString()
        })
      });
      
      if (response.ok) {
        resetForm();
        // The UI will update automatically through socket events
      } else {
        const error = await response.json();
        alert(error.message || 'Error saving task');
      }
    } catch (error) {
      console.error('Error saving task:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      project: task.project._id,
      assignedTo: task.assignedTo._id,
      startDate: task.startDate.split('T')[0],
      dueDate: task.dueDate.split('T')[0],
      status: task.status,
      priority: task.priority
    });
    setShowForm(true);
  };

  const handleDelete = async (taskId) => {
    // Set the task to delete and show custom confirm dialog
    setTaskToDelete(taskId);
    setShowConfirmDialog(true);
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${taskToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        // The UI will update automatically through socket events
        setShowConfirmDialog(false);
        setTaskToDelete(null);
      } else {
        const error = await response.json();
        alert(error.message || 'Error deleting task');
        setShowConfirmDialog(false);
        setTaskToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Network error. Please try again.');
      setShowConfirmDialog(false);
      setTaskToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmDialog(false);
    setTaskToDelete(null);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      project: '',
      assignedTo: user.role === 'employee' ? user._id : '',
      startDate: '',
      dueDate: '',
      status: 'todo',
      priority: 'medium'
    });
    setEditingTask(null);
    setShowForm(false);
    setErrors({});
  };

  // Filter tasks based on user role
  const filteredTasks = tasks.filter(task => {
    if (user.role === 'admin') {
      return true;
    } else if (user.role === 'manager') {
      // Managers see tasks in their projects
      const project = projects.find(p => p._id === task.project._id);
      return project && project.manager._id === user._id;
    } else {
      // Employees see tasks assigned to them
      return task.assignedTo._id === user._id;
    }
  });

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Tasks</h1>
        {/* Hide "Add New Task" button for employees */}
        {user.role !== 'employee' && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add New Task'}
          </button>
        )}
      </div>
      
      {/* Custom Confirm Dialog */}
      {showConfirmDialog && (
        <div className={styles.confirmDialog}>
          <div className={styles.confirmDialogContent}>
            <p className={styles.confirmDialogMessage}>Are you sure you want to delete this task?</p>
            <div className={styles.confirmDialogButtons}>
              <button className={styles.btnCancel} onClick={cancelDelete}>
                No
              </button>
              <button className={styles.btnConfirm} onClick={confirmDelete}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Hide task creation form for employees */}
      {user.role !== 'employee' && showForm && (
        <div className={`${styles.card} ${styles.formCard}`}>
          <h2>{editingTask ? 'Edit Task' : 'Add New Task'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title" className="form-label">Task Title</label>
              <input
                type="text"
                id="title"
                className={`form-input ${errors.title ? 'error' : ''}`}
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Enter task title"
                maxLength="150"
              />
              <div className={styles.characterCount}>
                {formData.title.length}/150
              </div>
              {errors.title && <div className="error-text">{errors.title}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea
                id="description"
                className={`form-input ${errors.description ? 'error' : ''}`}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows="4"
                placeholder="Enter task description"
                maxLength="2000"
              />
              <div className={styles.characterCount}>
                {formData.description.length}/2000
              </div>
              {errors.description && <div className="error-text">{errors.description}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="project" className="form-label">Project</label>
              <select
                id="project"
                className={`form-input ${errors.project ? 'error' : ''}`}
                value={formData.project}
                onChange={(e) => setFormData({...formData, project: e.target.value})}
                disabled={user.role === 'employee'}
              >
                <option value="">Select a project</option>
                {projects
                  .filter(project => {
                    if (user.role === 'admin') return true;
                    if (user.role === 'manager') {
                      return project.manager._id === user._id;
                    }
                    return false;
                  })
                  .map(project => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))
                }
              </select>
              {errors.project && <div className="error-text">{errors.project}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="assignedTo" className="form-label">Assign To</label>
              <select
                id="assignedTo"
                className={`form-input ${errors.assignedTo ? 'error' : ''}`}
                value={formData.assignedTo}
                onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                disabled={user.role === 'employee'}
              >
                <option value="">Select a user</option>
                {users
                  .filter(u => u.isActive) // Only show active users
                  .map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))
                }
              </select>
              {errors.assignedTo && <div className="error-text">{errors.assignedTo}</div>}
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startDate" className="form-label">Start Date</label>
                <input
                  type="date"
                  id="startDate"
                  className={`form-input ${errors.startDate ? 'error' : ''}`}
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                />
                {errors.startDate && <div className="error-text">{errors.startDate}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="dueDate" className="form-label">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  className={`form-input ${errors.dueDate ? 'error' : ''}`}
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                />
                {errors.dueDate && <div className="error-text">{errors.dueDate}</div>}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="status" className="form-label">Status</label>
                <select
                  id="status"
                  className="form-input"
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="priority" className="form-label">Priority</label>
                <select
                  id="priority"
                  className="form-input"
                  value={formData.priority}
                  onChange={(e) => setFormData({...formData, priority: e.target.value})}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingTask ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      {loading ? (
        <div className={styles.loading}>
          <p>Loading tasks...</p>
        </div>
      ) : filteredTasks.length > 0 ? (
        <div className={`${styles.card} ${styles.tableCard}`}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>Project</th>
                  <th>Assigned To</th>
                  <th>Start Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Priority</th>
                  {user.role !== 'employee' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map(task => (
                  <tr key={task._id}>
                    <td>{task.title}</td>
                    <td>{task.description.substring(0, 50)}{task.description.length > 50 ? '...' : ''}</td>
                    <td>{task.project?.name}</td>
                    <td>{task.assignedTo?.name}</td>
                    <td>{new Date(task.startDate).toLocaleDateString()}</td>
                    <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`${styles.status} ${styles[task.status]}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.priority} ${styles[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    {user.role !== 'employee' && (
                      <td>
                        <div className={styles.actions}>
                          {/* Removed View button as requested, keeping only Edit and Delete buttons */}
                          <button 
                            className={styles.iconButton}
                            onClick={() => handleEdit(task)}
                            title="Edit"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                          <button 
                            className={styles.iconButton}
                            onClick={() => handleDelete(task._id)}
                            title="Delete"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              <line x1="10" y1="11" x2="10" y2="17"></line>
                              <line x1="14" y1="11" x2="14" y2="17"></line>
                            </svg>
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <p>No tasks found.</p>
        </div>
      )}
    </div>
  );
}