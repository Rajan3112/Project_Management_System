# Mobiloitte Project Management System - Project Structure

## Overall Directory Structure

```
project3/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── components/
│   ├── pages/
│   │   └── projects/
│   ├── public/
│   ├── styles/
│   ├── next.config.js
│   └── package.json
├── node_modules/
├── package.json
├── README.md
├── FEATURES.md
├── ARCHITECTURE.md
├── USAGE.md
├── PROJECT_STRUCTURE.md
├── setup.sh
└── .gitignore
```

## Backend Structure

### Main Server File
- **server.js**: Entry point for the Express application, including:
  - Express app initialization
  - Middleware configuration
  - Route definitions
  - MongoDB connection
  - Socket.IO setup

### Configuration
- **config/db.js**: Database connection configuration

### Controllers
- **controllers/authController.js**: Authentication logic (login, registration)
- **controllers/userController.js**: User management logic (CRUD operations)
- **controllers/projectController.js**: Project management logic (CRUD operations)
- **controllers/taskController.js**: Task management logic (CRUD operations)

### Middleware
- **middleware/auth.js**: Authentication and authorization middleware
- **middleware/asyncHandler.js**: Async error handling wrapper

### Models
- **models/User.js**: User schema and model (email, password, name, mobile, role)
- **models/Project.js**: Project schema and model (name, description, dates, manager, team)
- **models/Task.js**: Task schema and model (title, description, project, assignee, dates, status, priority)

### Routes
- **routes/auth.js**: Authentication routes (login, register)
- **routes/users.js**: User management routes (CRUD operations)
- **routes/projects.js**: Project management routes (CRUD operations)
- **routes/tasks.js**: Task management routes (CRUD operations)

### Environment Configuration
- **.env**: Environment variables (MongoDB URI, JWT secret, port)

## Frontend Structure

### Main Application Files
- **pages/_app.js**: Main application component with global layout and state
- **components/Layout.js**: Main layout component with header and navigation
- **components/Logo.js**: Logo component

### Pages
- **pages/index.js**: Homepage with welcome message
- **pages/login.js**: Login page with form validation
- **pages/dashboard.js**: Dashboard with project/task overview
- **pages/projects.js**: Projects listing page
- **pages/projects/[id].js**: Individual project detail page
- **pages/tasks.js**: Tasks listing page
- **pages/users.js**: User management page (admin only)
- **pages/settings.js**: System settings page (admin only)

### Components
- **components/Layout.js**: Main layout with navigation
- **components/Logo.js**: Application logo

### Styles
- **styles/globals.css**: Global CSS styles and utility classes
- **styles/Layout.module.css**: Styles for the main layout
- **styles/Home.module.css**: Styles for the homepage
- **styles/Login.module.css**: Styles for the login page
- **styles/Dashboard.module.css**: Styles for the dashboard
- **styles/Projects.module.css**: Styles for the projects page
- **styles/ProjectDetail.module.css**: Styles for the project detail page
- **styles/Tasks.module.css**: Styles for the tasks page
- **styles/Users.module.css**: Styles for the users page
- **styles/Settings.module.css**: Styles for the settings page
- **styles/Logo.module.css**: Styles for the logo component

### Public Assets
- **public/favicon.ico**: Website favicon

### Configuration
- **next.config.js**: Next.js configuration file

## Root Level Files

### Package Management
- **package.json**: Root package.json for concurrently running frontend and backend
- **backend/package.json**: Backend dependencies and scripts
- **frontend/package.json**: Frontend dependencies and scripts

### Documentation
- **README.md**: Main project documentation
- **FEATURES.md**: Detailed feature list
- **ARCHITECTURE.md**: System architecture documentation
- **USAGE.md**: User guide and instructions
- **PROJECT_STRUCTURE.md**: This file

### Setup and Configuration
- **setup.sh**: Automated setup script
- **.gitignore**: Git ignore file

## Data Flow Architecture

### Frontend to Backend Communication
1. **API Calls**: Frontend makes HTTP requests to backend API endpoints
2. **Authentication**: JWT tokens are used for authentication
3. **Data Transfer**: JSON format for data exchange
4. **Error Handling**: Standard HTTP status codes and error messages

### Backend to Database Communication
1. **Mongoose ODM**: Object Document Mapping for MongoDB
2. **Models**: Schema definitions for data validation
3. **Controllers**: Business logic implementation
4. **Routes**: API endpoint definitions

