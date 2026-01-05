import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { io } from 'socket.io-client';
import styles from '../styles/Dashboard.module.css';

// Helper function to determine status color based on percentage
const getStatusColor = (percentage) => {
  if (percentage >= 0 && percentage <= 25) return 'red';
  if (percentage >= 26 && percentage <= 60) return 'orange';
  if (percentage >= 61 && percentage <= 90) return 'blue';
  if (percentage >= 91 && percentage <= 100) return 'green';
  return 'gray';
};

// Helper function to format date
const formatDateTime = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleString();
};

export default function Dashboard({ user }) {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [projectStatusInputs, setProjectStatusInputs] = useState({}); // Track project status inputs
  const [taskStatusInputs, setTaskStatusInputs] = useState({}); // Track task status inputs
  const [projectStatusErrors, setProjectStatusErrors] = useState({}); // Track project status errors
  const [taskStatusErrors, setTaskStatusErrors] = useState({}); // Track task status errors
  const [projectStatusMessages, setProjectStatusMessages] = useState({}); // Track project status messages
  const [taskStatusMessages, setTaskStatusMessages] = useState({}); // Track task status messages
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch projects
        const projectsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/projects`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          setProjects(projectsData);
        }

        // Fetch tasks
        const tasksResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/tasks`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        if (tasksResponse.ok) {
          const tasksData = await tasksResponse.json();
          setTasks(tasksData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Initialize socket connection
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    // Listen for real-time updates
    newSocket.on('projectCreated', (project) => {
      setProjects(prev => [...prev, project]);
    });

    newSocket.on('projectUpdated', (project) => {
      setProjects(prev => prev.map(p => p._id === project._id ? project : p));
    });

    newSocket.on('projectDeleted', (projectId) => {
      setProjects(prev => prev.filter(p => p._id !== projectId));
    });

    newSocket.on('taskCreated', (task) => {
      setTasks(prev => [...prev, task]);
    });

    newSocket.on('taskUpdated', (task) => {
      setTasks(prev => prev.map(t => t._id === task._id ? task : t));
    });

    newSocket.on('taskDeleted', (taskId) => {
      setTasks(prev => prev.filter(t => t._id !== taskId));
    });

    // Listen for status updates
    newSocket.on('statusUpdate', (data) => {
      if (data.type === 'project') {
        setProjects(prev => prev.map(p => 
          p._id === data.id 
            ? { ...p, statusPercentage: data.statusPercentage, statusUpdatedBy: data.updatedBy, statusUpdatedAt: data.updatedAt }
            : p
        ));
        // Show success message
        setProjectStatusMessages(prev => ({
          ...prev,
          [data.id]: 'Status updated successfully.'
        }));
        // Clear message after 3 seconds
        setTimeout(() => {
          setProjectStatusMessages(prev => {
            const newMessages = { ...prev };
            delete newMessages[data.id];
            return newMessages;
          });
        }, 3000);
      } else if (data.type === 'task') {
        setTasks(prev => prev.map(t => 
          t._id === data.id 
            ? { ...t, statusPercentage: data.statusPercentage, statusUpdatedBy: data.updatedBy, statusUpdatedAt: data.updatedAt }
            : t
        ));
        // Show success message
        setTaskStatusMessages(prev => ({
          ...prev,
          [data.id]: 'Status updated successfully.'
        }));
        // Clear message after 3 seconds
        setTimeout(() => {
          setTaskStatusMessages(prev => {
            const newMessages = { ...prev };
            delete newMessages[data.id];
            return newMessages;
          });
        }, 3000);
      }
    });

    // Clean up socket connection
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [user, router]);

  if (!user) {
    return null;
  }

  // Filter tasks based on user role
  const filteredTasks = tasks.filter(task => {
    if (user.role === 'admin') {
      return true;
    } else if (user.role === 'manager') {
      // Managers see tasks in their projects
      return projects.some(project => 
        project._id === task.project._id && project.manager._id === user._id
      );
    } else {
      // Employees see tasks assigned to them
      return task.assignedTo._id === user._id;
    }
  });

  // Calculate task statistics
  const taskStats = {
    todo: filteredTasks.filter(task => task.status === 'todo').length,
    in_progress: filteredTasks.filter(task => task.status === 'in_progress').length,
    review: filteredTasks.filter(task => task.status === 'review').length,
    completed: filteredTasks.filter(task => task.status === 'completed').length
  };

  // Handle project status input change
  const handleProjectStatusChange = (projectId, value) => {
    setProjectStatusInputs(prev => ({
      ...prev,
      [projectId]: value
    }));
    
    // Clear any previous error for this project
    if (projectStatusErrors[projectId]) {
      setProjectStatusErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[projectId];
        return newErrors;
      });
    }
  };

  // Handle task status input change
  const handleTaskStatusChange = (taskId, value) => {
    setTaskStatusInputs(prev => ({
      ...prev,
      [taskId]: value
    }));
    
    // Clear any previous error for this task
    if (taskStatusErrors[taskId]) {
      setTaskStatusErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[taskId];
        return newErrors;
      });
    }
  };

  // Validate status percentage
  const validateStatusPercentage = (value) => {
    if (!value && value !== 0) {
      return 'Status percentage is required';
    }
    
    const numValue = Number(value);
    if (isNaN(numValue)) {
      return 'Please enter a valid number';
    }
    
    if (numValue < 0 || numValue > 100) {
      return 'Percentage must be between 0 and 100';
    }
    
    return null;
  };

  // Update project status
  const updateProjectStatus = async (projectId) => {
    const value = projectStatusInputs[projectId];
    const error = validateStatusPercentage(value);
    
    if (error) {
      setProjectStatusErrors(prev => ({
        ...prev,
        [projectId]: error
      }));
      return;
    }
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/projects/${projectId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          statusPercentage: Number(value),
          updatedBy: user.name
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setProjectStatusErrors(prev => ({
          ...prev,
          [projectId]: data.message || 'Failed to update status'
        }));
        return;
      }
      
      // Success - the socket event will update the UI
      // Clear the input
      setProjectStatusInputs(prev => {
        const newInputs = { ...prev };
        delete newInputs[projectId];
        return newInputs;
      });
    } catch (error) {
      setProjectStatusErrors(prev => ({
        ...prev,
        [projectId]: 'Network error. Please try again.'
      }));
    }
  };

  // Update task status
  const updateTaskStatus = async (taskId) => {
    const value = taskStatusInputs[taskId];
    const error = validateStatusPercentage(value);
    
    if (error) {
      setTaskStatusErrors(prev => ({
        ...prev,
        [taskId]: error
      }));
      return;
    }
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          statusPercentage: Number(value),
          updatedBy: user.name
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setTaskStatusErrors(prev => ({
          ...prev,
          [taskId]: data.message || 'Failed to update status'
        }));
        return;
      }
      
      // Success - the socket event will update the UI
      // Clear the input
      setTaskStatusInputs(prev => {
        const newInputs = { ...prev };
        delete newInputs[taskId];
        return newInputs;
      });
    } catch (error) {
      setTaskStatusErrors(prev => ({
        ...prev,
        [taskId]: 'Network error. Please try again.'
      }));
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Welcome, {user.name}</h1>
        <p className={styles.subtitle}>Here's what's happening with your projects today</p>
      </div>
      
      <div className={styles.stats}>
        {/* Hide Projects stat card for employees */}
        {user.role !== 'employee' && (
          <div className={`${styles.statCard} ${styles.projectsCard}`}>
            <div className={styles.statIcon}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
              </svg>
            </div>
            <h3>Projects</h3>
            <p className={styles.statNumber}>{projects.length}</p>
          </div>
        )}
        
        <div className={`${styles.statCard} ${styles.tasksCard}`}>
          <div className={styles.statIcon}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 11 12 14 22 4"></polyline>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
          </div>
          <h3>Tasks</h3>
          <p className={styles.statNumber}>{filteredTasks.length}</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.usersCard}`}>
          <div className={styles.statIcon}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <h3>Role</h3>
          <p className={styles.statRole}>{user.role}</p>
        </div>
        
        {user.role === 'admin' && (
          <div className={`${styles.statCard} ${styles.adminCard}`}>
            <div className={styles.statIcon}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </div>
            <h3>Admin</h3>
            <p className={styles.statNumber}>Full Access</p>
          </div>
        )}
      </div>
      
      <div className={styles.sections}>
        {/* Show Projects section for all users including employees */}
        <div className={`${styles.card} ${styles.projectsSection}`}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Assigned Projects</h2>
              <p className={styles.sectionSubtitle}>Projects you are working on</p>
            </div>
            <button 
              className="btn btn-primary" 
              onClick={() => router.push('/projects')}
            >
              View All Projects
            </button>
          </div>
          {loading ? (
            <p>Loading projects...</p>
          ) : projects.length > 0 ? (
            <div className={styles.projectList}>
              {projects.map(project => {
                // For employees, only show projects they are assigned to
                const isAssigned = user.role === 'employee' 
                  ? project.teamMembers?.some(member => member._id === user._id)
                  : true;
                
                // For managers and admins, show all projects
                const shouldShow = user.role === 'employee' ? isAssigned : true;
                
                if (!shouldShow) return null;
                
                return (
                  <div key={project._id} className={styles.projectItem}>
                    <div className={styles.projectHeader}>
                      <h3>{project.name}</h3>
                      <span className={`${styles.status} ${styles[project.status]}`}>
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p>{project.description}</p>
                    
                    {/* Status progress bar */}
                    <div className={styles.progressBar}>
                      <div 
                        className={styles.progressFill}
                        style={{
                          width: `${project.statusPercentage || 0}%`,
                          backgroundColor: getStatusColor(project.statusPercentage || 0)
                        }}
                      ></div>
                    </div>
                    <div className={styles.progressInfo}>
                      <span>{project.statusPercentage || 0}% Complete</span>
                      {project.statusUpdatedAt && (
                        <span className={styles.updatedInfo}>
                          Updated by {project.statusUpdatedBy} at {formatDateTime(project.statusUpdatedAt)}
                        </span>
                      )}
                    </div>
                    
                    {/* Status update form for employees */}
                    {user.role === 'employee' && isAssigned && (
                      <div className={styles.statusUpdateForm}>
                        <div className={styles.formGroup}>
                          <label>Update Status (%)</label>
                          <div className={styles.inputGroup}>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={projectStatusInputs[project._id] || ''}
                              onChange={(e) => handleProjectStatusChange(project._id, e.target.value)}
                              placeholder="0-100"
                              className={projectStatusErrors[project._id] ? styles.errorInput : ''}
                            />
                            <button 
                              className="btn btn-primary"
                              onClick={() => updateProjectStatus(project._id)}
                            >
                              Update
                            </button>
                          </div>
                          {projectStatusErrors[project._id] && (
                            <div className={styles.errorText}>{projectStatusErrors[project._id]}</div>
                          )}
                          {projectStatusMessages[project._id] && (
                            <div className={styles.successText}>{projectStatusMessages[project._id]}</div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className={styles.projectMeta}>
                      <div className={styles.metaItem}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                        <span>Manager: {project.manager?.name}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                </svg>
              </div>
              <h3>No Projects Found</h3>
              <p>Get started by creating your first project</p>
              {(user.role === 'admin' || user.role === 'manager') && (
                <button 
                  className="btn btn-primary"
                  onClick={() => router.push('/projects')}
                >
                  Create Project
                </button>
              )}
            </div>
          )}
        </div>
        
        <div className={`${styles.card} ${styles.tasksSection}`}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Assigned Tasks</h2>
              <p className={styles.sectionSubtitle}>Tasks you are working on</p>
            </div>
            <button 
              className="btn btn-primary" 
              onClick={() => router.push('/tasks')}
            >
              View All Tasks
            </button>
          </div>
          {loading ? (
            <p>Loading tasks...</p>
          ) : filteredTasks.length > 0 ? (
            <div className={styles.taskList}>
              {filteredTasks.map(task => (
                <div key={task._id} className={styles.taskItem}>
                  <div className={styles.taskHeader}>
                    <h3>{task.title}</h3>
                    <div className={styles.taskBadges}>
                      <span className={`${styles.status} ${styles[task.status]}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      <span className={`${styles.priority} ${styles[task.priority]}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <p>{task.description}</p>
                  
                  {/* Status progress bar */}
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill}
                      style={{
                        width: `${task.statusPercentage || 0}%`,
                        backgroundColor: getStatusColor(task.statusPercentage || 0)
                      }}
                    ></div>
                  </div>
                  <div className={styles.progressInfo}>
                    <span>{task.statusPercentage || 0}% Complete</span>
                    {task.statusUpdatedAt && (
                      <span className={styles.updatedInfo}>
                        Updated by {task.statusUpdatedBy} at {formatDateTime(task.statusUpdatedAt)}
                      </span>
                    )}
                  </div>
                  
                  {/* Status update form for employees */}
                  {user.role === 'employee' && task.assignedTo._id === user._id && (
                    <div className={styles.statusUpdateForm}>
                      <div className={styles.formGroup}>
                        <label>Update Status (%)</label>
                        <div className={styles.inputGroup}>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={taskStatusInputs[task._id] || ''}
                            onChange={(e) => handleTaskStatusChange(task._id, e.target.value)}
                            placeholder="0-100"
                            className={taskStatusErrors[task._id] ? styles.errorInput : ''}
                          />
                          <button 
                            className="btn btn-primary"
                            onClick={() => updateTaskStatus(task._id)}
                          >
                            Update
                          </button>
                        </div>
                        {taskStatusErrors[task._id] && (
                          <div className={styles.errorText}>{taskStatusErrors[task._id]}</div>
                        )}
                        {taskStatusMessages[task._id] && (
                          <div className={styles.successText}>{taskStatusMessages[task._id]}</div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className={styles.taskMeta}>
                    <div className={styles.metaItem}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                      </svg>
                      <span>Assigned to: {task.assignedTo?.name}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="16" y1="2" x2="16" y2="6"></line>
                        <line x1="8" y1="2" x2="8" y2="6"></line>
                        <line x1="3" y1="10" x2="21" y2="10"></line>
                      </svg>
                      <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 11 12 14 22 4"></polyline>
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
                </svg>
              </div>
              <h3>No Tasks Found</h3>
              <p>Create your first task to get started</p>
              {(user.role === 'admin' || user.role === 'manager') && (
                <button 
                  className="btn btn-primary"
                  onClick={() => router.push('/tasks')}
                >
                  Create Task
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}