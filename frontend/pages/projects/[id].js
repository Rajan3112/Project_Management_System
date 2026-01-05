import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import styles from '../../styles/ProjectDetail.module.css';

export default function ProjectDetail({ user }) {
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    startDate: '',
    dueDate: '',
    priority: 'medium'
  });
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const router = useRouter();
  const { id } = router.query;

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (id) {
      fetchProject();
      fetchUsers();
    }
  }, [user, router, id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/projects/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProject(data);
        fetchTasks(data._id);
      } else {
        router.push('/projects');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      router.push('/projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async (projectId) => {
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const allTasks = await response.json();
        const projectTasks = allTasks.filter(task => task.project._id === projectId);
        setTasks(projectTasks);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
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
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const validateTaskForm = () => {
    const newErrors = {};
    
    if (!taskFormData.title.trim()) {
      newErrors.title = 'Task title is required';
    }
    
    if (!taskFormData.description.trim()) {
      newErrors.description = 'Task description is required';
    }
    
    if (!taskFormData.assignedTo) {
      newErrors.assignedTo = 'Please assign this task to a user';
    }
    
    if (!taskFormData.startDate) {
      newErrors.startDate = 'Start date is required';
    }
    
    if (!taskFormData.dueDate) {
      newErrors.dueDate = 'Due date is required';
    } else {
      const startDate = new Date(taskFormData.startDate);
      const dueDate = new Date(taskFormData.dueDate);
      
      if (dueDate <= startDate) {
        newErrors.dueDate = 'Due date must be after start date';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateTaskForm()) {
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...taskFormData,
          project: id
        })
      });
      
      if (response.ok) {
        await fetchTasks(id);
        resetTaskForm();
      } else {
        const error = await response.json();
        alert(error.message || 'Error creating task');
      }
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Network error. Please try again.');
    }
  };

  const resetTaskForm = () => {
    setTaskFormData({
      title: '',
      description: '',
      assignedTo: '',
      startDate: '',
      dueDate: '',
      priority: 'medium'
    });
    setShowTaskForm(false);
    setErrors({});
  };

  const handleAssignUser = async (userId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/projects/${id}/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ userId })
      });
      
      if (response.ok) {
        await fetchProject();
      } else {
        const error = await response.json();
        alert(error.message || 'Error assigning user');
      }
    } catch (error) {
      console.error('Error assigning user:', error);
      alert('Network error. Please try again.');
    }
  };

  if (loading) {
    return <div className={styles.container}>Loading...</div>;
  }

  if (!project) {
    return <div className={styles.container}>Project not found.</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link href="/projects">
          <button className="btn btn-secondary">&larr; Back to Projects</button>
        </Link>
        <h1>{project.name}</h1>
      </div>
      
      <div className={styles.projectInfo}>
        <div className="card">
          <h2>Project Details</h2>
          <p><strong>Description:</strong> {project.description}</p>
          <p><strong>Start Date:</strong> {new Date(project.startDate).toLocaleDateString()}</p>
          <p><strong>End Date:</strong> {new Date(project.endDate).toLocaleDateString()}</p>
          <p><strong>Status:</strong> 
            <span className={`${styles.status} ${styles[project.status]}`}>
              {project.status.replace('_', ' ')}
            </span>
          </p>
          <p><strong>Manager:</strong> {project.manager?.name}</p>
        </div>
        
        <div className="card">
          <h2>Team Members</h2>
          {users.length > 0 && (
            <div className={styles.userList}>
              {users
                .filter(user => user.role !== 'admin')
                .map(user => (
                  <div key={user._id} className={styles.userItem}>
                    <span>{user.name} ({user.email})</span>
                    {!project.teamMembers.some(member => member._id === user._id) && (
                      <button 
                        className="btn btn-primary"
                        onClick={() => handleAssignUser(user._id)}
                      >
                        Assign
                      </button>
                    )}
                  </div>
                ))
              }
            </div>
          )}
          
          {project.teamMembers.length > 0 ? (
            <div className={styles.assignedMembers}>
              <h3>Assigned Members:</h3>
              <ul>
                {project.teamMembers.map(member => (
                  <li key={member._id}>{member.name} ({member.email})</li>
                ))}
              </ul>
            </div>
          ) : (
            <p>No team members assigned yet.</p>
          )}
        </div>
      </div>
      
      <div className={styles.tasksSection}>
        <div className={styles.tasksHeader}>
          <h2>Tasks</h2>
          {(user.role === 'admin' || user.role === 'manager') && (
            <button 
              className="btn btn-primary"
              onClick={() => setShowTaskForm(!showTaskForm)}
            >
              {showTaskForm ? 'Cancel' : 'Add Task'}
            </button>
          )}
        </div>
        
        {showTaskForm && (
          <div className="card">
            <h3>Add New Task</h3>
            <form onSubmit={handleTaskSubmit}>
              <div className="form-group">
                <label htmlFor="title" className="form-label">Task Title</label>
                <input
                  type="text"
                  id="title"
                  className={`form-input ${errors.title ? 'error' : ''}`}
                  value={taskFormData.title}
                  onChange={(e) => setTaskFormData({...taskFormData, title: e.target.value})}
                />
                {errors.title && <div className="error-text">{errors.title}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea
                  id="description"
                  className={`form-input ${errors.description ? 'error' : ''}`}
                  value={taskFormData.description}
                  onChange={(e) => setTaskFormData({...taskFormData, description: e.target.value})}
                  rows="3"
                />
                {errors.description && <div className="error-text">{errors.description}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="assignedTo" className="form-label">Assign To</label>
                <select
                  id="assignedTo"
                  className={`form-input ${errors.assignedTo ? 'error' : ''}`}
                  value={taskFormData.assignedTo}
                  onChange={(e) => setTaskFormData({...taskFormData, assignedTo: e.target.value})}
                >
                  <option value="">Select a user</option>
                  {project.teamMembers.map(member => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                {errors.assignedTo && <div className="error-text">{errors.assignedTo}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="startDate" className="form-label">Start Date</label>
                <input
                  type="date"
                  id="startDate"
                  className={`form-input ${errors.startDate ? 'error' : ''}`}
                  value={taskFormData.startDate}
                  onChange={(e) => setTaskFormData({...taskFormData, startDate: e.target.value})}
                />
                {errors.startDate && <div className="error-text">{errors.startDate}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="dueDate" className="form-label">Due Date</label>
                <input
                  type="date"
                  id="dueDate"
                  className={`form-input ${errors.dueDate ? 'error' : ''}`}
                  value={taskFormData.dueDate}
                  onChange={(e) => setTaskFormData({...taskFormData, dueDate: e.target.value})}
                />
                {errors.dueDate && <div className="error-text">{errors.dueDate}</div>}
              </div>
              
              <div className="form-group">
                <label htmlFor="priority" className="form-label">Priority</label>
                <select
                  id="priority"
                  className="form-input"
                  value={taskFormData.priority}
                  onChange={(e) => setTaskFormData({...taskFormData, priority: e.target.value})}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <div className={styles.formActions}>
                <button type="button" className="btn btn-secondary" onClick={resetTaskForm}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        )}
        
        {tasks.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Assigned To</th>
                  <th>Start Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Priority</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task._id}>
                    <td>{task.title}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <p>No tasks found for this project.</p>
            {(user.role === 'admin' || user.role === 'manager') && (
              <button 
                className="btn btn-primary"
                onClick={() => setShowTaskForm(true)}
              >
                Create your first task
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}