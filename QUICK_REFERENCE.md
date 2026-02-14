# EyeSiteV Backend - Quick Reference

## 🚀 Quick Start Commands

```bash
# Install dependencies
npm install

# Setup database
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# Start development
npm run dev
```

## 📁 Project Structure Overview

```
src/
├── config/           # App configuration
├── controllers/      # Business logic
├── middleware/       # Express middleware
├── routes/          # API routes
├── validations/     # Input validation
└── utils/           # Helper functions
```

## 🔑 Default Login Credentials

After seeding the database:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eyesitev.com | Admin@123 |
| Manager | manager@eyesitev.com | Manager@123 |
| Technician | tech@eyesitev.com | Tech@123 |

## 🌐 API Endpoints Quick Reference

### Authentication
- `POST /api/v1/auth/register` - Register
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/profile` - Get profile
- `PUT /api/v1/auth/profile` - Update profile
- `POST /api/v1/auth/change-password` - Change password

### Sites
- `POST /api/v1/sites` - Create site
- `GET /api/v1/sites` - List sites
- `GET /api/v1/sites/:id` - Get site
- `PUT /api/v1/sites/:id` - Update site
- `DELETE /api/v1/sites/:id` - Delete site
- `GET /api/v1/sites/:id/statistics` - Get statistics
- `POST /api/v1/sites/:id/statistics` - Add statistic

### Tickets
- `POST /api/v1/tickets` - Create ticket
- `GET /api/v1/tickets` - List tickets
- `GET /api/v1/tickets/:id` - Get ticket
- `PUT /api/v1/tickets/:id` - Update ticket
- `DELETE /api/v1/tickets/:id` - Delete ticket
- `POST /api/v1/tickets/:id/comments` - Add comment
- `GET /api/v1/tickets/statistics` - Get statistics

### Assets
- `POST /api/v1/assets` - Create asset
- `GET /api/v1/assets` - List assets
- `GET /api/v1/assets/:id` - Get asset
- `PUT /api/v1/assets/:id` - Update asset
- `DELETE /api/v1/assets/:id` - Delete asset
- `POST /api/v1/assets/:id/images` - Upload image

### Maintenance
- `POST /api/v1/maintenance` - Create log
- `GET /api/v1/maintenance` - List logs
- `GET /api/v1/maintenance/upcoming` - Upcoming maintenance
- `GET /api/v1/maintenance/:id` - Get log
- `PUT /api/v1/maintenance/:id` - Update log
- `DELETE /api/v1/maintenance/:id` - Delete log

## 🔐 Authentication Header

Include in all protected requests:
```
Authorization: Bearer <your_jwt_token>
```

## 📊 Database Models

- **User** - User accounts with roles
- **Site** - Energy resource sites
- **Asset** - Equipment/assets
- **Ticket** - Support tickets
- **MaintenanceLog** - Maintenance records
- **SiteStatistic** - Performance metrics
- **Alert** - System alerts
- **Notification** - User notifications
- **ActivityLog** - Audit trail

## 🎭 User Roles

- **ADMIN** - Full system access
- **MANAGER** - Site and team management
- **FIELD_TECHNICIAN** - Field operations
- **VIEWER** - Read-only access

## 🛠️ Development Commands

```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm start                # Start production server
npm run prisma:studio    # Open database GUI
npm run prisma:migrate   # Run migrations
npm run lint             # Lint code
npm run format           # Format code
```

## 📝 Environment Variables

Essential variables in `.env`:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:pass@localhost:5432/eyesitev_db
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
CORS_ORIGIN=http://localhost:3000
```

## 🐛 Common Issues & Solutions

### Database Connection Failed
```bash
# Check PostgreSQL is running
sudo service postgresql status

# Restart if needed
sudo service postgresql restart
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Prisma Issues
```bash
# Regenerate client
npm run prisma:generate

# Reset database (WARNING: deletes data)
npx prisma migrate reset
```

## 📦 Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT
- **Validation**: express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## 🔍 Useful Prisma Commands

```bash
# Create migration
npx prisma migrate dev --name migration_name

# View database
npx prisma studio

# Format schema
npx prisma format

# Validate schema
npx prisma validate
```

## 📧 Email Configuration

For Gmail SMTP:
1. Enable 2-Step Verification
2. Generate App Password
3. Use in `.env`:
```env
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 🎯 Testing Endpoints

### Using curl
```bash
# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@eyesitev.com","password":"Admin@123"}'

# Authenticated request
curl -X GET http://localhost:5000/api/v1/sites \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Using Postman
1. Import API documentation
2. Set up environment variables
3. Save token from login response
4. Use {{token}} in Authorization header

## 📚 Documentation Files

- `README.md` - Main documentation
- `SETUP.md` - Setup instructions
- `API_DOCUMENTATION.md` - Detailed API docs
- `QUICK_REFERENCE.md` - This file

## 🔗 Project Links

- Health Check: `http://localhost:5000/health`
- API Base: `http://localhost:5000/api/v1`
- Prisma Studio: `http://localhost:5555`

## ⚡ Production Checklist

- [ ] Update environment to production
- [ ] Change default passwords
- [ ] Configure CORS for frontend
- [ ] Set up SSL/HTTPS
- [ ] Configure backup strategy
- [ ] Set up monitoring and logging
- [ ] Review rate limits
- [ ] Update JWT secrets
- [ ] Test all endpoints
- [ ] Document deployment process

## 🎨 Code Style

- Use TypeScript strict mode
- Follow ESLint rules
- Format with Prettier
- Use meaningful variable names
- Add comments for complex logic
- Handle errors properly
- Log important events

## 🚨 Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": {}
}
```

## ✅ Success Response Format

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

## 🔄 Pagination Format

```json
{
  "success": true,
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

**Need more help?** Check the detailed documentation files or open an issue.