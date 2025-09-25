#  Task Management System

A secure, full-stack task management system built with NestJS backend, Angular frontend, and PostgreSQL database. Features role-based access control (RBAC), organization hierarchy, comprehensive audit logging, and enterprise-grade security.

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Setup Instructions](#setup-instructions)
- [Access Control & Data Models](#access-control--data-models)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

## Features

### Core Functionality
- ✅ **JWT Authentication** - Secure login/logout with token management
- ✅ **Role-Based Access Control** - Owner/Admin/Viewer roles with granular permissions
- ✅ **Organization Hierarchy** - Multi-level parent-child organization structure
- ✅ **Task Management** - Full CRUD operations with organization scoping
- ✅ **Audit Logging** - Comprehensive tracking of all user actions
- ✅ **Responsive UI** - Mobile-first Angular application with Tailwind CSS
- ✅ **Real-time Updates** - Live task status changes and notifications

### Security Features
- ✅ **Enterprise Security** - Helmet.js, rate limiting, CSP headers
- ✅ **Input Validation** - Comprehensive DTO validation and sanitization
- ✅ **CORS Protection** - Dynamic origin validation and security headers
- ✅ **SQL Injection Prevention** - Parameterized queries and input sanitization
- ✅ **XSS Protection** - Content sanitization and security headers

### Advanced Features
- ✅ **Multi-Organization Support** - Department-based task isolation
- ✅ **Audit Trail** - Complete history of user actions and data changes
- ✅ **Dark/Light Mode** - Theme switching capability
- ✅ **Kanban Board** - Visual task organization
- ✅ **Advanced Filtering** - Task filtering by status, priority, category
- ✅ **Statistics Dashboard** - Task analytics and reporting

## Architecture

### Monorepo Layout

```
task-management/
├── api/                          # NestJS Backend Application
│   ├── src/
│   │   ├── app/                  # Main application module
│   │   ├── auth/                 # Authentication (JWT, Passport)
│   │   ├── controllers/          # API route handlers
│   │   ├── decorators/           # Custom decorators (Roles, GetUser)
│   │   ├── dto/                  # Data Transfer Objects
│   │   ├── entities/             # TypeORM database entities
│   │   ├── guards/               # Route guards (Auth, Roles)
│   │   ├── middleware/           # Custom middleware
│   │   ├── services/             # Business logic services
│   │   └── main.ts               # Application entry point
│   └── package.json
│
├── dashboard/                    # Angular Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/       # UI components (auth, tasks, layout)
│   │   │   ├── guards/           # Route guards
│   │   │   ├── interceptors/     # HTTP interceptors
│   │   │   ├── models/           # TypeScript interfaces
│   │   │   ├── services/         # Angular services
│   │   │   └── app.routes.ts     # Route configuration
│   │   └── styles.css
│   └── project.json
│
├── node_modules/                 # Shared dependencies
├── nx.json                       # NX workspace configuration
├── package.json                  # Root package.json
└── tsconfig.base.json           # TypeScript base configuration
```

### Application Flow

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Angular UI    │────│  NestJS API     │────│  PostgreSQL DB  │
│                 │    │                 │    │                 │
│ • Login Form    │    │ • Auth Guards   │    │ • Users         │
│ • Task Dashboard│    │ • JWT Tokens    │    │ • Organizations │
│ • Organization  │    │ • RBAC Logic    │    │ • Tasks         │
│   Management    │    │ • Audit Logging │    │ • Audit Logs    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

##  Tech Stack

### Backend (NestJS)
- **Framework**: NestJS 11.x
- **Database**: PostgreSQL 14+
- **ORM**: TypeORM 0.3.x
- **Authentication**: Passport.js + JWT
- **Validation**: class-validator + class-transformer
- **Security**: Helmet.js, express-rate-limit
- **Testing**: Jest

### Frontend (Angular)
- **Framework**: Angular 20.2.4
- **Styling**: Tailwind CSS 3.4.0
- **State Management**: RxJS BehaviorSubject
- **HTTP Client**: Angular HttpClient
- **Forms**: Reactive Forms
- **Testing**: Karma + Jasmine

### DevOps & Tools
- **Monorepo**: NX Workspace
- **Version Control**: Git
- **Package Manager**: npm
- **Runtime**: Node.js 22.x (via NVM)
- **Database Tool**: DBeaver/PostgreSQL CLI

##  Quick Start

### Prerequisites
- **Node.js 22.x** (managed via NVM)
- **PostgreSQL 14+** running on port 5432
- **npm** package manager

### One-Line Setup (if you have NVM and PostgreSQL running)
```bash
# Clone and setup
git clone <repository-url>
cd task-management

# Install Node.js 22 and dependencies
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 22
npm install

# The database should already be configured with test data
# Start the applications
```

##  Setup Instructions

### 1. Environment Preparation

#### Install Node Version Manager (NVM)
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

#### Install Node.js 22
```bash
nvm install 22
nvm use 22
nvm alias default 22
```

#### Verify Installation
```bash
node --version  # Should show v22.x.x
npm --version   # Should show 10.x.x
```

### 2. Database Setup

#### Install PostgreSQL (macOS with Homebrew)
```bash
brew install postgresql@14
brew services start postgresql@14
```

#### Create Database User
```bash
psql -U postgres -c "CREATE USER bayo;"
psql -U postgres -c "CREATE DATABASE task_management OWNER bayo;"
```

#### Verify Database Connection
```bash
psql -h localhost -U bayo -d task_management -c "SELECT version();"
```

### 3. Application Setup

#### Clone and Install Dependencies
```bash
git clone <repository-url>
cd task-management

# Ensure Node.js 22 is active
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 22

# Install dependencies
npm install
```

#### Database Seeding
```bash
# Start backend temporarily to seed database
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 22
cd api && npx nest start --watch > /tmp/nest.log 2>&1 &
sleep 10
curl -X POST http://localhost:3007/api/seed
pkill -f "nest start"
```

### 4. Running the Applications

#### Backend (Terminal 1)
```bash
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 22
cd task-management/api
npx nest start --watch
```
✅ **Backend runs on**: `http://localhost:3007`

#### Frontend (Terminal 2)
```bash
export NVM_DIR="$HOME/.nvm" && [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh" && nvm use 22
cd task-management
npx nx serve dashboard --port=4200
```
✅ **Frontend runs on**: `http://localhost:4200`

### 5. Access the Application

Open your browser and navigate to:
- **Frontend UI**: `http://localhost:4200`
- **Backend API**: `http://localhost:3007/api`

##  Access Control & Data Models

### Role-Based Access Control (RBAC)

#### User Roles
- **Owner**: Full system access, organization management, audit logs
- **Admin**: Department management, user administration, task oversight
- **Viewer**: Read-only access to tasks in their organization

#### Permission Matrix
| Feature | Owner | Admin | Viewer |
|---------|-------|-------|--------|
| View Tasks | ✅ | ✅ | ✅ (own org) |
| Create Tasks | ✅ | ✅ | ❌ |
| Edit Tasks | ✅ | ✅ (own/assigned) | ❌ |
| Delete Tasks | ✅ | ✅ (own/assigned) | ❌ |
| Manage Organizations | ✅ | ✅ | ❌ |
| View Audit Logs | ✅ | ✅ | ❌ |
| User Management | ✅ | ✅ | ❌ |

### Organization Hierarchy

```
TechCorp Inc. (Parent - Level 1)
├── Engineering Department (Child - Level 2)
├── Marketing Department (Child - Level 2)
└── HR Department (Child - Level 2)
```

#### Access Rules
- **Parent Organization**: Company-wide access (Owner/Admin roles)
- **Child Organizations**: Department-specific access
- **Task Scoping**: Tasks belong to specific organizations
- **Hierarchy Traversal**: Admin/Owner can access child organization data

### Database Schema

#### Core Entities

**Users Table**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR UNIQUE NOT NULL,
  firstName VARCHAR NOT NULL,
  lastName VARCHAR NOT NULL,
  password VARCHAR NOT NULL,
  isActive BOOLEAN DEFAULT true,
  organizationId UUID REFERENCES organizations(id),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

**Organizations Table**
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  level VARCHAR CHECK (level IN ('parent', 'child')),
  parentId UUID REFERENCES organizations(id),
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

**Tasks Table**
```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  title VARCHAR NOT NULL,
  description TEXT,
  status VARCHAR CHECK (status IN ('todo', 'in-progress', 'done')),
  priority VARCHAR CHECK (priority IN ('low', 'medium', 'high')),
  category VARCHAR CHECK (category IN ('work', 'personal', 'shopping', 'health')),
  organizationId UUID REFERENCES organizations(id),
  createdById UUID REFERENCES users(id),
  dueDate TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

**Audit Logs Table**
```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  action VARCHAR CHECK (action IN ('create', 'update', 'delete', 'login', 'logout')),
  resource VARCHAR CHECK (resource IN ('task', 'user', 'organization', 'auth')),
  resourceId VARCHAR,
  userId UUID REFERENCES users(id),
  oldData JSONB,
  newData JSONB,
  description TEXT,
  ipAddress VARCHAR,
  userAgent TEXT,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

### Relationships
- **User ↔ Organization**: Many-to-one (users belong to organizations)
- **User ↔ Roles**: Many-to-many (via user_roles junction table)
- **Organization ↔ Organization**: Self-referencing (parent-child hierarchy)
- **Task → Organization**: Many-to-one (tasks scoped to organizations)
- **Task → User**: Many-to-one (task creator relationship)
- **AuditLog → User**: Many-to-one (action attribution)

##  API Documentation

### Authentication Endpoints

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "owner@company.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "owner@company.com",
    "firstName": "John",
    "lastName": "Owner",
    "organization": {
      "id": "uuid",
      "name": "TechCorp Inc."
    },
    "roles": [
      {
        "id": "uuid",
        "name": "owner",
        "description": "Full system access"
      }
    ]
  }
}
```

#### Get Profile
```bash
GET /api/auth/profile
Authorization: Bearer <token>
```

### Task Management Endpoints

#### List Tasks
```bash
GET /api/tasks
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Fix login authentication bug",
    "description": "Debug JWT token validation issue",
    "status": "in-progress",
    "priority": "high",
    "category": "work",
    "organizationId": "uuid",
    "createdById": "uuid",
    "dueDate": null,
    "createdAt": "2025-09-25T06:37:36.225Z",
    "updatedAt": "2025-09-25T06:37:36.225Z",
    "createdBy": {
      "id": "uuid",
      "email": "sarah.eng@company.com",
      "firstName": "Sarah",
      "lastName": "Engineer"
    }
  }
]
```

#### Create Task
```bash
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement user authentication",
  "description": "Add JWT-based login system",
  "status": "in-progress",
  "priority": "high",
  "category": "work",
  "dueDate": "2025-09-30"
}
```

#### Update Task
```bash
PUT /api/tasks/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "done",
  "description": "Add JWT-based login system with refresh tokens"
}
```

### Organization Management Endpoints

#### Get Organization Tree
```bash
GET /api/organizations/tree
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "uuid",
  "name": "TechCorp Inc.",
  "description": "Parent company for TechCorp organization",
  "level": "parent",
  "userCount": 4,
  "children": [
    {
      "id": "uuid",
      "name": "Engineering Department",
      "description": "Software development and engineering team",
      "level": "child",
      "userCount": 2,
      "children": []
    },
    {
      "id": "uuid",
      "name": "Marketing Department",
      "description": "Marketing and sales team",
      "level": "child",
      "userCount": 2,
      "children": []
    }
  ]
}
```

#### Create Organization
```bash
POST /api/organizations
Authorization: Bearer <token> (Owner/Admin only)
Content-Type: application/json

