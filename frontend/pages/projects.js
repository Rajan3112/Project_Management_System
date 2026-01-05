import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { io } from 'socket.io-client';
import styles from '../styles/Projects.module.css';

export default function Projects({ user }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: ''
  });
  const [editingProject, setEditingProject] = useState(null);
  const [errors, setErrors] = useState({});
  const [socket, setSocket] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchProjects();

    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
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

    // Clean up socket connection
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [user, router]);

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
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter the project name.';
    } else if (formData.name.length > 150) {
      newErrors.name = 'Project name must be no more than 150 characters.';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Please enter the project description.';
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Description must be no more than 2000 characters.';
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
    
    if (!formData.endDate) {
      newErrors.endDate = 'End date is required.';
    } else {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      
      if (endDate <= startDate) {
        newErrors.endDate = 'End date must be after start date.';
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
      const url = editingProject 
        ? `http://localhost:5000/api/projects/${editingProject._id}`
        : 'http://localhost:5000/api/projects';
        
      const method = editingProject ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          ...formData,
          startDate: new Date(formData.startDate).toISOString(),
          endDate: new Date(formData.endDate).toISOString()
        })
      });
      
      if (response.ok) {
        resetForm();
        // The UI will update automatically through socket events
      } else {
        const error = await response.json();
        alert(error.message || 'Error saving project');
      }
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description,
      startDate: project.startDate.split('T')[0],
      endDate: project.endDate.split('T')[0]
    });
    setShowForm(true);
  };

  const handleDelete = async (projectId) => {
    // Set the project to delete and show custom confirm dialog
    setProjectToDelete(projectId);
    setShowConfirmDialog(true);
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/projects/${projectToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        // The UI will update automatically through socket events
        setShowConfirmDialog(false);
        setProjectToDelete(null);
      } else {
        const error = await response.json();
        alert(error.message || 'Error deleting project');
        setShowConfirmDialog(false);
        setProjectToDelete(null);
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Network error. Please try again.');
      setShowConfirmDialog(false);
      setProjectToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowConfirmDialog(false);
    setProjectToDelete(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: ''
    });
    setEditingProject(null);
    setShowForm(false);
    setErrors({});
  };

  if (!user) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Projects</h1>
        {/* Hide "Add New Project" button for employees */}
        {(user.role === 'admin' || user.role === 'manager') && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add New Project'}
          </button>
        )}
      </div>
      
      {/* Custom Confirm Dialog */}
      {showConfirmDialog && (
        <div className={styles.confirmDialog}>
          <div className={styles.confirmDialogContent}>
            <p className={styles.confirmDialogMessage}>Are you sure you want to delete this project?</p>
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
      
      {/* Hide project creation form for employees */}
      {(user.role === 'admin' || user.role === 'manager') && showForm && (
        <div className={`${styles.card} ${styles.formCard}`}>
          <h2>{editingProject ? 'Edit Project' : 'Add New Project'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name" className="form-label">Project Name</label>
              <input
                type="text"
                id="name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter project name"
                maxLength="150"
              />
              <div className={styles.characterCount}>
                {formData.name.length}/150
              </div>
              {errors.name && <div className="error-text">{errors.name}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea
                id="description"
                className={`form-input ${errors.description ? 'error' : ''}`}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows="4"
                placeholder="Enter project description"
                maxLength="2000"
              />
              <div className={styles.characterCount}>
                {formData.description.length}/2000
              </div>
              {errors.description && <div className="error-text">{errors.description}</div>}
            </div>
            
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
              <label htmlFor="endDate" className="form-label">End Date</label>
              <input
                type="date"
                id="endDate"
                className={`form-input ${errors.endDate ? 'error' : ''}`}
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
              {errors.endDate && <div className="error-text">{errors.endDate}</div>}
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingProject ? 'Update Project' : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      {loading ? (
        <div className={styles.loading}>
          <p>Loading projects...</p>
        </div>
      ) : projects.length > 0 ? (
        <div className={`${styles.card} ${styles.tableCard}`}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                  <th>Manager</th>
                  {/* Hide Actions column for employees */}
                  {(user.role === 'admin' || user.role === 'manager') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {projects.map(project => (
                  <tr key={project._id}>
                    <td>{project.name}</td>
                    <td>{project.description.substring(0, 50)}{project.description.length > 50 ? '...' : ''}</td>
                    <td>{new Date(project.startDate).toLocaleDateString()}</td>
                    <td>{new Date(project.endDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`${styles.status} ${styles[project.status]}`}>
                        {project.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{project.manager?.name}</td>
                    {/* Hide Actions column for employees */}
                    {(user.role === 'admin' || user.role === 'manager') && (
                      <td>
                        <div className={styles.actions}>
                          <Link href={`/projects/${project._id}`}>
                            <button 
                              className={styles.iconButton}
                              title="View"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                              </svg>
                            </button>
                          </Link>
                          <>
                            <button 
                              className={styles.iconButton}
                              onClick={() => handleEdit(project)}
                              title="Edit"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                              </svg>
                            </button>
                            <button 
                              className={styles.iconButton}
                              onClick={() => handleDelete(project._id)}
                              title="Delete"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                              </svg>
                            </button>
                          </>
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
          <p>No projects found.</p>
        </div>
      )}
    </div>
  );
}