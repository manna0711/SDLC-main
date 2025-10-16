
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../app/models/User');
const { hashPassword } = require('../app/utils/password');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
      process.exit(1);
    }

    let admin = await User.findOne({ email });
    if (admin) {
      console.log('Admin already exists:', email);
      process.exit(0);
    }

    const hashed = await hashPassword(password);
    admin = new User({
      name: 'Admin',
      email,
      password: hashed,
      role: 'Admin',
      profileImage: '/uploads/users/Admin.jpg' // Add a default image path
    });
    await admin.save();
    console.log('Admin created:', email);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
