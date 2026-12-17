require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const Request = require('./models/Request');
const Rating = require('./models/Rating');
const Notification = require('./models/Notification');
const ActivityLog = require('./models/ActivityLog');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@hirehelper.com',
    password: 'Admin@123',
    phone: '+1 (555) 000-0000',
    bio: 'System Administrator',
    location: 'San Francisco, CA',
    role: 'admin',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400'
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    password: 'Password123',
    phone: '+1 (555) 123-4567',
    bio: 'Professional event planner and home organizer. Love helping people with their daily tasks!',
    location: 'San Francisco, CA',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'
  },
  {
    name: 'Michael Chen',
    email: 'michael.chen@example.com',
    password: 'Password123',
    phone: '+1 (555) 234-5678',
    bio: 'Tech enthusiast and handyman. Experienced in home repairs and IT support.',
    location: 'Austin, TX',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
  },
  {
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@example.com',
    password: 'Password123',
    phone: '+1 (555) 345-6789',
    bio: 'Certified tutor and photographer. Passionate about education and capturing moments.',
    location: 'Miami, FL',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400'
  },
  {
    name: 'David Thompson',
    email: 'david.thompson@example.com',
    password: 'Password123',
    phone: '+1 (555) 456-7890',
    bio: 'Professional mover and delivery specialist. 10+ years of experience.',
    location: 'Seattle, WA',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400'
  },
  {
    name: 'Jessica Martinez',
    email: 'jessica.martinez@example.com',
    password: 'Password123',
    phone: '+1 (555) 567-8901',
    bio: 'Gardening expert and cleaning professional. Making homes beautiful inside and out.',
    location: 'Portland, OR',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400'
  },
  {
    name: 'Robert Williams',
    email: 'robert.williams@example.com',
    password: 'Password123',
    phone: '+1 (555) 678-9012',
    bio: 'Electrician and plumber with 15 years experience. Available for emergency repairs.',
    location: 'Denver, CO',
    role: 'user',
    isVerified: true,
    isEmailVerified: true,
    profilePicture: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400'
  }
];

const getRandomDate = (daysFromNow, isPast = false) => {
  const date = new Date();
  const days = isPast ? -Math.abs(daysFromNow) : daysFromNow;
  date.setDate(date.getDate() + days);
  return date;
};

