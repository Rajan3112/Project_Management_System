# Mobiloitte Project Management System - Usage Guide

## Getting Started

### Prerequisites
1. Node.js (version 14 or higher)
2. MongoDB (local installation or MongoDB Atlas account)
3. Git (optional, for cloning the repository)

### Installation

#### Option 1: Using the Setup Script
```bash
# Clone the repository
git clone <repository-url>
cd project3

# Run the setup script
npm run setup
```

#### Option 2: Manual Installation
```bash
# Clone the repository
git clone <repository-url>
cd project3

# Install dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..

# Create environment file
cp backend/.env.example backend/.env
# Edit backend/.env to add your MongoDB connection string
```

### Running the Application

1. **Start MongoDB** (if using local installation)
2. **Run the development servers**:
   ```bash
   npm run dev
   ```
3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## User Roles and Capabilities

### Admin User
**Preconfigured Credentials**:
- Email: mobiloitte@gmail.com
- Password: Mobiloitte@123

**Capabilities**:
- Access to all system features
- User management (add/edit/delete users)
- View all projects and tasks
- System settings access

### Manager User
**Capabilities**:
- Create, edit, and delete projects
- Assign projects to employees
- Create, edit, and delete tasks
- View projects they manage
- View tasks in their projects

### Employee User
**Capabilities**:
- View projects they are assigned to
- View tasks assigned to them
- Update task status and progress

## Step-by-Step Usage

### 1. Login
1. Navigate to http://localhost:3000
2. Click "Login to Dashboard"
3. Enter your credentials:
   - For admin access, use the preconfigured credentials
   - For other roles, an admin must create your account first

### 2. Admin User Management
1. After logging in as admin, navigate to the "Users" section
2. Click "Add New User"
3. Fill in the user details:
   - Name
   - Email (must be valid)
   - Mobile number (with country code)
   - Role (employee, manager, or admin)
   - Password (for new users)
4. Click "Create User"

### 3. Project Management
1. Navigate to the "Projects" section
2. Managers and Admins can create new projects:
   - Click "Add New Project"
   - Fill in project details:
     - Name
     - Description
     - Start Date (must be today or later)
     - End Date (must be after start date)
   - Click "Create Project"
3. View project details:
   - Click on a project name to view details
   - Assign team members to the project
   - Create tasks for the project

### 4. Task Management
1. Navigate to the "Tasks" section or view tasks within a project
2. Managers and Admins can create new tasks:
   - Click "Add New Task"
   - Fill in task details:
     - Title
     - Description
     - Project (select from dropdown)
     - Assign To (select team member)
     - Start Date
     - Due Date (must be after start date)
     - Status (todo, in_progress, review, completed)
     - Priority (low, medium, high)
   - Click "Create Task"
3. Employees can update their task status:
   - Navigate to the task
   - Update status as work progresses

### 5. Dashboard
1. The dashboard provides an overview of:
   - Number of projects
   - Number of tasks
   - User role
   - Recent projects and tasks

### 6. Settings
1. Admins can access system settings
2. View system information
3. See preconfigured admin credentials

## Real-time Features

The system provides real-time updates for:
- New projects
- Project updates
- Project deletions
- New tasks
- Task updates
- Task deletions

These updates are automatically reflected in the UI without requiring a page refresh.

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check your MongoDB connection string in `backend/.env`
   - For MongoDB Atlas, ensure your IP is whitelisted

2. **Port Conflicts**:
   - The backend runs on port 5000 by default
   - The frontend runs on port 3000 by default
   - Change ports in `.env` files if needed

3. **Login Issues**:
   - Ensure you're using the correct credentials
   - For admin access, use: mobiloitte@gmail.com / Mobiloitte@123
   - For other roles, contact your system administrator

### Resetting the System

To reset the system to its initial state:
1. Stop the development servers (Ctrl+C)
2. Clear the MongoDB database
3. Restart the development servers:
   ```bash
   npm run dev
   ```
4. The admin user will be recreated automatically

## API Usage

The system provides a RESTful API for all operations. You can access the API directly at `http://localhost:5000/api/`.

### Authentication
All API requests (except login) require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Example API Calls

1. **Login**:
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "mobiloitte@gmail.com", "password": "Mobiloitte@123"}'
   ```

2. **Get Projects**:
   ```bash
   curl -X GET http://localhost:5000/api/projects \
     -H "Authorization: Bearer <your-jwt-token>"
   ```

3. **Create Project**:
   ```bash
   curl -X POST http://localhost:5000/api/projects \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <your-jwt-token>" \
     -d '{"name": "New Project", "description": "Project Description", "startDate": "2023-10-01", "endDate": "2023-12-31"}'
   ```

## Security Best Practices

1. **Change Default Credentials**:
   - After first login, change the admin password
   - Use strong, unique passwords

2. **Environment Variables**:
   - Keep sensitive information in environment variables
   - Never commit `.env` files to version control

3. **JWT Secrets**:
   - Use a strong, random JWT secret in production
   - Rotate secrets periodically

4. **MongoDB Security**:
   - Enable authentication on MongoDB
   - Use strong passwords for database users
   - Limit network exposure

## Customization

### Branding
- Update the logo in `frontend/components/Logo.js`
- Modify color schemes in CSS files
- Update the site title in `frontend/pages/_app.js`

### Adding New Features
1. Create new API endpoints in `backend/routes/`
2. Implement controller logic in `backend/controllers/`
3. Add new models in `backend/models/` if needed
4. Create new pages in `frontend/pages/`
5. Add corresponding styles in `frontend/styles/`

## Support

For issues, questions, or feature requests, please:
1. Check the documentation
2. Review the code in the repository
3. Submit an issue on the GitHub repository