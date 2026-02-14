import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eyesitev.com' },
    update: {},
    create: {
      email: 'admin@eyesitev.com',
      password: adminPassword,
      firstName: 'System',
      lastName: 'Administrator',
      role: 'ADMIN',
      phone: '+1234567890',
    },
  });
  console.log('Admin user created:', admin.email);

  // Create manager user
  const managerPassword = await bcrypt.hash('Manager@123', 10);
  const manager = await prisma.user.upsert({
    where: { email: 'manager@eyesitev.com' },
    update: {},
    create: {
      email: 'manager@eyesitev.com',
      password: managerPassword,
      firstName: 'Site',
      lastName: 'Manager',
      role: 'MANAGER',
      phone: '+1234567891',
    },
  });
  console.log('Manager user created:', manager.email);

  // Create field technician user
  const techPassword = await bcrypt.hash('Tech@123', 10);
  const technician = await prisma.user.upsert({
    where: { email: 'tech@eyesitev.com' },
    update: {},
    create: {
      email: 'tech@eyesitev.com',
      password: techPassword,
      firstName: 'Field',
      lastName: 'Technician',
      role: 'FIELD_TECHNICIAN',
      phone: '+1234567892',
    },
  });
  console.log('Technician user created:', technician.email);

  // Create sample sites
  const site1 = await prisma.site.upsert({
    where: { code: 'SITE-001' },
    update: {},
    create: {
      name: 'Solar Farm Alpha',
      code: 'SITE-001',
      description: 'Primary solar energy generation facility',
      location: '123 Solar Way, Energy City, EC 12345',
      latitude: 37.7749,
      longitude: -122.4194,
      status: 'ONLINE',
      capacity: 5000,
      installationDate: new Date('2020-01-15'),
    },
  });
  console.log('Site created:', site1.name);

  const site2 = await prisma.site.upsert({
    where: { code: 'SITE-002' },
    update: {},
    create: {
      name: 'Wind Farm Beta',
      code: 'SITE-002',
      description: 'Wind energy generation facility',
      location: '456 Wind Blvd, Breeze Town, BT 67890',
      latitude: 34.0522,
      longitude: -118.2437,
      status: 'ONLINE',
      capacity: 3000,
      installationDate: new Date('2021-06-20'),
    },
  });
  console.log('Site created:', site2.name);

  // Create sample assets
  const asset1 = await prisma.asset.upsert({
    where: { assetTag: 'INV-001' },
    update: {},
    create: {
      siteId: site1.id,
      name: 'Solar Inverter 1',
      assetTag: 'INV-001',
      type: 'Inverter',
      manufacturer: 'SolarTech Inc.',
      model: 'ST-5000',
      serialNumber: 'ST5000-001-2020',
      status: 'OPERATIONAL',
      installationDate: new Date('2020-01-15'),
      warrantyExpiry: new Date('2025-01-15'),
      specifications: {
        powerRating: '5kW',
        efficiency: '98%',
        inputVoltage: '400-800V DC',
        outputVoltage: '230V AC',
      },
    },
  });
  console.log('Asset created:', asset1.name);

  // Create sample ticket
  const ticket1 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TKT-000001',
      title: 'Inverter showing warning light',
      description: 'Solar Inverter 1 is showing a yellow warning light. Performance seems normal but should be inspected.',
      siteId: site1.id,
      status: 'OPEN',
      priority: 'MEDIUM',
      createdBy: manager.id,
      assignedTo: technician.id,
    },
  });
  console.log('Ticket created:', ticket1.ticketNumber);

  // Create sample maintenance log
  const maintenance1 = await prisma.maintenanceLog.create({
    data: {
      siteId: site1.id,
      assetId: asset1.id,
      type: 'ROUTINE',
      title: 'Quarterly inverter inspection',
      description: 'Regular quarterly inspection and cleaning of solar inverter',
      performedBy: technician.id,
      scheduledDate: new Date('2025-03-01'),
      completedDate: new Date('2025-03-01'),
      duration: 2,
      notes: 'All systems functioning normally. Cleaned filters and checked connections.',
      nextScheduled: new Date('2025-06-01'),
    },
  });
  console.log('Maintenance log created:', maintenance1.title);

  // Create sample site statistics
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    await prisma.siteStatistic.create({
      data: {
        siteId: site1.id,
        timestamp: date,
        energyGenerated: Math.random() * 1000 + 500,
        energyConsumed: Math.random() * 100 + 50,
        efficiency: Math.random() * 10 + 90,
        uptime: Math.random() * 5 + 95,
        powerOutput: Math.random() * 500 + 4500,
      },
    });
  }
  console.log('Site statistics created');

  console.log('Database seeded successfully!');
  console.log('\nDefault credentials:');
  console.log('Admin: admin@eyesitev.com / Admin@123');
  console.log('Manager: manager@eyesitev.com / Manager@123');
  console.log('Technician: tech@eyesitev.com / Tech@123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });