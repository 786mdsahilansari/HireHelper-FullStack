/**
 * HireHelper — Sample Data Seed Script
 *
 * Usage:
 *   node backend/seedSampleTasks.js          → insert sample users + 28 tasks (idempotent)
 *   node backend/seedSampleTasks.js --clean  → remove ONLY seeded records, leave real data intact
 *
 * Run from the project root or from inside backend/:
 *   cd backend && node seedSampleTasks.js
 */

require('dotenv').config({ path: __dirname + '/.env' });
const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');

// ─── Seed marker ─────────────────────────────────────────────────────────────
// All seeded users share this domain so --clean can target them safely.
const SEED_EMAIL_DOMAIN = '@seed.hirehelper.dev';

// ─── Sample users ─────────────────────────────────────────────────────────────
const SEED_USERS = [
  {
    name: 'Priya Sharma',
    email: `priya.sharma${SEED_EMAIL_DOMAIN}`,
    password: 'Seed@1234',
    phone: '9876543210',
    bio: 'Freelance designer based in Noida. Love getting things done!',
    location: 'Noida, Uttar Pradesh',
    isVerified: true,
    isEmailVerified: true,
    role: 'user'
  },
  {
    name: 'Arjun Mehta',
    email: `arjun.mehta${SEED_EMAIL_DOMAIN}`,
    password: 'Seed@1234',
    phone: '9812345678',
    bio: 'Software engineer in Gurugram. Always looking for reliable help.',
    location: 'Gurugram, Haryana',
    isVerified: true,
    isEmailVerified: true,
    role: 'user'
  },
  {
    name: 'Sneha Kapoor',
    email: `sneha.kapoor${SEED_EMAIL_DOMAIN}`,
    password: 'Seed@1234',
    phone: '9988776655',
    bio: 'Working professional in Delhi. Need help with home tasks regularly.',
    location: 'New Delhi',
    isVerified: true,
    isEmailVerified: true,
    role: 'user'
  }
];

