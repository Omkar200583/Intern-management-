<<<<<<< HEAD
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Team from '../models/Team.js';

const seedTeams = async () => {
  await connectDB();

  const defaultTeams = [
    {
      name: 'Backend Team',
      description: 'सर्व्हर-साइड डेव्हलपमेंट, API डिझाइन, डेटाबेस मॅनेजमेंट',
      teamLead: 'राहुल शर्मा',
      color: '#10b981',
      icon: 'Server',
      status: 'active'
    },
    {
      name: 'Frontend Team',
      description: 'UI/UX डिझाइन, रिअक्ट डेव्हलपमेंट, रिस्पॉन्सिव्ह डिझाइन',
      teamLead: 'प्रिया पाटील',
      color: '#6366f1',
      icon: 'Monitor',
      status: 'active'
    },
    {
      name: 'Full Stack Team',
      description: 'एंड-टू-एंड डेव्हलपमेंट, फुल स्टॅक अॅप्लिकेशन्स',
      teamLead: 'अमित देशमुख',
      color: '#f59e0b',
      icon: 'Layers',
      status: 'active'
    },
    {
      name: 'MERN Stack Team',
      description: 'MongoDB, Express, React, Node.js आधारित प्रोजेक्ट्स',
      teamLead: 'स्नेहा जोशी',
      color: '#ef4444',
      icon: 'Code',
      status: 'active'
    }
  ];

  for (const teamData of defaultTeams) {
    const existing = await Team.findOne({ name: teamData.name });
    if (!existing) {
      await Team.create(teamData);
      console.log(`टीम तयार: ${teamData.name}`);
    } else {
      console.log(`टीम आधीच अस्तित्वात: ${teamData.name}`);
    }
  }

  console.log('सीडिंग पूर्ण!');
  process.exit(0);
};

seedTeams().catch(err => {
  console.error('सीडिंग एरर:', err);
  process.exit(1);
=======
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Team from '../models/Team.js';

const seedTeams = async () => {
  await connectDB();

  const defaultTeams = [
    {
      name: 'Backend Team',
      description: 'सर्व्हर-साइड डेव्हलपमेंट, API डिझाइन, डेटाबेस मॅनेजमेंट',
      teamLead: 'राहुल शर्मा',
      color: '#10b981',
      icon: 'Server',
      status: 'active'
    },
    {
      name: 'Frontend Team',
      description: 'UI/UX डिझाइन, रिअक्ट डेव्हलपमेंट, रिस्पॉन्सिव्ह डिझाइन',
      teamLead: 'प्रिया पाटील',
      color: '#6366f1',
      icon: 'Monitor',
      status: 'active'
    },
    {
      name: 'Full Stack Team',
      description: 'एंड-टू-एंड डेव्हलपमेंट, फुल स्टॅक अॅप्लिकेशन्स',
      teamLead: 'अमित देशमुख',
      color: '#f59e0b',
      icon: 'Layers',
      status: 'active'
    },
    {
      name: 'MERN Stack Team',
      description: 'MongoDB, Express, React, Node.js आधारित प्रोजेक्ट्स',
      teamLead: 'स्नेहा जोशी',
      color: '#ef4444',
      icon: 'Code',
      status: 'active'
    }
  ];

  for (const teamData of defaultTeams) {
    const existing = await Team.findOne({ name: teamData.name });
    if (!existing) {
      await Team.create(teamData);
      console.log(`टीम तयार: ${teamData.name}`);
    } else {
      console.log(`टीम आधीच अस्तित्वात: ${teamData.name}`);
    }
  }

  console.log('सीडिंग पूर्ण!');
  process.exit(0);
};

seedTeams().catch(err => {
  console.error('सीडिंग एरर:', err);
  process.exit(1);
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
});