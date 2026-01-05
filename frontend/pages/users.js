import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { io } from 'socket.io-client';
import styles from '../styles/Users.module.css';

export default function Users({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    role: 'employee',
    isActive: true
  });
  const [editingUser, setEditingUser] = useState(null);
  const [errors, setErrors] = useState({});
  const [socket, setSocket] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    // Only admins and managers can access this page
    if (user.role !== 'admin' && user.role !== 'manager') {
      router.push('/dashboard');
      return;
    }

    fetchUsers();

    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Listen for real-time updates
    newSocket.on('userCreated', (newUser) => {
      setUsers(prev => [...prev, newUser]);
    });

    newSocket.on('userUpdated', (updatedUser) => {
      setUsers(prev => prev.map(u => u._id === updatedUser._id ? updatedUser : u));
    });

    newSocket.on('userDeleted', (userId) => {
      setUsers(prev => prev.filter(u => u._id !== userId));
    });

    // Clean up socket connection
    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
    };
  }, [user, router]);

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
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter the name.';
    } else if (!/^[A-Za-z\s]+$/.test(formData.name)) {
      newErrors.name = 'Please enter a valid name. (letters only)';
    } else if (formData.name.length > 150) {
      newErrors.name = 'Name must be no more than 150 characters.';
    }
    
    if (!formData.email) {
      newErrors.email = 'Please enter the email.';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email.';
    } else if (formData.email.length > 50) {
      newErrors.email = 'Email must be less than 50 characters.';
    }
    
    if (!formData.mobile) {
      newErrors.mobile = 'Please enter the mobile number.';
    } else if (!formData.mobile.startsWith('+')) {
      newErrors.mobile = 'Mobile number must include country code (e.g., +919876543210).';
    } else if (!/^\+\d{1,3}\d{4,14}$/.test(formData.mobile)) {
      newErrors.mobile = 'Please enter a valid mobile number with country code (e.g., +919876543210).';
    }
    
    if (!editingUser && !formData.password) {
      newErrors.password = 'Please enter the password.';
    } else if (formData.password && (formData.password.length < 5 || formData.password.length > 50)) {
      newErrors.password = 'Password must be between 5 and 50 characters.';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Only admins should be able to submit the form
    if (!user || user.role !== 'admin') {
      alert('Only administrators can create or update users');
      return;
    }
    
    if (!validateForm()) {
      return;
    }
    
    try {
      const url = editingUser 
        ? `http://localhost:5000/api/users/${editingUser._id}`
        : 'http://localhost:5000/api/users';
        
      const method = editingUser ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });
      
      if (response.ok) {
        resetForm();
        // The UI will update automatically through socket events
      } else {
        const error = await response.json();
        alert(error.message || 'Error saving user');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      alert('Network error. Please try again.');
    }
  };

  const handleEdit = (userData) => {
    // Only admins should be able to edit users
    if (!user || user.role !== 'admin') {
      alert('Only administrators can edit users');
      return;
    }
    
    setEditingUser(userData);
    setFormData({
      name: userData.name,
      email: userData.email,
      mobile: userData.mobile,
      password: '',
      role: userData.role,
      isActive: userData.isActive
    });
    setShowForm(true);
  };

  const handleDelete = async (userId) => {
    // Only admins should be able to delete users
    if (!user || user.role !== 'admin') {
      alert('Only administrators can delete users');
      return;
    }
    
    // Find the user to delete and show custom confirmation dialog
    const userToDelete = users.find(u => u._id === userId);
    setUserToDelete(userToDelete);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/users/${userToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        // The UI will update automatically through socket events
      } else {
        const error = await response.json();
        alert(error.message || 'Error deleting user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Network error. Please try again.');
    } finally {
      // Close the confirmation dialog
      setShowDeleteConfirm(false);
      setUserToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setUserToDelete(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      mobile: '',
      password: '',
      role: 'employee',
      isActive: true
    });
    setEditingUser(null);
    setShowForm(false);
    setErrors({});
  };

  if (!user) {
    return null;
  }

  // Allow both admins and managers to view this page
  if (user.role !== 'admin' && user.role !== 'manager') {
    return null;
  }

  // Only admins can manage users
  const canManageUsers = user.role === 'admin';

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>User Management</h1>
        {canManageUsers && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add New User'}
          </button>
        )}
      </div>
      
      {showForm && canManageUsers && (
        <div className={`${styles.card} ${styles.formCard}`}>
          <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name" className="form-label">Name</label>
              <input
                type="text"
                id="name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Enter user name"
                maxLength="150"
              />
              <div className={styles.characterCount}>
                {formData.name.length}/150
              </div>
              {errors.name && <div className="error-text">{errors.name}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                id="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                maxLength="50"
                placeholder="Enter user email"
              />
              {errors.email && <div className="error-text">{errors.email}</div>}
            </div>
            
            <div className="form-group">
              <label htmlFor="mobile" className="form-label">Mobile Number</label>
              <input
                type="tel"
                id="mobile"
                className={`form-input ${errors.mobile ? 'error' : ''}`}
                value={formData.mobile}
                onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                placeholder="Enter mobile number with country code (e.g., +919876543210)"
              />
              {errors.mobile && <div className="error-text">{errors.mobile}</div>}
            </div>
            
            {!editingUser && (
              <div className="form-group">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  id="password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  minLength="5"
                  maxLength="50"
                  placeholder="Enter password"
                />
                {errors.password && <div className="error-text">{errors.password}</div>}
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="role" className="form-label">Role</label>
              <select
                id="role"
                className="form-input"
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                /> Active User
              </label>
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingUser ? 'Update User' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}
      
      {/* Custom Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '10px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
            padding: '2rem',
            width: '100%',
            maxWidth: '400px'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>Confirm Delete</h3>
            <p style={{ margin: '0 0 1.5rem 0', color: '#666' }}>
              Are you sure you want to delete user <strong>{userToDelete?.name}</strong>?
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                className="btn btn-secondary"
                onClick={cancelDelete}
                style={{ padding: '0.5rem 1rem' }}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger"
                onClick={confirmDelete}
                style={{ padding: '0.5rem 1rem' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      
      {loading ? (
        <div className={styles.loading}>
          <p>Loading users...</p>
        </div>
      ) : (
        <div className={`${styles.card} ${styles.tableCard}`}>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Role</th>
                  <th>Status</th>
                  {canManageUsers && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.mobile}</td>
                    <td>
                      <span className={`${styles.role} ${styles[user.role]}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.status} ${user.isActive ? styles.active : styles.inactive}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {canManageUsers && (
                      <td>
                        <div className={styles.actions}>
                          <button 
                            className={styles.iconButton}
                            onClick={() => handleEdit(user)}
                            title="Edit"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                          <button 
                            className={styles.iconButton}
                            onClick={() => handleDelete(user._id)}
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
      )}
    </div>
  );
}