### Real-time Communication
1. **Socket.IO**: Bidirectional communication between frontend and backend
2. **Event Emitters**: Backend emits events on data changes
3. **Event Listeners**: Frontend listens for real-time updates

## File Naming Conventions

### Backend
- **Controllers**: [name]Controller.js (e.g., userController.js)
- **Models**: [Name].js with PascalCase (e.g., User.js)
- **Routes**: [name].js (e.g., users.js)
- **Middleware**: [name].js (e.g., auth.js)

### Frontend
- **Pages**: [name].js or [name]/index.js for directories
- **Components**: [Name].js with PascalCase (e.g., Layout.js)
- **Styles**: [Name].module.css with matching component names
- **Public Assets**: Descriptive names with appropriate extensions

## Component Hierarchy

```
_app.js
└── Layout.js
    ├── Header/Navigation
    └── Page Content
        ├── index.js (Homepage)
        ├── login.js (Login Page)
        ├── dashboard.js (Dashboard)
        ├── projects.js (Projects List)
        │   └── [id].js (Project Detail)
        ├── tasks.js (Tasks List)
        ├── users.js (User Management - Admin)
        └── settings.js (Settings - Admin)
```

## State Management

### Frontend
- **React State**: useState hook for component-level state
- **Global State**: User authentication state in _app.js
- **Form State**: Local state management in form components
- **Data Fetching**: useEffect hook for API calls

### Backend
- **Database State**: MongoDB collections
- **Session State**: JWT tokens (stateless)
- **Real-time State**: Socket.IO connections

## Routing Structure

### Frontend Routes
- **/**: Homepage
- **/login**: Login page
- **/dashboard**: User dashboard
- **/projects**: Projects listing
- **/projects/[id]**: Individual project details
- **/tasks**: Tasks listing
- **/users**: User management (admin only)
- **/settings**: System settings (admin only)

### Backend API Routes
- **/api/auth/**: Authentication endpoints
  - POST /login
  - POST /register
- **/api/users/**: User management endpoints
  - GET /
  - GET /:id
  - POST /
  - PUT /:id
  - DELETE /:id
- **/api/projects/**: Project management endpoints
  - GET /
  - GET /:id
  - POST /
  - PUT /:id
  - DELETE /:id
  - POST /:id/assign
- **/api/tasks/**: Task management endpoints
  - GET /
  - GET /:id
  - POST /
  - PUT /:id
  - DELETE /:id

## Development Workflow

### Adding New Features
1. **Backend First**:
   - Define data model in models/
   - Create controller logic in controllers/
   - Add routes in routes/
   - Test API with tools like Postman

2. **Frontend Integration**:
   - Create new page in pages/
   - Add corresponding styles in styles/
   - Implement API calls in page components
   - Test user interface

### Code Organization Principles
1. **Separation of Concerns**: Each file has a single responsibility
2. **Consistency**: Follow established naming and structure patterns
3. **Modularity**: Components and modules are reusable
4. **Scalability**: Structure supports future growth
5. **Maintainability**: Clear organization makes updates easier

## Testing Structure

### Backend Testing
- **Unit Tests**: Test individual controller functions
- **Integration Tests**: Test API endpoints
- **Database Tests**: Test model operations

### Frontend Testing
- **Component Tests**: Test individual React components
- **Integration Tests**: Test page functionality
- **End-to-End Tests**: Test user workflows

## Deployment Structure

### Production Build
- **Backend**: Compiled Node.js application
- **Frontend**: Static files generated by Next.js build process
- **Database**: MongoDB database (local or cloud)

### Environment-Specific Configurations
- **Development**: Local development settings
- **Production**: Optimized settings for deployment
- **Testing**: Configuration for automated tests

## Extensibility Points

### Adding New Entities
1. Create new model in backend/models/
2. Create controller in backend/controllers/
3. Add routes in backend/routes/
4. Create frontend page in frontend/pages/
5. Add styles in frontend/styles/

### Adding New User Roles
1. Update role enum in User model
2. Update authorization middleware
3. Update frontend navigation based on role
4. Add role-specific UI components

### Adding New Features
1. Follow the existing pattern for similar features
2. Maintain consistency with current architecture
3. Update documentation as needed
4. Add appropriate tests