const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false 
  },
  phone: {
    type: String,
    default: null
  },
  profilePicture: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    default: null,
    maxlength: [1000, 'Bio cannot be more than 1000 characters']
  },
  location: {
    type: String,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  isPhoneVerified: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  otp: {
    type: String,
    select: false 
  },
  otpExpiry: {
    type: Date,
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  // Only hash password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next(); // ✅ MUST RETURN to prevent continuing execution
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare entered password with hashed password
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to generate OTP
UserSchema.methods.generateOTP = function() {
  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = otp;
  
  // OTP expires in 10 minutes
  const expiryMinutes = parseInt(process.env.OTP_EXPIRE_MINUTES) || 10;
  this.otpExpiry = Date.now() + expiryMinutes * 60 * 1000;
  
  return otp;
};

// Method to verify OTP
UserSchema.methods.verifyOTP = function(enteredOTP) {
  // Check if OTP matches and hasn't expired
  return this.otp === enteredOTP && this.otpExpiry > Date.now();
};

// Method to calculate profile completion
UserSchema.methods.getProfileCompletion = function() {
  const fields = [
    this.profilePicture,
    this.phone,
    this.bio,
    this.location,
    this.isEmailVerified,
    this.isPhoneVerified
  ];
  
  const completedFields = fields.filter(field => {
    if (typeof field === 'boolean') return field === true;
    return field !== null && field !== undefined && field !== '';
  }).length;
  
  return Math.round((completedFields / fields.length) * 100);
};

module.exports = mongoose.model('User', UserSchema);


















