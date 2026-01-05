# Mobiloitte Project Management System - Quick Start Guide

## Getting Started in 5 Minutes

Follow these steps to get the Mobiloitte Project Management System up and running quickly.

### Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (version 14 or higher)
- npm (usually comes with Node.js)
- MongoDB (local installation or MongoDB Atlas account)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd project3
```

### Step 2: Run the Setup Script

```bash
npm run setup
```

This command will:
- Install all backend and frontend dependencies
- Create necessary environment files
- Initialize the database with the admin user

### Step 3: Start MongoDB

If you're using a local MongoDB installation:
```bash
# On macOS/Linux
mongod

# On Windows
net start MongoDB
```

For MongoDB Atlas, ensure your connection string is configured in `backend/.env`.

### Step 4: Start the Development Servers

```bash
npm run dev
```

This command starts both the backend and frontend servers simultaneously:
- Backend API: http://localhost:5000
- Frontend Application: http://localhost:3000

### Step 5: Access the Application

1. Open your browser and navigate to http://localhost:3000
2. Click "Login to Dashboard"
3. Use the preconfigured admin credentials:
   - Email: mobiloitte@gmail.com
   - Password: Mobiloitte@123

### Step 6: Explore the System

As an admin user, you can:
- Navigate to the "Users" section to create new users
- Go to "Projects" to create and manage projects
- Access "Tasks" to create and assign tasks
- View system settings in the "Settings" section

## First-Time User Setup

### Creating Your First User

1. Log in as admin using the preconfigured credentials
2. Navigate to the "Users" section
3. Click "Add New User"
4. Fill in the user details:
   - Name: John Manager
   - Email: john@mobiloitte.com
   - Mobile: +1234567890
   - Role: Manager
   - Password: SecurePassword123
5. Click "Create User"

### Creating Your First Project

1. Navigate to the "Projects" section
2. Click "Add New Project"
3. Fill in the project details:
   - Name: Website Redesign
   - Description: Complete redesign of company website
   - Start Date: Today's date
   - End Date: Future date (after start date)
4. Click "Create Project"

### Assigning Team Members to a Project

1. Click on the project name to view details
2. In the "Team Members" section, select a user from the list
3. Click "Assign" to add them to the project

### Creating Your First Task

1. Navigate to the "Tasks" section or view tasks within a project
2. Click "Add New Task"
3. Fill in the task details:
   - Title: Create wireframes
   - Description: Design initial wireframes for homepage
   - Project: Select the project you created
   - Assign To: Select a team member
   - Start Date: Today's date
   - Due Date: Future date (after start date)
   - Priority: Medium
4. Click "Create Task"

## Common Tasks

### Adding More Users
1. Navigate to "Users" section
2. Click "Add New User"
3. Fill in user details
4. Assign appropriate role
5. Click "Create User"

### Creating Projects
1. Navigate to "Projects" section
2. Click "Add New Project"
3. Fill in project details
4. Click "Create Project"

### Assigning Tasks
1. Navigate to "Tasks" section
2. Click "Add New Task"
3. Fill in task details
4. Assign to team member
5. Click "Create Task"

### Updating Task Status
1. Navigate to "Tasks" section
2. Find your task in the list
3. Click "Edit" for the task
4. Update the status field
5. Click "Update Task"

## Troubleshooting

### Common Issues and Solutions

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check your MongoDB connection string in `backend/.env`
   - For MongoDB Atlas, ensure your IP is whitelisted

2. **Port Conflicts**
   - The backend runs on port 5000 by default
   - The frontend runs on port 3000 by default
   - Change ports in `.env` files if needed

3. **Login Issues**
   - Ensure you're using the correct credentials
   - For admin access, use: mobiloitte@gmail.com / Mobiloitte@123
   - For other roles, contact your system administrator

4. **Dependency Installation Issues**
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and package-lock.json
   - Run `npm install` again

### Resetting the System

To reset the system to its initial state:
1. Stop the development servers (Ctrl+C)
2. Clear the MongoDB database
3. Restart the development servers:
   ```bash
   npm run dev
   ```
4. The admin user will be recreated automatically

## Next Steps

After getting familiar with the basic functionality:
1. Explore all user roles by creating different types of users
2. Experiment with project and task management features
3. Review the comprehensive documentation in the repository
4. Customize the system for your specific needs

## Support

For additional help:
1. Review the detailed documentation files in the repository
2. Check the code comments for implementation details
3. Submit issues on the GitHub repository if you find bugs
4. Contribute improvements through pull requests

## System Information

- **Version**: 1.0.0
- **License**: MIT
- **Author**: Mobiloitte
- **Repository**: <repository-url>

Enjoy using the Mobiloitte Project Management System!