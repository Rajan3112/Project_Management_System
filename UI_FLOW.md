# Mobiloitte Project Management System - UI Flow

## User Journey Diagram

```mermaid
graph TD
    A[Homepage] --> B{Authenticated?}
    B -->|No| C[Login Page]
    B -->|Yes| D[Dashboard]
    C --> E{Valid Credentials?}
    E -->|No| C
    E -->|Yes| D
    D --> F[Navigation Menu]
    F --> G[Projects]
    F --> H[Tasks]
    F --> I[Users - Admin Only]
    F --> J[Settings - Admin Only]
    F --> K[Logout]
    G --> L[Projects List]
    L --> M[Add New Project - Manager/Admin]
    L --> N[Project Details]
    N --> O[Assign Team Members]
    N --> P[Add Tasks]
    H --> Q[Tasks List]
    Q --> R[Add New Task - Manager/Admin]
    Q --> S[Update Task Status - Employee]
    I --> T[User Management]
    T --> U[Add New User]
    T --> V[Edit User]
    T --> W[Delete User]
    J --> X[System Settings]
    K --> A
```

## Screen-by-Screen Breakdown

### 1. Homepage (/)
- **Purpose**: Welcome screen for the application
- **Elements**:
  - Company logo and name ("Mobiloitte")
  - Welcome message
  - Feature highlights (cards)
  - Login button (if not authenticated)
  - Redirect to dashboard (if authenticated)

### 2. Login Page (/login)
- **Purpose**: Authenticate users into the system
- **Elements**:
  - Email input field with validation
    - Placeholder: "Please enter your email."
    - Max length: 50 characters
    - Validation: Email format
    - Error message: "Please enter your valid email."
  - Password input field with validation
    - Length: 5-50 characters
    - Show/hide toggle icon
    - Error messages:
      - "Please enter your email." (when empty)
      - "Please enter your password." (when empty)
  - Login button
  - Preconfigured admin credentials display
  - Form validation and error handling

### 3. Dashboard (/dashboard)
- **Purpose**: Provide an overview of the user's projects and tasks
- **Elements**:
  - Welcome message with user name
  - Statistics cards:
    - Total projects
    - Total tasks
    - User role
  - Recent projects section
  - Recent tasks section
  - Navigation menu

### 4. Projects List (/projects)
- **Purpose**: Display all projects accessible to the user
- **Elements**:
  - Page title: "Projects"
  - "Add New Project" button (Manager/Admin only)
  - Projects table with columns:
    - Name
    - Description
    - Start Date
    - End Date
    - Status
    - Manager
    - Actions (View, Edit, Delete - based on role)
  - Project status indicators (color-coded)
  - Empty state message when no projects exist

### 5. Project Detail (/projects/[id])
- **Purpose**: Show detailed information about a specific project
- **Elements**:
  - Back to projects link
  - Project name as page title
  - Project details card:
    - Description
    - Start Date
    - End Date
    - Status
    - Manager
  - Team members card:
    - List of assigned members
    - Ability to assign new members (Manager/Admin)
  - Tasks section:
    - "Add Task" button (Manager/Admin)
    - Tasks table with columns:
      - Title
      - Assigned To
      - Start Date
      - Due Date
      - Status
      - Priority
  - Task status and priority indicators (color-coded)

### 6. Tasks List (/tasks)
- **Purpose**: Display all tasks accessible to the user
- **Elements**:
  - Page title: "Tasks"
  - "Add New Task" button (Manager/Admin only)
  - Tasks table with columns:
    - Title
    - Project
    - Assigned To
    - Start Date
    - Due Date
    - Status
    - Priority
    - Actions (Edit, Delete - based on role)
  - Task status and priority indicators (color-coded)
  - Empty state message when no tasks exist

### 7. User Management (/users) - Admin Only
- **Purpose**: Manage system users (Admin only)
- **Elements**:
  - Page title: "User Management"
  - "Add New User" button
  - Users table with columns:
    - Name
    - Email
    - Mobile
    - Role
    - Status (Active/Inactive)
    - Actions (Edit, Delete)
  - User role and status indicators (color-coded)
  - Empty state message when no users exist

### 8. System Settings (/settings) - Admin Only
- **Purpose**: View system information and settings (Admin only)
- **Elements**:
  - Page title: "System Settings"
  - System statistics cards:
    - Total Users
    - Total Projects
    - Total Tasks
  - System information section:
    - Application name
    - Version
    - Environment
  - Preconfigured admin credentials display
  - Security notes

