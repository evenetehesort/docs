# Madagascar Community Savings Platform

Digital platform for community savings groups in Madagascar, developed for People Power Inclusion (PPI) to support their MIOVA and VIAVY-cc projects in the SAVA, Analanjirofo and Atsinanana regions.

## Project Overview

This project implements a comprehensive digital solution for community savings groups that includes:

- **Backend API**: Node.js/Express server with MongoDB database
- **Web Dashboard**: React-based admin interface for managing groups and transactions
- **Mobile Application**: Offline-capable React Native app for field operations
- **Payment Integration**: Support for mobile money, NFC cards, and QR codes

## Project Structure

```
/workspace/
├── backend/                 # Node.js/Express API server
│   ├── controllers/         # Request handlers
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API route definitions
│   ├── middleware/         # Authentication and other middleware
│   ├── services/           # Business logic
│   ├── utils/              # Utility functions
│   └── config/             # Configuration files
├── frontend/               # React web application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS styles
│   └── public/             # Static assets
├── mobile/                 # React Native mobile app
├── docs/                   # Project documentation
├── uploads/                # File uploads directory
└── ...
```

## Features

### Backend API
- User authentication and authorization
- Group management (create, update, delete)
- Member registration and management
- Transaction processing and tracking
- Reporting and analytics
- Payment integration support

### Web Dashboard
- Real-time dashboard with key metrics
- Group and member management
- Transaction history and reporting
- User profile management
- Responsive design for various devices

### Mobile Application
- Offline capability for remote areas
- Transaction recording
- Group management
- Sync with backend when online
- Support for multiple payment methods

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/madagascar-savings
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000
CORS_ORIGIN=http://localhost:3000
SESSION_SECRET=your-session-secret-key-here
BCRYPT_ROUNDS=12
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
MOBILE_MONEY_API_KEY=your-mobile-money-api-key
MOBILE_MONEY_API_SECRET=your-mobile-money-api-secret
NFC_CARD_PREFIX=NFC_
QR_CODE_PREFIX=QR_
```

4. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

### Mobile App Setup

1. Navigate to the mobile directory:
```bash
cd mobile
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Authenticate user
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/profile` - Update user profile

### Groups
- `GET /api/groups` - Get all groups
- `POST /api/groups` - Create a new group
- `GET /api/groups/:id` - Get a specific group
- `PUT /api/groups/:id` - Update a group
- `DELETE /api/groups/:id` - Delete a group
- `GET /api/groups/:id/stats` - Get group statistics

### Members
- `GET /api/members` - Get all members
- `POST /api/members` - Create a new member
- `GET /api/members/:id` - Get a specific member
- `PUT /api/members/:id` - Update a member
- `DELETE /api/members/:id` - Delete a member

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create a new transaction
- `GET /api/transactions/:id` - Get a specific transaction
- `PUT /api/transactions/:id` - Update a transaction
- `DELETE /api/transactions/:id` - Delete a transaction

## Security Features

- JWT-based authentication
- Role-based authorization
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet.js security headers

## Offline Capability

The mobile application supports offline operations:
- Local data storage using SQLite
- Synchronization with backend when connectivity is restored
- Support for offline transactions
- Data validation before sync

## Payment Integration

The platform supports multiple payment methods:
- Mobile money transfers
- NFC card payments
- QR code transactions
- Cash transactions
- Bank transfers

## Documentation

- [Technical Specification](./technical-specification.md)
- [Project Timeline](./project-timeline.md)
- [Main Project Overview](./madagascar-savings-project.md)

## Development

This project follows a modular architecture to support the specific requirements of community savings groups in rural Madagascar, with emphasis on offline capability, multiple payment methods, and ease of use for field officers and treasurers with varying levels of technical expertise.
