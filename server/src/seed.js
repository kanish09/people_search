const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Worker = require('./models/Worker');

const SAMPLE = [
  {
    email: 'ravi@skillfind.local',
    name: 'Ravi Kumar',
    phone: '9876501001',
    skill: 'Carpenter',
    location: 'Chennai',
    experienceYears: 12,
    dailyRate: 1200,
    available: true,
    bio: 'Furniture, door frames, and site shuttering. Brings his own hand tools and can lead a small crew.',
  },
  {
    email: 'meena@skillfind.local',
    name: 'Meena Devi',
    phone: '9876501002',
    skill: 'Labour',
    location: 'Chennai',
    experienceYears: 6,
    dailyRate: 700,
    available: true,
    bio: 'Site helper for loading, mixing, and clearing. Available for daily wage work across the city.',
  },
  {
    email: 'arun@skillfind.local',
    name: 'Arun Prakash',
    phone: '9876501003',
    skill: 'Electrician',
    location: 'Coimbatore',
    experienceYears: 9,
    dailyRate: 1100,
    available: true,
    bio: 'House wiring, fan and light fitting, and small commercial shops. Licensed for residential work.',
  },
  {
    email: 'fatima@skillfind.local',
    name: 'Fatima Begum',
    phone: '9876501004',
    skill: 'Painter',
    location: 'Hyderabad',
    experienceYears: 8,
    dailyRate: 900,
    available: true,
    bio: 'Interior and exterior painting, putty, and texture finish. Works with a two-person team.',
  },
  {
    email: 'joseph@skillfind.local',
    name: 'Joseph Mathew',
    phone: '9876501005',
    skill: 'Plumber',
    location: 'Kochi',
    experienceYears: 15,
    dailyRate: 1300,
    available: false,
    bio: 'Bathroom fitting, leak repair, and new pipeline work. Booked this week, open from next Monday.',
  },
  {
    email: 'suresh@skillfind.local',
    name: 'Suresh Yadav',
    phone: '9876501006',
    skill: 'Mason',
    location: 'Bengaluru',
    experienceYears: 18,
    dailyRate: 1400,
    available: true,
    bio: 'Brickwork, plastering, and tile laying for houses and small apartments.',
  },
  {
    email: 'lakshmi@skillfind.local',
    name: 'Lakshmi Nair',
    phone: '9876501007',
    skill: 'Cleaner',
    location: 'Bengaluru',
    experienceYears: 4,
    dailyRate: 600,
    available: true,
    bio: 'Home and office deep cleaning, post-construction dust cleanup, and kitchen degreasing.',
  },
  {
    email: 'imran@skillfind.local',
    name: 'Imran Sheikh',
    phone: '9876501008',
    skill: 'Welder',
    location: 'Pune',
    experienceYears: 11,
    dailyRate: 1500,
    available: true,
    bio: 'Gate, grill, and mild-steel fabrication. Can work on site with a portable welding set.',
  },
  {
    email: 'divya@skillfind.local',
    name: 'Divya Sharma',
    phone: '9876501009',
    skill: 'Tailor',
    location: 'Jaipur',
    experienceYears: 10,
    dailyRate: 800,
    available: true,
    bio: 'Blouse stitching, alterations, and uniform batches for small shops.',
  },
  {
    email: 'karthik@skillfind.local',
    name: 'Karthik Rao',
    phone: '9876501010',
    skill: 'Driver',
    location: 'Hyderabad',
    experienceYears: 7,
    dailyRate: 1000,
    available: true,
    bio: 'Light commercial and personal car driver. Holds a valid license and knows city routes.',
  },
  {
    email: 'anita@skillfind.local',
    name: 'Anita Das',
    phone: '9876501011',
    skill: 'Gardener',
    location: 'Kochi',
    experienceYears: 5,
    dailyRate: 650,
    available: true,
    bio: 'Lawn care, potting, and seasonal planting for homes and apartment terraces.',
  },
  {
    email: 'mohan@skillfind.local',
    name: 'Mohan Lal',
    phone: '9876501012',
    skill: 'Mechanic',
    location: 'Pune',
    experienceYears: 14,
    dailyRate: 1200,
    available: true,
    bio: 'Two-wheeler and small car servicing, brake work, and on-call breakdown help.',
  },
];

async function seedIfEmpty() {
  const count = await Worker.countDocuments();
  if (count > 0) return;

  const password = await bcrypt.hash('demo1234', 10);
  const users = await User.insertMany(
    SAMPLE.map((person) => ({
      name: person.name,
      email: person.email,
      phone: person.phone,
      password,
    }))
  );

  await Worker.insertMany(
    SAMPLE.map((person, index) => ({
      owner: users[index]._id,
      name: person.name,
      skill: person.skill,
      location: person.location,
      phone: person.phone,
      experienceYears: person.experienceYears,
      dailyRate: person.dailyRate,
      bio: person.bio,
      available: person.available,
    }))
  );

  console.log('Seeded sample skilled people. Demo password for sample accounts: demo1234');
}

module.exports = { seedIfEmpty };
