# Mobiloitte Project Management System Architecture

## System Overview

```mermaid
graph TD
    A[Frontend - Next.js] -->|API Calls| B(Backend - Node.js/Express)
    B --> C[MongoDB Database]
    B --> D[(Socket.IO - Real-time Updates)]
    D --> A
```

## Component Details

### Frontend (Next.js)
- **Framework**: Next.js with React
- **Styling**: CSS Modules
- **State Management**: React useState/useEffect
- **Routing**: Next.js Router
- **Real-time**: Socket.IO Client

### Backend (Node.js/Express)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO Server
- **Validation**: Custom validation middleware

### Database (MongoDB)
- **Users Collection**: Store user information (admin, managers, employees)
- **Projects Collection**: Store project details and team assignments
- **Tasks Collection**: Store task information and assignments

## Data Flow

1. **User Authentication**:
   - User submits login credentials to frontend
   - Frontend sends credentials to backend API
   - Backend validates credentials against database
   - Backend generates JWT token and sends to frontend
   - Frontend stores token in localStorage

2. **Data Retrieval**:
   - Frontend makes authenticated API calls to backend
   - Backend validates JWT token
   - Backend queries MongoDB for requested data
   - Backend sends data back to frontend
   - Frontend updates UI with received data

3. **Real-time Updates**:
   - When data is created/updated/deleted, backend emits Socket.IO events
   - Frontend listens for Socket.IO events
   - Frontend updates UI in real-time when events are received

## Security Features

- **Authentication**: JWT-based authentication
- **Authorization**: Role-based access control (admin, manager, employee)
- **Data Validation**: Server-side validation for all inputs
- **Password Security**: bcrypt.js for password hashing
- **CORS**: Cross-Origin Resource Sharing protection

## Role-based Access Control

### Admin
- Full access to all system features
- User management (create, read, update, delete)
- System settings configuration

### Manager
- Project creation and management
- Task assignment to team members
- Team member management within projects

### Employee
- View assigned projects and tasks
- Update task status and progress
- Communicate within assigned projects

## API Endpoints Structure

```
/api
  /auth
    POST /login
    POST /register
  /users
    GET /
    GET /:id
    POST /
    PUT /:id
    DELETE /:id
  /projects
    GET /
    GET /:id
    POST /
    PUT /:id
    DELETE /:id
    POST /:id/assign
  /tasks
    GET /
    GET /:id
    POST /
    PUT /:id
    DELETE /:id
```

## Real-time Events

- `projectCreated`: Emitted when a new project is created
- `projectUpdated`: Emitted when a project is updated
- `projectDeleted`: Emitted when a project is deleted
- `taskCreated`: Emitted when a new task is created
- `taskUpdated`: Emitted when a task is updated
- `taskDeleted`: Emitted when a task is deleted

## File Structure

```
project3/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── .env
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── styles/
│   ├── public/
│   └── next.config.js
├── package.json
├── README.md
└── ARCHITECTURE.md
```