// ─── Task templates ───────────────────────────────────────────────────────────
// userIndex: 0 | 1 | 2  → maps to SEED_USERS above
// helperIndex: null | 0 | 1 | 2  → assigned helper for accepted/completed tasks
const TASK_TEMPLATES = [
  // ── cleaning (6) ──────────────────────────────────────────────────────────
  {
    title: 'Deep clean 2BHK apartment before move-in',
    description: 'Need a thorough deep clean of a 2BHK flat in Sector 62 before I move in next week. Includes kitchen, bathrooms, all rooms, and balcony. Cleaning supplies will be provided.',
    category: 'cleaning',
    location: 'Sector 62, Noida',
    budget: 1200,
    status: 'active',
    userIndex: 0,
    helperIndex: null,
    daysFromNow: 5
  },
  {
    title: 'Weekly home cleaning — 3BHK in Dwarka',
    description: 'Looking for a reliable person to clean my 3BHK every Saturday morning. Sweeping, mopping, dusting, and bathroom cleaning. Long-term arrangement preferred.',
    category: 'cleaning',
    location: 'Dwarka Sector 10, New Delhi',
    budget: 800,
    status: 'accepted',
    userIndex: 1,
    helperIndex: 2,
    daysFromNow: 2
  },
  {
    title: 'Office deep clean after renovation',
    description: 'Small office space (approx 600 sq ft) in Connaught Place needs post-renovation cleaning. Dust, debris, and paint marks on floors and windows. Need 2–3 people for half a day.',
    category: 'cleaning',
    location: 'Connaught Place, New Delhi',
    budget: 2500,
    status: 'completed',
    userIndex: 2,
    helperIndex: 0,
    daysFromNow: -10
  },
  {
    title: 'Sofa and carpet dry cleaning at home',
    description: 'Need professional dry cleaning for a 3-seater sofa and a 6x4 ft carpet. Please bring your own equipment. Located in Indirapuram.',
    category: 'cleaning',
    location: 'Indirapuram, Ghaziabad',
    budget: 900,
    status: 'active',
    userIndex: 2,
    helperIndex: null,
    daysFromNow: 7
  },
  {
    title: 'Kitchen exhaust and chimney cleaning',
    description: 'Kitchen chimney and exhaust fan need a thorough cleaning. Grease buildup over 6 months. Should take about 2 hours. All tools to be brought by the helper.',
    category: 'cleaning',
    location: 'Vasundhara, Ghaziabad',
    budget: 600,
    status: 'completed',
    userIndex: 0,
    helperIndex: 1,
    daysFromNow: -5
  },
  {
    title: 'Post-party cleanup for house event',
    description: 'Hosted a birthday party last night. Need help cleaning up — dishes, floor, trash disposal, and rearranging furniture. Should take 3–4 hours.',
    category: 'cleaning',
    location: 'Greater Noida West',
    budget: 700,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 1
  },

  // ── moving (4) ────────────────────────────────────────────────────────────
  {
    title: 'Help shifting furniture to new flat in Noida',
    description: 'Moving from Sector 18 to Sector 137, Noida. Need 2 strong helpers to carry furniture (sofa, bed, wardrobe, dining table). Vehicle will be arranged separately.',
    category: 'moving',
    location: 'Sector 18 → Sector 137, Noida',
    budget: 1500,
    status: 'active',
    userIndex: 0,
    helperIndex: null,
    daysFromNow: 8
  },
  {
    title: 'Packing and loading help for house relocation',
    description: 'Relocating from Gurugram to Faridabad. Need 3 people for packing boxes, loading into truck, and unloading at destination. Full day job. Meals provided.',
    category: 'moving',
    location: 'DLF Phase 2, Gurugram',
    budget: 3000,
    status: 'accepted',
    userIndex: 2,
    helperIndex: 1,
    daysFromNow: 3
  },
  {
    title: 'Carry heavy AC unit to 3rd floor (no lift)',
    description: 'Bought a 1.5-ton split AC. Need 2 people to carry the outdoor unit to the 3rd floor of a building with no elevator. Should take under an hour.',
    category: 'moving',
    location: 'Laxmi Nagar, New Delhi',
    budget: 400,
    status: 'completed',
    userIndex: 1,
    helperIndex: 0,
    daysFromNow: -7
  },
  {
    title: 'Office relocation — 10 workstations',
    description: 'Moving a small office with 10 workstations, chairs, and filing cabinets from Nehru Place to Okhla Phase 1. Need 4 helpers for a full day. Truck arranged.',
    category: 'moving',
    location: 'Nehru Place, New Delhi',
    budget: 5000,
    status: 'active',
    userIndex: 2,
    helperIndex: null,
    daysFromNow: 12
  },

  // ── assembly (3) ──────────────────────────────────────────────────────────
  {
    title: 'IKEA wardrobe assembly (PAX series)',
    description: 'Bought a PAX wardrobe from IKEA Noida. Need someone experienced with IKEA assembly to put it together. All parts and tools available. Should take 2–3 hours.',
    category: 'assembly',
    location: 'Sector 50, Noida',
    budget: 500,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 4
  },
  {
    title: 'Assemble study table and bookshelf',
    description: 'Two flat-pack furniture items from Pepperfry — a study table and a 5-shelf bookcase. Instructions included. Need someone handy with tools.',
    category: 'assembly',
    location: 'Rohini Sector 9, New Delhi',
    budget: 350,
    status: 'completed',
    userIndex: 0,
    helperIndex: 2,
    daysFromNow: -3
  },
  {
    title: 'Treadmill assembly and placement',
    description: 'New treadmill delivered in boxes. Need assembly and placement in the spare room. Manufacturer manual available. Should take about 1.5 hours.',
    category: 'assembly',
    location: 'Vaishali, Ghaziabad',
    budget: 450,
    status: 'accepted',
    userIndex: 2,
    helperIndex: 0,
    daysFromNow: 2
  },

  // ── gardening (3) ─────────────────────────────────────────────────────────
  {
    title: 'Terrace garden setup and potting',
    description: 'Want to set up a small terrace garden with 15–20 pots. Need help with soil filling, potting mix preparation, and arranging plants. Plants and pots already purchased.',
    category: 'gardening',
    location: 'Mayur Vihar Phase 1, New Delhi',
    budget: 800,
    status: 'active',
    userIndex: 0,
    helperIndex: null,
    daysFromNow: 6
  },
  {
    title: 'Lawn mowing and hedge trimming',
    description: 'Independent house with a small front lawn and hedges that need trimming. Approximately 400 sq ft of grass. Equipment can be provided or bring your own.',
    category: 'gardening',
    location: 'Sector 15A, Faridabad',
    budget: 600,
    status: 'completed',
    userIndex: 1,
    helperIndex: 2,
    daysFromNow: -14
  },
  {
    title: 'Plant repotting and garden maintenance',
    description: 'About 30 indoor and balcony plants need repotting and pruning. Soil and new pots available. Looking for someone with plant care knowledge.',
    category: 'gardening',
    location: 'Sector 22, Noida',
    budget: 500,
    status: 'active',
    userIndex: 2,
    helperIndex: null,
    daysFromNow: 9
  },

  // ── tutoring (3) ──────────────────────────────────────────────────────────
  {
    title: 'Class 10 Maths tutor needed (CBSE)',
    description: 'My daughter is in Class 10 CBSE and needs help with Algebra and Geometry. Looking for a tutor for 1-hour sessions, 3 days a week. Preferably someone with teaching experience.',
    category: 'tutoring',
    location: 'Sector 71, Noida',
    budget: 1500,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 3
  },
  {
    title: 'Spoken English coaching for working professional',
    description: 'Need help improving spoken English for corporate communication. 45-minute sessions twice a week. Flexible timing — evenings preferred. Online or in-person both fine.',
    category: 'tutoring',
    location: 'Cyber City, Gurugram',
    budget: 2000,
    status: 'accepted',
    userIndex: 0,
    helperIndex: 2,
    daysFromNow: 1
  },
  {
    title: 'Python programming basics for college student',
    description: 'First-year B.Tech student needs help with Python fundamentals — variables, loops, functions, and basic OOP. 1-hour sessions, 2–3 times a week. Weekends preferred.',
    category: 'tutoring',
    location: 'Noida Extension, Greater Noida',
    budget: 1200,
    status: 'completed',
    userIndex: 2,
    helperIndex: 1,
    daysFromNow: -20
  },

  // ── tech (3) ──────────────────────────────────────────────────────────────
  {
    title: 'Laptop slow — needs OS reinstall and cleanup',
    description: 'My 4-year-old Dell laptop is extremely slow. Needs Windows reinstall, driver updates, and basic optimization. Data backup to be done before reinstall. Please bring a bootable USB.',
    category: 'tech',
    location: 'Pitampura, New Delhi',
    budget: 700,
    status: 'active',
    userIndex: 2,
    helperIndex: null,
    daysFromNow: 4
  },
  {
    title: 'Home WiFi setup and router configuration',
    description: 'New Airtel broadband connection installed but router not configured properly. Need someone to set up WiFi, configure security settings, and extend coverage to 2nd floor.',
    category: 'tech',
    location: 'Sector 45, Gurugram',
    budget: 500,
    status: 'completed',
    userIndex: 0,
    helperIndex: 1,
    daysFromNow: -8
  },
  {
    title: 'CCTV camera installation — 4 cameras',
    description: 'Need 4 CCTV cameras installed at home (2 outside, 2 inside). DVR and cameras already purchased. Need someone experienced with wiring and DVR configuration.',
    category: 'tech',
    location: 'Vasant Kunj, New Delhi',
    budget: 2000,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 10
  },

  // ── delivery (2) ──────────────────────────────────────────────────────────
  {
    title: 'Urgent document delivery — Noida to Delhi',
    description: 'Need someone to pick up signed documents from my office in Sector 16, Noida and deliver to a law firm in Saket, New Delhi by 3 PM today. Bike preferred.',
    category: 'delivery',
    location: 'Sector 16, Noida → Saket, New Delhi',
    budget: 350,
    status: 'completed',
    userIndex: 0,
    helperIndex: 2,
    daysFromNow: -1
  },
  {
    title: 'Grocery pickup and delivery from local market',
    description: 'Need someone to pick up a grocery list from the nearby market in Rajouri Garden and deliver to my apartment. List will be shared. Should take under 2 hours.',
    category: 'delivery',
    location: 'Rajouri Garden, New Delhi',
    budget: 200,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 1
  },

  // ── plumbing (2) ──────────────────────────────────────────────────────────
  {
    title: 'Leaking kitchen tap and bathroom pipe fix',
    description: 'Kitchen tap has been dripping for a week and a bathroom pipe joint is leaking. Need a plumber to fix both. Parts may need to be purchased — will reimburse.',
    category: 'plumbing',
    location: 'Sector 62, Noida',
    budget: 600,
    status: 'active',
    userIndex: 2,
    helperIndex: null,
    daysFromNow: 2
  },
  {
    title: 'Bathroom geyser installation',
    description: 'New 15-litre Havells geyser needs to be installed in the bathroom. Old geyser to be removed and disposed. Plumbing connections and electrical hookup required.',
    category: 'plumbing',
    location: 'Uttam Nagar, New Delhi',
    budget: 800,
    status: 'accepted',
    userIndex: 0,
    helperIndex: 1,
    daysFromNow: 3
  },

  // ── painting (2) ──────────────────────────────────────────────────────────
  {
    title: 'Paint one bedroom wall with accent colour',
    description: 'Want one wall in my bedroom painted with a deep teal accent colour. Wall is approx 12x10 ft. Paint will be provided. Need someone with a steady hand and clean finish.',
    category: 'painting',
    location: 'Sector 137, Noida',
    budget: 700,
    status: 'active',
    userIndex: 1,
    helperIndex: null,
    daysFromNow: 6
  },
  {
    title: 'Full flat painting — 2BHK (post-renovation)',
    description: 'Newly renovated 2BHK needs full interior painting. Approx 900 sq ft. Walls and ceiling. Paint and primer already purchased. Need 2 painters for 2 days.',
    category: 'painting',
    location: 'Dwarka Sector 7, New Delhi',
    budget: 8000,
    status: 'completed',
    userIndex: 2,
    helperIndex: 0,
    daysFromNow: -15
  }
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function daysOffset(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function randomTime() {
  const hours = [8, 9, 10, 11, 14, 15, 16, 17, 18];
  const h = hours[Math.floor(Math.random() * hours.length)];
  const m = Math.random() < 0.5 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const isClean = process.argv.includes('--clean');

  console.log('\n🌱  HireHelper Seed Script');
  console.log('─'.repeat(40));

  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅  Connected to MongoDB\n');

  // ── --clean mode ────────────────────────────────────────────────────────
  if (isClean) {
    const seedEmails = SEED_USERS.map(u => u.email);
    const seedUsers = await User.find({ email: { $in: seedEmails } }).select('_id');
    const seedUserIds = seedUsers.map(u => u._id);

    const { deletedCount: tasksDeleted } = await Task.deleteMany({ user: { $in: seedUserIds } });
    const { deletedCount: usersDeleted } = await User.deleteMany({ _id: { $in: seedUserIds } });

    console.log(`🗑️   Removed ${tasksDeleted} seeded tasks`);
    console.log(`🗑️   Removed ${usersDeleted} seeded users`);
    console.log('\n✅  Clean complete. Production data untouched.\n');
    await mongoose.disconnect();
    return;
  }

  // ── Upsert seed users ────────────────────────────────────────────────────
  const resolvedUsers = [];

  for (const userData of SEED_USERS) {
    const existing = await User.findOne({ email: userData.email });
    if (existing) {
      console.log(`👤  User already exists — skipping: ${userData.email}`);
      resolvedUsers.push(existing);
    } else {
      const created = await User.create(userData);
      console.log(`👤  Created user: ${userData.name} (${userData.email})`);
      resolvedUsers.push(created);
    }
  }

  // ── Insert tasks (skip duplicates by title + user) ───────────────────────
  console.log('');
  let inserted = 0;
  let skipped = 0;

  for (const tmpl of TASK_TEMPLATES) {
    const owner = resolvedUsers[tmpl.userIndex];
    const helper = tmpl.helperIndex !== null ? resolvedUsers[tmpl.helperIndex] : null;

    const exists = await Task.findOne({ title: tmpl.title, user: owner._id });
    if (exists) {
      console.log(`⏭️   Skipped (exists): "${tmpl.title}"`);
      skipped++;
      continue;
    }

    const startDate = daysOffset(tmpl.daysFromNow);
    const endDate = daysOffset(tmpl.daysFromNow + 1);

    await Task.create({
      user: owner._id,
      title: tmpl.title,
      description: tmpl.description,
      category: tmpl.category,
      location: tmpl.location,
      budget: tmpl.budget,
      status: tmpl.status,
      assignedHelper: helper ? helper._id : null,
      startDate,
      startTime: randomTime(),
      endDate,
      endTime: randomTime()
    });

    console.log(`✅  Inserted [${tmpl.status.padEnd(9)}] "${tmpl.title}"`);
    inserted++;
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  console.log('\n' + '─'.repeat(40));
  console.log(`📊  Tasks inserted : ${inserted}`);
  console.log(`⏭️   Tasks skipped  : ${skipped}`);
  console.log(`👥  Seed users     : ${resolvedUsers.length}`);
  console.log('\n🎉  Seed complete!\n');
  console.log('Seed user credentials (all share the same password):');
  SEED_USERS.forEach(u => console.log(`   ${u.email}  →  Seed@1234`));
  console.log('\nTo remove seeded data: node backend/seedSampleTasks.js --clean\n');

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('\n❌  Seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
