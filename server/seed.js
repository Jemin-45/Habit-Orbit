const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const User = require('./models/User');
const Activity = require('./models/Activity');

const DEFAULT_ACTIVITIES = [
  { name: 'Study', icon: '📚', color: '#6366f1' },
  { name: 'Gym', icon: '💪', color: '#f59e0b' },
  { name: 'Reading', icon: '📖', color: '#10b981' },
  { name: 'Coding', icon: '💻', color: '#3b82f6' },
  { name: 'Meditation', icon: '🧘', color: '#8b5cf6' },
];

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to DB');
    
    let demoUser = await User.findOne({ email: 'demo@life.com' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Demo User',
        email: 'demo@life.com',
        password: 'password123'
      });
      await Activity.insertMany(DEFAULT_ACTIVITIES.map(a => ({ ...a, user: demoUser._id })));
      console.log('Demo user created successfully!');
    } else {
      console.log('Demo user already exists!');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
