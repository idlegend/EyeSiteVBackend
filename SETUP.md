# EyeSiteV Backend - Setup Instructions

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn package manager

## Step-by-Step Setup

### 1. Install Node.js Dependencies

```bash
npm install
```

### 2. Set Up PostgreSQL Database

Create a new PostgreSQL database:

```sql
CREATE DATABASE eyesitev_db;
```

Or using psql command line:
```bash
psql -U postgres
CREATE DATABASE eyesitev_db;
\q
```

### 3. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` and update the following required variables:

```env
# Database Connection
DATABASE_URL="postgresql://username:password@localhost:5432/eyesitev_db?schema=public"

# JWT Secrets (Generate secure random strings)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production

# Email Configuration (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Note:** For Gmail, you need to generate an App Password:
1. Go to Google Account settings
2. Security > 2-Step Verification
3. App passwords > Generate new app password
4. Use the generated password in SMTP_PASS

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

### 5. Run Database Migrations

```bash
npm run prisma:migrate
```

When prompted for a migration name, you can use: `init`

### 6. Seed the Database (Optional)

This will create default users and sample data:

```bash
npm run prisma:seed
```

**Default Users Created:**
- Admin: `admin@eyesitev.com` / `Admin@123`
- Manager: `manager@eyesitev.com` / `Manager@123`
- Technician: `tech@eyesitev.com` / `Tech@123`

### 7. Start the Development Server

```bash
npm run dev
```

The server should start on `http://localhost:5000`

### 8. Verify Installation

Check the health endpoint:
```bash
curl http://localhost:5000/health
```

You should see:
```json
{
  "status": "ok",
  "timestamp": "2025-02-14T12:00:00.000Z",
  "uptime": 10.5,
  "environment": "development"
}
```

## Testing the API

### 1. Register a New User

```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@123",
    "firstName": "Test",
    "lastName": "User",
    "role": "FIELD_TECHNICIAN"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@eyesitev.com",
    "password": "Admin@123"
  }'
```

Save the token from the response.

### 3. Get Profile (Authenticated Request)

```bash
curl -X GET http://localhost:5000/api/v1/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Production Deployment

### 1. Build the Application

```bash
npm run build
```

### 2. Set Environment to Production

Update `.env`:
```env
NODE_ENV=production
```

### 3. Start Production Server

```bash
npm start
```

## Using Prisma Studio (Database GUI)

To explore and manage your database visually:

```bash
npm run prisma:studio
```

This will open Prisma Studio in your browser at `http://localhost:5555`

## Database Management Commands

### Create a new migration
```bash
npx prisma migrate dev --name your_migration_name
```

### Reset database (WARNING: Deletes all data)
```bash
npx prisma migrate reset
```

### Deploy migrations to production
```bash
npx prisma migrate deploy
```

### Generate Prisma Client after schema changes
```bash
npm run prisma:generate
```

## Troubleshooting

### Database Connection Issues

If you get connection errors:
1. Verify PostgreSQL is running: `sudo service postgresql status`
2. Check database credentials in `.env`
3. Ensure the database exists: `psql -U postgres -l`

### Port Already in Use

If port 5000 is in use, change it in `.env`:
```env
PORT=3000
```

### Prisma Migration Issues

If migrations fail:
```bash
npx prisma migrate reset  # WARNING: Deletes all data
npm run prisma:migrate
npm run prisma:seed
```

### Module Not Found Errors

Reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Development Tools

### Format Code
```bash
npm run format
```

### Lint Code
```bash
npm run lint
```

### View Logs
```bash
# Error logs
tail -f logs/error.log

# Combined logs
tail -f logs/combined.log
```

## Docker Setup (Optional)

If you prefer using Docker:

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: eyesitev_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run:
```bash
docker-compose up -d
```

## Next Steps

1. Review the API documentation: `API_DOCUMENTATION.md`
2. Explore the Prisma schema: `prisma/schema.prisma`
3. Test endpoints using Postman or curl
4. Customize the application for your needs

## Support

For issues and questions:
- Check the README.md for detailed information
- Review the API_DOCUMENTATION.md
- Open an issue in the repository

## Security Checklist for Production

- [ ] Change all default passwords
- [ ] Generate strong JWT secrets
- [ ] Configure CORS for your frontend domain
- [ ] Set up SSL/TLS (HTTPS)
- [ ] Configure rate limiting appropriately
- [ ] Set up proper backup strategy for database
- [ ] Enable logging and monitoring
- [ ] Review and restrict database permissions
- [ ] Set up firewall rules
- [ ] Keep dependencies updated