const getRandomStatus = () => {
  const statuses = ['active', 'active', 'active', 'completed', 'cancelled'];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const getRandomBudget = () => {
  const budgets = [50, 75, 100, 150, 200, 250, 300, 500];
  return budgets[Math.floor(Math.random() * budgets.length)];
};

const createSampleTasks = (userIds) => {
  const tasks = [];
  const categories = ['cleaning', 'gardening', 'painting', 'moving', 'plumbing', 'electrical', 'assembly', 'delivery', 'pets', 'childcare', 'tutoring', 'tech', 'other'];
  
  const taskTemplates = [
    { title: 'Help Moving 2-Bedroom Apartment', desc: 'Need assistance moving from a 2-bedroom apartment to a new place across town. Have most items packed already. Looking for 2-3 people to help load, transport, and unload furniture.', cat: 'moving', img: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=800', loc: 'Seattle, WA' },
    { title: 'Deep House Cleaning', desc: 'Need thorough deep cleaning of entire 3-bedroom house before family visits. This includes kitchen, bathrooms, living areas, and bedrooms. All cleaning supplies provided.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800', loc: 'Austin, TX' },
    { title: 'Kitchen Faucet Repair', desc: 'Kitchen faucet is leaking and needs repair or replacement. Looking for someone with plumbing experience. Parts may need to be purchased.', cat: 'plumbing', img: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800', loc: 'Miami, FL' },
    { title: 'Computer Setup and Data Transfer', desc: 'Purchased new laptop and need help setting it up, transferring files from old computer, and installing essential software. Must be tech-savvy.', cat: 'tech', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800', loc: 'Portland, OR' },
    { title: 'Math Tutoring for High School', desc: 'Looking for experienced math tutor for Algebra 2. Need help 2-3 times per week for exam preparation. Prefer someone with teaching experience.', cat: 'tutoring', img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800', loc: 'Miami, FL' },
    { title: 'Lawn Mowing and Yard Maintenance', desc: 'Need regular lawn mowing and basic yard maintenance. Front and back yard totaling about 2000 sq ft. Must have own equipment.', cat: 'gardening', img: 'https://images.unsplash.com/photo-1558904541-efa843a96f01?w=800', loc: 'Portland, OR' },
    { title: 'Ceiling Fan Installation', desc: 'Need help installing a new ceiling fan in the living room. Fan is already purchased. Looking for someone with electrical experience.', cat: 'electrical', img: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=800', loc: 'Denver, CO' },
    { title: 'Interior Wall Painting', desc: 'Looking for help painting two bedrooms. Walls are already prepped and paint is purchased. Need someone with painting experience.', cat: 'painting', img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800', loc: 'San Francisco, CA' },
    { title: 'Furniture Assembly', desc: 'Purchased new furniture from IKEA and need help assembling. Items include a wardrobe, bookshelf, and desk. All tools provided.', cat: 'assembly', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', loc: 'San Francisco, CA' },
    { title: 'Dog Walking Service', desc: 'Need reliable dog walker for my friendly Labrador. Walk needed Monday through Friday, 30-45 minutes each day. Dog is well-trained.', cat: 'pets', img: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800', loc: 'Austin, TX' },
    { title: 'Grocery Delivery', desc: 'Need someone reliable to pick up groceries from the local supermarket and deliver. Shopping list will be provided. Prefer someone with car.', cat: 'delivery', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800', loc: 'Austin, TX' },
    { title: 'Childcare for School Pickup', desc: 'Need responsible person to pick up two children from school and watch them until I get home. Must have childcare experience.', cat: 'childcare', img: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800', loc: 'Seattle, WA' },
    { title: 'Post-Renovation Cleaning', desc: 'Just finished kitchen renovation and need help with construction cleanup. Lots of dust and debris. Heavy-duty cleaning required.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=800', loc: 'Seattle, WA' },
    { title: 'Home Network Setup', desc: 'Need help setting up new router and optimizing home WiFi network. Have dead zones in some rooms. Must have networking knowledge.', cat: 'tech', img: 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?w=800', loc: 'San Francisco, CA' },
    { title: 'Garden Bed Preparation', desc: 'Want to start vegetable garden and need help preparing soil and building raised beds. Looking for someone with gardening knowledge.', cat: 'gardening', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800', loc: 'Miami, FL' },
    { title: 'Birthday Party Setup', desc: 'Hosting 50-person birthday party and need help with setup, serving during event, and cleanup afterwards. Event runs 4-6 hours.', cat: 'other', img: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800', loc: 'San Francisco, CA' },
    { title: 'Office Space Cleaning', desc: 'Small office space needs weekly cleaning. Tasks include vacuuming, dusting, bathroom cleaning, and trash removal.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=800', loc: 'Miami, FL' },
    { title: 'Smartphone Repair', desc: 'Phone screen is cracked and needs replacement. Also need help transferring data to new phone. Will provide replacement screen.', cat: 'tech', img: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800', loc: 'Austin, TX' },
    { title: 'Tree Trimming', desc: 'Several trees need trimming and dead branches removed. Some branches are high and require ladder work. Must have safety equipment.', cat: 'gardening', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800', loc: 'Seattle, WA' },
    { title: 'Piano Lessons', desc: 'Adult beginner looking for patient piano teacher. Have keyboard at home. Want to learn basics and eventually play favorite songs.', cat: 'tutoring', img: 'https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=800', loc: 'Portland, OR' },
    { title: 'AC Repair Service', desc: 'Air conditioning unit not cooling properly. Need experienced HVAC technician to diagnose and fix the issue.', cat: 'electrical', img: 'https://images.unsplash.com/photo-1581093458791-9f3c3900f7b7?w=800', loc: 'Miami, FL' },
    { title: 'Bathroom Plumbing Fix', desc: 'Toilet is running constantly and shower drain is slow. Need plumber to fix both issues. Parts will be reimbursed.', cat: 'plumbing', img: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800', loc: 'Denver, CO' },
    { title: 'Deck Staining', desc: 'Wooden deck needs cleaning and staining. About 300 sq ft. Stain is already purchased. Need someone experienced with deck maintenance.', cat: 'painting', img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800', loc: 'Portland, OR' },
    { title: 'Appliance Delivery', desc: 'Need help picking up refrigerator from store and delivering to home. Store is 15 minutes away. Must have truck or large vehicle.', cat: 'delivery', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800', loc: 'Seattle, WA' },
    { title: 'Pet Sitting Weekend', desc: 'Going out of town for weekend and need someone to stay at house and take care of two cats. Must love animals.', cat: 'pets', img: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800', loc: 'San Francisco, CA' },
    { title: 'English Tutoring', desc: 'Looking for native English speaker to practice conversation skills. Preparing for job interviews. Need 1-hour sessions twice a week.', cat: 'tutoring', img: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800', loc: 'Austin, TX' },
    { title: 'Garage Organization', desc: 'Garage is cluttered and needs complete organization. Help needed sorting items, installing shelving, and general decluttering.', cat: 'other', img: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800', loc: 'Denver, CO' },
    { title: 'Light Fixture Installation', desc: 'Need help installing new light fixtures in dining room and hallway. Fixtures are purchased. Must have electrical knowledge.', cat: 'electrical', img: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=800', loc: 'Miami, FL' },
    { title: 'Window Cleaning', desc: 'All windows in 2-story house need cleaning inside and out. About 20 windows total. Must have ladder and cleaning supplies.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800', loc: 'Portland, OR' },
    { title: 'Furniture Moving Within House', desc: 'Need help rearranging furniture in living room and bedroom. Heavy lifting required. Should take 2-3 hours.', cat: 'moving', img: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=800', loc: 'San Francisco, CA' },
    { title: 'Gutter Cleaning', desc: 'Gutters are clogged and need cleaning. 2-story house with about 100 feet of gutters. Must have ladder and safety equipment.', cat: 'other', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800', loc: 'Seattle, WA' },
    { title: 'Computer Virus Removal', desc: 'Laptop is running slow and has pop-ups. Need tech support to remove viruses and optimize performance.', cat: 'tech', img: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800', loc: 'Austin, TX' },
    { title: 'Fence Painting', desc: 'Wooden fence needs painting. About 50 feet of fencing. Paint is provided. Need someone with painting experience.', cat: 'painting', img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800', loc: 'Denver, CO' },
    { title: 'Bookshelf Assembly', desc: 'Purchased large bookshelf that needs assembly. Instructions included. Should take 2-3 hours. Tools provided.', cat: 'assembly', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', loc: 'Miami, FL' },
    { title: 'Carpet Cleaning', desc: 'Living room and bedroom carpets need deep cleaning. About 500 sq ft total. Must have carpet cleaning equipment.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800', loc: 'Portland, OR' },
    { title: 'Sprinkler System Repair', desc: 'Lawn sprinkler system has broken heads and needs repair. Looking for someone with irrigation experience.', cat: 'plumbing', img: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800', loc: 'San Francisco, CA' },
    { title: 'Babysitting Evening', desc: 'Need babysitter for Friday evening, 6pm-11pm. Two children ages 5 and 8. Must have childcare experience and references.', cat: 'childcare', img: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=800', loc: 'Austin, TX' },
    { title: 'Mulch Spreading', desc: 'Purchased 10 bags of mulch for garden beds. Need help spreading evenly around plants and trees. Should take 2-3 hours.', cat: 'gardening', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800', loc: 'Miami, FL' },
    { title: 'Package Delivery', desc: 'Need someone to pick up packages from post office and deliver to home. Have 5 large boxes. Must have vehicle.', cat: 'delivery', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800', loc: 'Seattle, WA' },
    { title: 'Cat Grooming', desc: 'Long-haired cat needs grooming and nail trimming. Must have experience with cats and grooming tools.', cat: 'pets', img: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800', loc: 'Portland, OR' },
    { title: 'Science Tutoring', desc: 'Need chemistry tutor for high school student. Help needed with homework and test preparation. 2 sessions per week.', cat: 'tutoring', img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800', loc: 'Denver, CO' },
    { title: 'Outlet Installation', desc: 'Need additional electrical outlets installed in home office. Looking for licensed electrician. Materials will be provided.', cat: 'electrical', img: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=800', loc: 'San Francisco, CA' },
    { title: 'Patio Furniture Assembly', desc: 'Purchased outdoor patio set that needs assembly. Includes table and 6 chairs. Instructions included. Tools provided.', cat: 'assembly', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800', loc: 'Austin, TX' },
    { title: 'Driveway Pressure Washing', desc: 'Concrete driveway needs pressure washing. About 400 sq ft. Must have pressure washer and experience.', cat: 'cleaning', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800', loc: 'Miami, FL' },
    { title: 'Sink Drain Unclogging', desc: 'Kitchen sink is completely clogged. Need plumber to unclog drain. May need to remove trap. Tools will be provided.', cat: 'plumbing', img: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800', loc: 'Portland, OR' }
  ];

  // Skip admin user (index 0), use only regular users
  const regularUserIds = userIds.slice(1);
  
  taskTemplates.forEach((template, index) => {
    const randomUserIndex = index % regularUserIds.length;
    const isPast = Math.random() > 0.7;
    const daysOffset = Math.floor(Math.random() * 30) + 1;
    
    tasks.push({
      user: regularUserIds[randomUserIndex],
      title: template.title,
      description: template.desc,
      location: template.loc,
      startDate: getRandomDate(daysOffset, isPast),
      startTime: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'][Math.floor(Math.random() * 6)],
      endDate: Math.random() > 0.5 ? getRandomDate(daysOffset + 1, isPast) : undefined,
      endTime: Math.random() > 0.5 ? '17:00' : undefined,
      category: template.cat,
      imageUrl: template.img,
      status: isPast ? (Math.random() > 0.3 ? 'completed' : 'cancelled') : getRandomStatus(),
      budget: getRandomBudget()
    });
  });

  return tasks;
};

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Task.deleteMany({});
    await Request.deleteMany({});
    await Rating.deleteMany({});
    await Notification.deleteMany({});
    await ActivityLog.deleteMany({});

    console.log('👥 Creating sample users...');
    const createdUsers = await User.insertMany(sampleUsers);
    const userIds = createdUsers.map(user => user._id);
    console.log(`✅ Created ${createdUsers.length} users (1 admin + ${createdUsers.length - 1} regular users)`);

    console.log('📝 Creating sample tasks...');
    const tasks = createSampleTasks(userIds);
    const createdTasks = await Task.insertMany(tasks);
    console.log(`✅ Created ${createdTasks.length} tasks`);

    // Log admin user creation
    await ActivityLog.create({
      user: userIds[0],
      action: 'user_created',
      details: 'Admin user created during database seeding'
    });

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Users: ${createdUsers.length} (1 admin + ${createdUsers.length - 1} regular)`);
    console.log(`   Tasks: ${createdTasks.length}`);
    console.log(`   Active Tasks: ${createdTasks.filter(t => t.status === 'active').length}`);
    console.log(`   Completed Tasks: ${createdTasks.filter(t => t.status === 'completed').length}`);
    console.log(`   Cancelled Tasks: ${createdTasks.filter(t => t.status === 'cancelled').length}`);
    console.log('\n👤 Admin Credentials:');
    console.log('   Email: admin@hirehelper.com');
    console.log('   Password: Admin@123');
    console.log('\n👤 Sample User Credentials:');
    console.log('   Email: sarah.johnson@example.com');
    console.log('   Password: Password123');
    console.log('\n   (All regular users have password: Password123)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
