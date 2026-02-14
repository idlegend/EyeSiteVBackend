# EyeSiteV API Documentation

## Base URL
```
http://localhost:5000/api/v1
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Success message",
  "data": {}
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": {}
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Success message",
  "data": [],
  "meta": {
    "page": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 100
  }
}
```

---

## Authentication Endpoints

### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "FIELD_TECHNICIAN",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "FIELD_TECHNICIAN"
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "Password@123"
}
```

### Get Profile
```http
GET /auth/profile
```
*Requires authentication*

### Update Profile
```http
PUT /auth/profile
```
*Requires authentication*

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

### Change Password
```http
POST /auth/change-password
```
*Requires authentication*

**Request Body:**
```json
{
  "currentPassword": "OldPassword@123",
  "newPassword": "NewPassword@123"
}
```

---

## Site Endpoints

### Create Site
```http
POST /sites
```
*Requires authentication (ADMIN/MANAGER)*

**Request Body:**
```json
{
  "name": "Solar Farm Alpha",
  "code": "SITE-001",
  "description": "Primary solar facility",
  "location": "123 Solar Way, Energy City",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "status": "ONLINE",
  "capacity": 5000,
  "installationDate": "2020-01-15"
}
```

### Get All Sites
```http
GET /sites?page=1&pageSize=20&status=ONLINE&search=solar
```
*Requires authentication*

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `pageSize` (optional): Items per page (default: 20)
- `status` (optional): Filter by status (ONLINE, OFFLINE, MAINTENANCE, WARNING, CRITICAL)
- `search` (optional): Search by name, code, or location

### Get Site by ID
```http
GET /sites/:id
```
*Requires authentication*

### Update Site
```http
PUT /sites/:id
```
*Requires authentication (ADMIN/MANAGER)*

**Request Body:**
```json
{
  "name": "Solar Farm Alpha Updated",
  "status": "MAINTENANCE"
}
```

### Delete Site
```http
DELETE /sites/:id
```
*Requires authentication (ADMIN)*

### Get Site Statistics
```http
GET /sites/:id/statistics?startDate=2025-01-01&endDate=2025-02-14
```
*Requires authentication*

### Add Site Statistic
```http
POST /sites/:id/statistics
```
*Requires authentication*

**Request Body:**
```json
{
  "energyGenerated": 750.5,
  "energyConsumed": 50.2,
  "efficiency": 95.5,
  "uptime": 99.8,
  "powerOutput": 4850.0,
  "temperature": 25.5,
  "voltage": 230.0,
  "current": 21.0
}
```

---

## Ticket Endpoints

### Create Ticket
```http
POST /tickets
```
*Requires authentication*

**Request Body:**
```json
{
  "title": "Inverter showing warning",
  "description": "Solar Inverter 1 is showing a yellow warning light",
  "siteId": "site_uuid",
  "priority": "MEDIUM",
  "assignedTo": "user_uuid",
  "dueDate": "2025-03-01",
  "estimatedHours": 2
}
```

### Get All Tickets
```http
GET /tickets?page=1&status=OPEN&priority=HIGH&siteId=uuid
```
*Requires authentication*

**Query Parameters:**
- `page` (optional): Page number
- `pageSize` (optional): Items per page
- `status` (optional): Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED, ESCALATED)
- `priority` (optional): Filter by priority (LOW, MEDIUM, HIGH, CRITICAL)
- `siteId` (optional): Filter by site
- `search` (optional): Search in title and description

### Get Ticket by ID
```http
GET /tickets/:id
```
*Requires authentication*

### Update Ticket
```http
PUT /tickets/:id
```
*Requires authentication*

**Request Body:**
```json
{
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "actualHours": 1.5
}
```

### Delete Ticket
```http
DELETE /tickets/:id
```
*Requires authentication (ADMIN/MANAGER)*

### Add Comment to Ticket
```http
POST /tickets/:id/comments
```
*Requires authentication*

**Request Body:**
```json
{
  "content": "Inspection completed. Found loose connection in inverter panel."
}
```

### Get Ticket Statistics
```http
GET /tickets/statistics
```
*Requires authentication (ADMIN/MANAGER)*

---

## Asset Endpoints

### Create Asset
```http
POST /assets
```
*Requires authentication (ADMIN/MANAGER/FIELD_TECHNICIAN)*

**Request Body:**
```json
{
  "siteId": "site_uuid",
  "name": "Solar Inverter 1",
  "assetTag": "INV-001",
  "type": "Inverter",
  "manufacturer": "SolarTech Inc.",
  "model": "ST-5000",
  "serialNumber": "ST5000-001-2020",
  "status": "OPERATIONAL",
  "installationDate": "2020-01-15",
  "warrantyExpiry": "2025-01-15",
  "specifications": {
    "powerRating": "5kW",
    "efficiency": "98%"
  }
}
```

### Get All Assets
```http
GET /assets?siteId=uuid&status=OPERATIONAL&type=Inverter
```
*Requires authentication*

**Query Parameters:**
- `page` (optional): Page number
- `pageSize` (optional): Items per page
- `siteId` (optional): Filter by site
- `status` (optional): Filter by status
- `type` (optional): Filter by type

### Get Asset by ID
```http
GET /assets/:id
```
*Requires authentication*

### Update Asset
```http
PUT /assets/:id
```
*Requires authentication (ADMIN/MANAGER/FIELD_TECHNICIAN)*

**Request Body:**
```json
{
  "status": "MAINTENANCE",
  "nextMaintenance": "2025-06-01"
}
```

### Delete Asset
```http
DELETE /assets/:id
```
*Requires authentication (ADMIN/MANAGER)*

### Upload Asset Image
```http
POST /assets/:id/images
```
*Requires authentication*

**Request Body:** (multipart/form-data)
- `image`: Image file
- `caption`: Image caption (optional)

---

## Maintenance Endpoints

### Create Maintenance Log
```http
POST /maintenance
```
*Requires authentication (ADMIN/MANAGER/FIELD_TECHNICIAN)*

**Request Body:**
```json
{
  "siteId": "site_uuid",
  "assetId": "asset_uuid",
  "type": "ROUTINE",
  "title": "Quarterly inspection",
  "description": "Regular quarterly inspection and cleaning",
  "scheduledDate": "2025-03-01",
  "completedDate": "2025-03-01",
  "duration": 2,
  "cost": 150.00,
  "notes": "All systems normal",
  "nextScheduled": "2025-06-01"
}
```

### Get All Maintenance Logs
```http
GET /maintenance?siteId=uuid&assetId=uuid&type=ROUTINE
```
*Requires authentication*

**Query Parameters:**
- `page` (optional): Page number
- `pageSize` (optional): Items per page
- `siteId` (optional): Filter by site
- `assetId` (optional): Filter by asset
- `type` (optional): Filter by type (ROUTINE, PREVENTIVE, CORRECTIVE, EMERGENCY)

### Get Upcoming Maintenance
```http
GET /maintenance/upcoming?siteId=uuid
```
*Requires authentication*

### Get Maintenance Log by ID
```http
GET /maintenance/:id
```
*Requires authentication*

### Update Maintenance Log
```http
PUT /maintenance/:id
```
*Requires authentication (ADMIN/MANAGER/FIELD_TECHNICIAN)*

### Delete Maintenance Log
```http
DELETE /maintenance/:id
```
*Requires authentication (ADMIN/MANAGER)*

---

## User Roles & Permissions

### ADMIN
- Full access to all resources
- Can create, update, and delete all entities
- Can manage users

### MANAGER
- Can manage sites, assets, and tickets
- Can create and assign maintenance tasks
- Cannot delete sites or manage admin functions

### FIELD_TECHNICIAN
- Can view assigned sites and tickets
- Can create and update maintenance logs
- Can upload asset images
- Can add comments to tickets

### VIEWER
- Read-only access to sites and assets
- Can view statistics and reports

---

## Status Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Rate Limiting

API requests are limited to 100 requests per 15 minutes per IP address.

---

## File Upload Limits

- Maximum file size: 5MB
- Allowed formats: JPEG, PNG, GIF, PDF, DOC, DOCX

---

## Date Format

All dates should be in ISO 8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`

Example: `2025-02-14T12:00:00.000Z`