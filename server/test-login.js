const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to DB');
    
    const email = 'demo@life.com';
    const password = 'password123';
    
    // const user = await User.create({ name: 'Test User', email, password });
    // console.log('User created:', user.email);
    
    const userInDb = await User.findOne({ email }).select('+password');
    console.log('Hashed password fetched from DB:', userInDb.password);
    
    const isMatch = await userInDb.comparePassword(password);
    console.log('Password match:', isMatch);
    
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
