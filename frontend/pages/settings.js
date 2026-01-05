import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import styles from '../styles/Settings.module.css';

export default function Settings({ user }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProjects: 0,
    totalTasks: 0
  });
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

    fetchStats();
  }, [user, router]);

  const fetchStats = async () => {
    try {
      // Fetch users count
      const usersResponse = await fetch('http://localhost:5000/api/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Fetch projects count
      const projectsResponse = await fetch('http://localhost:5000/api/projects', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Fetch tasks count
      const tasksResponse = await fetch('http://localhost:5000/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (usersResponse.ok && projectsResponse.ok && tasksResponse.ok) {
        const users = await usersResponse.json();
        const projects = await projectsResponse.json();
        const tasks = await tasksResponse.json();
        
        setStats({
          totalUsers: users.length,
          totalProjects: projects.length,
          totalTasks: tasks.length
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  // Allow both admins and managers to view this page
  if (user.role !== 'admin' && user.role !== 'manager') {
    return null;
  }

  return (
    <div className={styles.container}>
      <h1>System Settings</h1>
      
      <div className={styles.stats}>
        <div className={`${styles.statCard} ${styles.usersCard}`}>
          <h3>Total Users</h3>
          <p className={styles.statNumber}>{loading ? '...' : stats.totalUsers}</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.projectsCard}`}>
          <h3>Total Projects</h3>
          <p className={styles.statNumber}>{loading ? '...' : stats.totalProjects}</p>
        </div>
        
        <div className={`${styles.statCard} ${styles.tasksCard}`}>
          <h3>Total Tasks</h3>
          <p className={styles.statNumber}>{loading ? '...' : stats.totalTasks}</p>
        </div>
      </div>
      
      <div className={styles.settingsSections}>
        <div className="card">
          <h2>System Information</h2>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Application Name:</span>
            <span>Mobiloitte Project Management System</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Version:</span>
            <span>1.0.0</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Environment:</span>
            <span>Development</span>
          </div>
        </div>
      </div>
    </div>
  );
}