{
  "name": "New Department",
  "description": "Department description",
  "parentId": "parent-organization-uuid"
}
```

### Audit Logging Endpoints

#### Get Audit Logs
```bash
GET /api/audit-logs?limit=50&offset=0
Authorization: Bearer <token> (Owner/Admin only)
```

**Response:**
```json
{
  "logs": [
    {
      "id": "uuid",
      "action": "CREATE",
      "resource": "TASK",
      "resourceId": "uuid",
      "user": {
        "id": "uuid",
        "email": "sarah.eng@company.com",
        "firstName": "Sarah",
        "lastName": "Engineer"
      },
      "description": "Created task \"Fix login authentication bug\"",
      "createdAt": "2025-09-25T06:37:36.225Z"
    }
  ],
  "stats": {
    "totalLogs": 25,
    "actionStats": [
      {"action": "CREATE", "count": 10},
      {"action": "UPDATE", "count": 8},
      {"action": "LOGIN", "count": 7}
    ],
    "resourceStats": [
      {"resource": "TASK", "count": 18},
      {"resource": "AUTH", "count": 7}
    ]
  },
  "pagination": {
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

## Testing

### Test Credentials
```
Owner: owner@company.com / password123
Admin: admin@company.com / password123
Engineering Admin: sarah.eng@company.com / password123
Marketing Admin: lisa.marketing@company.com / password123
Viewer: viewer@company.com / password123
```

### Test Organizations
- **TechCorp Inc.** (Parent - Owner/Admin access)
- **Engineering Department** (Child - Engineering team)
- **Marketing Department** (Child - Marketing team)
- **HR Department** (Child - HR team)

### Test Tasks
- **Engineering**: "Fix login authentication bug" (High Priority, In-Progress)
- **Marketing**: "Create marketing campaign" (Medium Priority, Todo)

### Testing Commands

#### Health Check
```bash
curl http://localhost:3007/api
# Expected: {"message":"Hello API"}
```

#### Authentication Test
```bash
curl -X POST http://localhost:3007/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"owner@company.com","password":"password123"}'
```

#### Task Access Test
```bash
# Get token first
TOKEN=$(curl -s -X POST http://localhost:3007/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sarah.eng@company.com","password":"password123"}' | \
  grep -o '"access_token":"[^"]*"' | cut -d'"' -f4)

# List tasks for Engineering user
curl -H "Authorization: Bearer $TOKEN" http://localhost:3007/api/tasks
```

## Future Enhancements

### Security Improvements
- **JWT Refresh Tokens**: Implement token refresh mechanism
- **Multi-Factor Authentication**: Add 2FA support
- **Password Policies**: Enforce strong password requirements
- **Session Management**: Implement session timeouts and concurrent session limits
- **API Key Management**: Support for third-party integrations

### Scalability Enhancements
- **Redis Caching**: Implement Redis for session and data caching
- **Database Sharding**: Support for horizontal database scaling
- **CDN Integration**: Static asset optimization and global distribution
- **Load Balancing**: Multi-instance deployment support
- **Microservices Architecture**: Split into smaller, independent services

### Feature Additions
- **Real-time Updates**: WebSocket integration for live task updates
- **File Attachments**: Support for task file uploads and management
- **Email Notifications**: Automated notifications for task assignments and updates
- **Calendar Integration**: Sync with Google Calendar, Outlook
- **Advanced Reporting**: Task analytics, productivity metrics, and dashboards
- **Mobile App**: React Native mobile application
- **API Rate Limiting**: Per-user rate limits in addition to IP-based limits

### Performance Optimizations
- **Database Indexing**: Add strategic indexes for query optimization
- **Query Optimization**: Implement query result caching
- **Lazy Loading**: Optimize component and data loading
- **Image Optimization**: Implement responsive image handling
- **Bundle Optimization**: Code splitting and tree shaking

### Integration Capabilities
- **Slack Integration**: Task notifications and updates
- **GitHub Integration**: Issue tracking and synchronization
- **Jira Integration**: Project management synchronization
- **Microsoft Teams**: Team collaboration integration
- **Google Workspace**: Document and calendar integration

### Monitoring & Observability
- **Application Monitoring**: Implement comprehensive logging with Winston
- **Error Tracking**: Sentry integration for error monitoring
- **Performance Monitoring**: Application performance metrics
- **Database Monitoring**: Query performance and connection monitoring
- **Security Monitoring**: Intrusion detection and anomaly monitoring

### Compliance & Security
- **GDPR Compliance**: Data privacy and user consent management
- **Audit Trail Enhancement**: More detailed audit logging
- **Data Encryption**: Encrypt sensitive data at rest and in transit
- **Backup Automation**: Automated database and file backups
- **Disaster Recovery**: Multi-region backup and recovery procedures

## Contributing

### Development Setup
1. Follow the setup instructions above
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Make your changes and ensure tests pass
4. Submit a pull request with detailed description

### Code Standards
- **TypeScript**: Strict mode enabled
- **Linting**: ESLint configuration
- **Testing**: Unit and integration tests required
- **Documentation**: Update README and API docs for new features

### Commit Guidelines
- Use conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`
- Keep commits atomic and focused
- Include issue references when applicable

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

For questions, issues, or contributions:
- **GitHub Issues**: Report bugs and request features
- **Documentation**: Refer to the comprehensive API docs
- **Community**: Join discussions and share feedback

---

*Built with using NestJS, Angular, and PostgreSQL. Enterprise-ready task management with comprehensive security and scalability features.*
