# Mobiloitte Project Management System - Features

## Core Features Implemented

### 1. User Authentication System
- **Login Form**:
  - Email field with placeholder "Please enter your email."
  - Email validation (max 50 characters)
  - Error message: "Please enter your valid email."
  - Password field (5–50 characters)
  - Show/hide password icon
  - Bottom red inline alerts:
    - "Please enter your email." (when empty)
    - "Please enter your password." (when empty)
- **Preconfigured Admin Credentials**:
  - Email: mobiloitte@gmail.com
  - Password: Mobiloitte@123
- **JWT-based Authentication**:
  - Secure token generation and validation
  - Protected routes based on authentication status

### 2. Role-based Access Control
- **Admin Role**:
  - Full system access
  - User management (add/edit/delete)
  - System settings access
- **Manager Role**:
  - Create/edit/delete projects
  - Assign projects to employees
  - Create/edit/delete tasks
- **Employee Role**:
  - View assigned projects and tasks
  - Update task status

### 3. User Management (Admin-only)
- **User CRUD Operations**:
  - Create new users with validation
  - Read user information
  - Update user details
  - Delete users
- **Validation**:
  - Email required with validation
  - Mobile number validation with country digit rules
  - Password strength requirements

### 4. Project Management
- **Project CRUD Operations**:
  - Create new projects with validation
  - Read project information
  - Update project details
  - Delete projects
- **Validation**:
  - Start date must be today or later
  - End date must be after start date
  - Required fields validation
- **Team Management**:
  - Assign users to projects
  - View project team members

### 5. Task Management
- **Task CRUD Operations**:
  - Create new tasks with validation
  - Read task information
  - Update task details
  - Delete tasks
- **Task Assignment**:
  - Assign tasks to team members
  - Track task progress
- **Task Properties**:
  - Priority levels (low, medium, high)
  - Status tracking (todo, in_progress, review, completed)
  - Due dates and start dates

### 6. Real-time Updates
- **WebSocket Integration**:
  - Live updates for project changes
  - Live updates for task changes
  - Instant notification of system events
- **Event Broadcasting**:
  - Project creation/update/deletion
  - Task creation/update/deletion

### 7. Responsive Design
- **Mobile-friendly Interface**:
  - Adapts to different screen sizes
  - Touch-friendly controls
  - Optimized layout for mobile devices
- **Modern UI Components**:
  - Clean, professional design
  - Intuitive navigation
  - Visual feedback for user actions

### 8. Error Handling and Validation
- **Client-side Validation**:
  - Form validation before submission
  - Real-time feedback for user inputs
- **Server-side Validation**:
  - Data validation and sanitization
  - Error responses with meaningful messages
- **User Feedback**:
  - Success messages
  - Error alerts
  - Loading states

## Technical Implementation Details

### Frontend (Next.js)
- **Framework**: Next.js with React
- **Styling**: CSS Modules for component-scoped styling
- **Routing**: Next.js Router for client-side navigation
- **State Management**: React useState/useEffect hooks
- **API Integration**: Fetch API for backend communication
- **Real-time**: Socket.IO Client for WebSocket communication

### Backend (Node.js/Express)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT for secure authentication
- **Validation**: Custom validation middleware
- **Security**: bcrypt.js for password hashing
- **Real-time**: Socket.IO Server for WebSocket communication

### Database (MongoDB)
- **Collections**:
  - Users: Store user information and roles
  - Projects: Store project details and team assignments
  - Tasks: Store task information and assignments
- **Relationships**:
  - Users to Projects (many-to-many)
  - Projects to Tasks (one-to-many)
  - Users to Tasks (many-to-many)

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create new project (Manager/Admin)
- `PUT /api/projects/:id` - Update project (Manager/Admin)
- `DELETE /api/projects/:id` - Delete project (Manager/Admin)
- `POST /api/projects/:id/assign` - Assign user to project (Manager/Admin)

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create new task (Manager/Admin)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Manager/Admin)

## Security Features

- **Authentication**: JWT-based authentication system
- **Authorization**: Role-based access control
- **Data Validation**: Comprehensive input validation
- **Password Security**: bcrypt.js password hashing
- **CORS Protection**: Cross-Origin Resource Sharing controls
- **Error Handling**: Secure error responses without sensitive information

## User Experience Features

- **Dashboard**: Overview of projects and tasks
- **Navigation**: Intuitive menu system based on user role
- **Forms**: User-friendly forms with validation
- **Tables**: Responsive data tables with sorting
- **Modals**: Contextual actions and information display
- **Notifications**: Visual feedback for user actions
- **Loading States**: Progress indicators for async operations