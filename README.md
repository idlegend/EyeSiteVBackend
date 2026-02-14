# EyeSiteV Backend API

A comprehensive Node.js backend for the EyeSiteV mobile application - a distributed energy resource management system.

## Features

- **User Authentication & Authorization**: JWT-based authentication with role-based access control (ADMIN, MANAGER, FIELD_TECHNICIAN, VIEWER)
- **Site Management**: Full CRUD operations for energy resource sites with real-time monitoring
- **Asset Management**: Track and manage equipment/assets at each site with image uploads
- **Ticket System**: Support ticket management for tracking issues and maintenance requests
- **Maintenance Logging**: Comprehensive maintenance tracking with scheduling and history
- **Statistics & Analytics**: Site performance metrics and reporting
- **Activity Logging**: Complete audit trail of all user actions
- **Notifications**: Real-time notification system for important events
- **File Uploads**: Secure file upload with validation for asset images and ticket attachments

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate limiting
- **Logging**: Winston
- **File Upload**: Multer

## Project Structure

```
eyesitev-backend/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── config/
│   │   └── index.ts           # Application configuration
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── site.controller.ts
│   │   ├── ticket.controller.ts
│   │   ├── asset.controller.ts
│   │   └── maintenance.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── upload.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── site.routes.ts
│   │   ├── ticket.routes.ts
│   │   ├── asset.routes.ts
│   │   ├── maintenance.routes.ts
│   │   └── index.ts
│   ├── validations/
│   │   ├── auth.validation.ts
│   │   ├── site.validation.ts
│   │   └── ticket.validation.ts
│   ├── utils/
│   │   ├── apiResponse.ts
│   │   ├── errors.ts
│   │   ├── jwt.ts
│   │   ├── logger.ts
│   │   ├── password.ts
│   │   └── prisma.ts
│   ├── app.ts                 # Express app configuration
│   └── server.ts              # Server entry point
├── .env.example               # Environment variables template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd eyesitev-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   - Database URL
   - JWT secrets
   - SMTP credentials
   - Other configuration options

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run prisma:generate
   
   # Run migrations
   npm run prisma:migrate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

## Database Schema

The application uses the following main models:

- **User**: User accounts with role-based permissions
- **Site**: Energy resource sites with location and status
- **Asset**: Equipment/assets at sites
- **Ticket**: Support tickets for issue tracking
- **MaintenanceLog**: Maintenance activities and schedules
- **SiteStatistic**: Performance metrics and statistics
- **Alert**: System alerts and warnings
- **Notification**: User notifications
- **ActivityLog**: Audit trail of actions

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/auth/profile` - Get user profile
- `PUT /api/v1/auth/profile` - Update profile
- `POST /api/v1/auth/change-password` - Change password

### Sites
- `POST /api/v1/sites` - Create site (Admin/Manager)
- `GET /api/v1/sites` - Get all sites (with pagination and filters)
- `GET /api/v1/sites/:id` - Get site by ID
- `PUT /api/v1/sites/:id` - Update site (Admin/Manager)
- `DELETE /api/v1/sites/:id` - Delete site (Admin)
- `GET /api/v1/sites/:id/statistics` - Get site statistics
- `POST /api/v1/sites/:id/statistics` - Add site statistic

### Tickets
- `POST /api/v1/tickets` - Create ticket
- `GET /api/v1/tickets` - Get all tickets (with filters)
- `GET /api/v1/tickets/statistics` - Get ticket statistics
- `GET /api/v1/tickets/:id` - Get ticket by ID
- `PUT /api/v1/tickets/:id` - Update ticket
- `DELETE /api/v1/tickets/:id` - Delete ticket (Admin/Manager)
- `POST /api/v1/tickets/:id/comments` - Add comment to ticket

### Assets
- `POST /api/v1/assets` - Create asset
- `GET /api/v1/assets` - Get all assets (with filters)
- `GET /api/v1/assets/:id` - Get asset by ID
- `PUT /api/v1/assets/:id` - Update asset
- `DELETE /api/v1/assets/:id` - Delete asset (Admin/Manager)
- `POST /api/v1/assets/:id/images` - Upload asset image

### Maintenance
- `POST /api/v1/maintenance` - Create maintenance log
- `GET /api/v1/maintenance` - Get all maintenance logs
- `GET /api/v1/maintenance/upcoming` - Get upcoming maintenance
- `GET /api/v1/maintenance/:id` - Get maintenance log by ID
- `PUT /api/v1/maintenance/:id` - Update maintenance log
- `DELETE /api/v1/maintenance/:id` - Delete maintenance log

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Error Handling

The API uses standard HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

Error response format:
```json
{
  "success": false,
  "message": "Error message",
  "errors": {}
}
```

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- Rate limiting
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention (Prisma ORM)

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Environment Variables

See `.env.example` for all available configuration options.

## License

MIT

## Support

For support, email support@eyesitev.com or open an issue in the repository.