## Navigation Flow

### Unauthenticated User
```
Homepage → Login Page → Dashboard (after successful login)
```

### Admin User
```
Dashboard ↔ Projects ↔ Project Detail ↔ Tasks
Dashboard ↔ Users ↔ User Management
Dashboard ↔ Settings
Dashboard → Logout → Homepage
```

### Manager User
```
Dashboard ↔ Projects ↔ Project Detail ↔ Tasks
Dashboard ↔ Tasks
Dashboard → Logout → Homepage
```

### Employee User
```
Dashboard ↔ Projects → Project Detail ↔ Tasks
Dashboard ↔ Tasks
Dashboard → Logout → Homepage
```

## Form Flows

### Login Form
1. User enters email and password
2. Frontend validation:
   - Email format and length
   - Password length
3. If validation passes, submit to backend
4. Backend validation:
   - Check credentials against database
   - Verify user exists and is active
5. If valid:
   - Generate JWT token
   - Return user data and token
   - Store token in localStorage
   - Redirect to dashboard
6. If invalid:
   - Display error message: "Please you are not valid."

### Add/Edit Project Form
1. User clicks "Add New Project" or "Edit" button
2. Form appears with fields:
   - Name (required)
   - Description (required)
   - Start Date (required, must be today or later)
   - End Date (required, must be after start date)
3. User fills in form
4. Frontend validation:
   - All required fields filled
   - Date validation
5. If validation passes, submit to backend
6. Backend validation:
   - Check permissions (Manager/Admin)
   - Validate data
7. If valid:
   - Save to database
   - Emit Socket.IO event for real-time update
   - Update UI
8. If invalid:
   - Display specific error messages

### Add/Edit Task Form
1. User clicks "Add New Task" or "Edit" button
2. Form appears with fields:
   - Title (required)
   - Description (required)
   - Project (required, dropdown)
   - Assign To (required, dropdown)
   - Start Date (required)
   - Due Date (required, must be after start date)
   - Status (default: todo)
   - Priority (default: medium)
3. User fills in form
4. Frontend validation:
   - All required fields filled
   - Date validation
5. If validation passes, submit to backend
6. Backend validation:
   - Check permissions
   - Validate data
7. If valid:
   - Save to database
   - Emit Socket.IO event for real-time update
   - Update UI
8. If invalid:
   - Display specific error messages

### Add/Edit User Form (Admin Only)
1. User clicks "Add New User" or "Edit" button
2. Form appears with fields:
   - Name (required)
   - Email (required, validated)
   - Mobile (required, validated)
   - Password (required for new users)
   - Role (default: employee)
   - Active status (default: active)
3. User fills in form
4. Frontend validation:
   - All required fields filled
   - Email format and length
   - Mobile number format
   - Password length (if provided)
5. If validation passes, submit to backend
6. Backend validation:
   - Check permissions (Admin only)
   - Validate data
   - Check for duplicate email
7. If valid:
   - Save to database
   - Update UI
8. If invalid:
   - Display specific error messages

## Real-time Updates

### Project Updates
- When a project is created/updated/deleted:
  1. Backend emits Socket.IO event
  2. Frontend receives event
  3. UI automatically updates without page refresh

### Task Updates
- When a task is created/updated/deleted:
  1. Backend emits Socket.IO event
  2. Frontend receives event
  3. UI automatically updates without page refresh

## Responsive Design Breakpoints

### Desktop (> 1024px)
- Full-width layouts
- Multi-column grids
- Standard navigation menu

### Tablet (768px - 1024px)
- Adjusted grid layouts
- Collapsed navigation menu
- Larger touch targets

### Mobile (< 768px)
- Single-column layouts
- Hamburger menu for navigation
- Stacked form elements
- Simplified tables with horizontal scrolling

## Accessibility Features

### Keyboard Navigation
- Tab order through form elements
- Enter key submission
- Escape key to close modals

### Screen Reader Support
- Proper heading hierarchy
- ARIA labels for interactive elements
- Alt text for images

### Color Contrast
- Sufficient contrast ratios for text
- Color-coded status indicators with text labels
- Focus indicators for interactive elements

## Error Handling UI

### Form Validation Errors
- Inline error messages below fields
- Red border around invalid fields
- Summary of errors at top of form

### System Errors
- Toast notifications for API errors
- Error pages for 404/500 errors
- Clear error messages with recovery suggestions

### Loading States
- Spinner indicators for API calls
- Skeleton screens for content loading
- Disabled buttons during submission