const crypto = require('crypto');

// Pre-seeded demo data for instant out-of-the-box operation
const seedUsers = [
  {
    _id: 'usr_vol_1',
    name: 'Alex Rivera',
    email: 'volunteer@volunteer360.org',
    password: '$2a$10$YourHashedPasswordOrMockPasswordString123',
    role: 'volunteer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    bio: 'Passionate about environmental conservation, education, and community building.',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    skills: ['Tree Planting', 'Teaching', 'Event Organizing', 'First Aid'],
    totalHours: 24,
    badges: [
      { name: 'Community Hero', earnedAt: new Date('2026-01-15'), icon: '🌟' },
      { name: 'Eco Warrior', earnedAt: new Date('2026-02-10'), icon: '🌱' },
      { name: '50 Hours Milestone', earnedAt: new Date('2026-03-01'), icon: '🎖️' }
    ],
    organizationName: '',
    website: '',
    verified: true
  },
  {
    _id: 'usr_org_1',
    name: 'Green Earth Foundation',
    email: 'org@greenearth.org',
    password: '$2a$10$YourHashedPasswordOrMockPasswordString123',
    role: 'organization',
    avatar: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&auto=format&fit=crop&q=80',
    bio: 'Dedicated to urban reforestation, clean oceans, and sustainable community gardens.',
    phone: '+1 (555) 987-6543',
    location: 'San Francisco, CA',
    skills: [],
    totalHours: 0,
    badges: [],
    organizationName: 'Green Earth Foundation',
    website: 'https://greenearth.example.org',
    verified: true
  },
  {
    _id: 'usr_admin_1',
    name: 'Admin Moderator',
    email: 'admin@volunteer360.org',
    password: '$2a$10$YourHashedPasswordOrMockPasswordString123',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    bio: 'Platform Operations & Quality Assurance',
    phone: '+1 (555) 000-1122',
    location: 'Global',
    skills: [],
    totalHours: 0,
    badges: [],
    organizationName: 'Volunteer360 Admin',
    website: 'https://volunteer360.org',
    verified: true
  }
];

const seedEvents = [
  {
    _id: 'evt_1',
    title: 'Urban Reforestation & Park Cleanup',
    description: 'Join us to plant 200 native trees and restore park trails. Equipment, gloves, and refreshments provided.',
    category: 'Environment',
    location: 'Golden Gate Park, San Francisco, CA',
    isRemote: false,
    date: new Date(Date.now() + 86400000 * 3), // 3 days in future
    startTime: '09:00 AM',
    endTime: '01:00 PM',
    hours: 4,
    capacity: 30,
    registeredCount: 12,
    organization: 'usr_org_1',
    organizationName: 'Green Earth Foundation',
    requiredSkills: ['Tree Planting', 'Physical Fitness', 'Teamwork'],
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80',
    status: 'upcoming',
    checkInCode: 'ECO-2026-TREE'
  },
  {
    _id: 'evt_2',
    title: 'Youth Coding & Digital Literacy Workshop',
    description: 'Mentor middle school students learning basic Python and HTML/CSS skills in an interactive weekend coding clinic.',
    category: 'Education',
    location: 'Online / Zoom',
    isRemote: true,
    date: new Date(Date.now() + 86400000 * 5),
    startTime: '10:00 AM',
    endTime: '02:00 PM',
    hours: 4,
    capacity: 15,
    registeredCount: 8,
    organization: 'usr_org_1',
    organizationName: 'Green Earth Foundation',
    requiredSkills: ['Teaching', 'Python', 'HTML/CSS', 'Patience'],
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
    status: 'upcoming',
    checkInCode: 'CODE-YOUTH-404'
  },
  {
    _id: 'evt_3',
    title: 'Community Food Bank Packing & Distribution',
    description: 'Help sort non-perishable goods, pack emergency nutrition boxes, and load distribution vans for local families in need.',
    category: 'Community',
    location: 'Central Food Bank Warehouse, Oakland, CA',
    isRemote: false,
    date: new Date(Date.now() + 86400000 * 7),
    startTime: '08:30 AM',
    endTime: '12:30 PM',
    hours: 4,
    capacity: 25,
    registeredCount: 18,
    organization: 'usr_org_1',
    organizationName: 'Green Earth Foundation',
    requiredSkills: ['Sorting', 'Heavy Lifting', 'Organization'],
    image: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800&auto=format&fit=crop&q=80',
    status: 'upcoming',
    checkInCode: 'FOOD-CARE-777'
  },
  {
    _id: 'evt_4',
    title: 'Animal Shelter Companionship & Care',
    description: 'Spend time walking shelter dogs, grooming cats, and helping potential adopters meet rescue animals.',
    category: 'Animal Welfare',
    location: 'Bay Area SPCA Shelter, San Jose, CA',
    isRemote: false,
    date: new Date(Date.now() - 86400000 * 2), // Past event
    startTime: '01:00 PM',
    endTime: '05:00 PM',
    hours: 4,
    capacity: 10,
    registeredCount: 10,
    organization: 'usr_org_1',
    organizationName: 'Green Earth Foundation',
    requiredSkills: ['Animal Care', 'Patience'],
    image: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=800&auto=format&fit=crop&q=80',
    status: 'completed',
    checkInCode: 'PAWS-LOVE-101'
  }
];

const seedApplications = [
  {
    _id: 'app_1',
    event: 'evt_1',
    volunteer: 'usr_vol_1',
    status: 'approved',
    motivation: 'I love nature and want to make San Francisco parks greener and healthier!',
    appliedAt: new Date(Date.now() - 86400000 * 1)
  },
  {
    _id: 'app_2',
    event: 'evt_4',
    volunteer: 'usr_vol_1',
    status: 'completed',
    motivation: 'Extremely passionate about animal rescue and adoption outreach.',
    appliedAt: new Date(Date.now() - 86400000 * 10)
  }
];

const seedAttendances = [
  {
    _id: 'att_1',
    event: 'evt_4',
    volunteer: 'usr_vol_1',
    checkedInAt: new Date(Date.now() - 86400000 * 2),
    verifiedBy: 'usr_org_1',
    method: 'QR_SCAN',
    status: 'present'
  }
];

const seedCertificates = [
  {
    _id: 'cert_1',
    certificateId: 'V360-CERT-2026-8891',
    event: 'evt_4',
    volunteer: 'usr_vol_1',
    organization: 'usr_org_1',
    volunteerName: 'Alex Rivera',
    eventTitle: 'Animal Shelter Companionship & Care',
    organizationName: 'Green Earth Foundation',
    hoursEarned: 4,
    issueDate: new Date(Date.now() - 86400000 * 1)
  }
];

class MemoryStore {
  constructor() {
    this.users = [...seedUsers];
    this.events = [...seedEvents];
    this.applications = [...seedApplications];
    this.attendances = [...seedAttendances];
    this.certificates = [...seedCertificates];
  }

  generateId(prefix = 'id') {
    return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
  }
}

const memoryStore = new MemoryStore();

module.exports = { memoryStore };
