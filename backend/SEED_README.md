# 🌱 Database Seed Script

## Overview
This script populates the HireHelper database with realistic sample data for testing and development.

---

## 📊 What Gets Created

### 5 Sample Users
1. **Sarah Johnson** - Event planner (San Francisco, CA)
2. **Michael Chen** - Tech enthusiast (Austin, TX)
3. **Emily Rodriguez** - Tutor & photographer (Miami, FL)
4. **David Thompson** - Professional mover (Seattle, WA)
5. **Jessica Martinez** - Gardening expert (Portland, OR)

### 25 Sample Tasks Across 10 Categories

**Moving & Delivery (3 tasks)**
- Apartment moving
- Furniture delivery & assembly
- Grocery delivery

**Home Services & Repairs (3 tasks)**
- Kitchen faucet repair
- Ceiling fan installation
- Interior wall painting

**Cleaning (3 tasks)**
- Deep house cleaning
- Post-renovation cleaning
- Office space cleaning

**Tech Support (3 tasks)**
- Computer setup
- Home network setup
- Smartphone repair

**Tutoring & Education (3 tasks)**
- Math tutoring
- English conversation
- Piano lessons

**Event Help (2 tasks)**
- Birthday party setup
- Wedding photography assistant

**Gardening & Outdoor (3 tasks)**
- Lawn mowing
- Garden bed preparation
- Tree trimming

**Personal Assistance (5 tasks)**
- Personal shopping
- Dog walking
- Childcare
- Home office organization

---

## 🚀 How to Run

### Step 1: Navigate to Backend
```bash
cd backend
```

### Step 2: Run Seed Script
```bash
node seed.js
```

### Step 3: Wait for Completion
You'll see:
```
✅ MongoDB Connected
🗑️  Clearing existing data...
👥 Creating sample users...
✅ Created 5 users
📝 Creating sample tasks...
✅ Created 25 tasks

🎉 Database seeded successfully!

📊 Summary:
   Users: 5
   Tasks: 25

👤 Sample User Credentials:
   Email: sarah.johnson@example.com
   Password: Password123

   (All users have the same password: Password123)
```

---

## 🔑 Login Credentials

All sample users have the same password: **Password123**

**User Emails:**
- sarah.johnson@example.com
- michael.chen@example.com
- emily.rodriguez@example.com
- david.thompson@example.com
- jessica.martinez@example.com

---

## 📝 Task Details

Each task includes:
- ✅ Realistic title
- ✅ Detailed description (3-4 lines minimum)
- ✅ Location (City, State format)
- ✅ Start date & time
- ✅ Optional end date & time
- ✅ Category
- ✅ High-quality Unsplash image URL
- ✅ Active status

---

## 🖼️ Image Sources

All images are from Unsplash (free to use):
- Moving: Moving boxes and furniture
- Cleaning: House cleaning scenes
- Tech: Laptops and technology
- Tutoring: Education and learning
- Gardening: Outdoor and plants
- Events: Parties and celebrations

---

## ⚠️ Important Notes

1. **Clears Existing Data**: This script deletes ALL existing users and tasks before seeding
2. **Run in Development Only**: Do NOT run this in production
3. **Requires .env**: Make sure your `.env` file has correct `MONGO_URI`
4. **One-Time Setup**: Run once to populate database, then use the app normally

---

## 🧪 Testing the Feed

After seeding:

1. **Login as any user**
   - Email: sarah.johnson@example.com
   - Password: Password123

2. **Go to Feed**
   - You'll see tasks from OTHER users (not your own)
   - Should see 20+ tasks from 4 different users

3. **Go to My Tasks**
   - You'll see only tasks created by the logged-in user
   - Should see 4-6 tasks

4. **Test Requests**
   - Apply to tasks in the feed
   - Switch users to accept/reject requests

---

## 🔄 Re-seeding

To reset the database and re-seed:

```bash
node seed.js
```

This will:
1. Delete all existing users
2. Delete all existing tasks
3. Create fresh sample data

---

## 📊 Data Distribution

Tasks are distributed among users:
- Sarah Johnson: 5 tasks
- Michael Chen: 5 tasks
- Emily Rodriguez: 5 tasks
- David Thompson: 5 tasks
- Jessica Martinez: 5 tasks

This ensures realistic feed behavior where each user sees tasks from others.

---

## 🎨 Categories Used

- `moving` - Moving & furniture
- `delivery` - Delivery services
- `assembly` - Furniture assembly
- `plumbing` - Plumbing repairs
- `electrical` - Electrical work
- `painting` - Painting services
- `cleaning` - Cleaning services
- `tech` - Tech support
- `tutoring` - Education & tutoring
- `gardening` - Gardening & outdoor
- `pets` - Pet care
- `childcare` - Childcare services
- `other` - Miscellaneous tasks

---

## ✅ Success Indicators

After running the script, you should be able to:

1. ✅ Login with any sample user
2. ✅ See 20+ tasks in the Feed
3. ✅ See 4-6 tasks in My Tasks
4. ✅ View task details with images
5. ✅ Apply to tasks
6. ✅ Switch users and see different perspectives

---

## 🐛 Troubleshooting

**Error: Cannot connect to MongoDB**
- Check your `.env` file has correct `MONGO_URI`
- Ensure MongoDB Atlas is accessible
- Check internet connection

**Error: Validation failed**
- Task model schema might have changed
- Check `models/Task.js` for required fields

**No tasks showing in Feed**
- Make sure you're logged in as a different user
- Feed only shows tasks from OTHER users

---

**Ready to seed? Run:** `node seed.js` 🌱
