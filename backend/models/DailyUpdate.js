<<<<<<< HEAD
import mongoose from 'mongoose';

const dailyUpdateSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'तारीख आवश्यक आहे'],
    default: Date.now
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Intern',
    required: [true, 'इंटर्न निवडा']
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  module: {
    type: String,
    trim: true,
    default: ''
  },
  task: {
    type: String,
    trim: true,
    default: ''
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  hoursWorked: {
    type: Number,
    min: 0,
    max: 24,
    default: 0
  },
  status: {
    type: String,
    enum: ['completed', 'in-progress', 'pending', 'blocked'],
    default: 'in-progress'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  remarks: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

dailyUpdateSchema.index({ intern: 1, date: -1 });
dailyUpdateSchema.index({ team: 1 });
dailyUpdateSchema.index({ date: -1 });

=======
import mongoose from 'mongoose';

const dailyUpdateSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'तारीख आवश्यक आहे'],
    default: Date.now
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Intern',
    required: [true, 'इंटर्न निवडा']
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  module: {
    type: String,
    trim: true,
    default: ''
  },
  task: {
    type: String,
    trim: true,
    default: ''
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  hoursWorked: {
    type: Number,
    min: 0,
    max: 24,
    default: 0
  },
  status: {
    type: String,
    enum: ['completed', 'in-progress', 'pending', 'blocked'],
    default: 'in-progress'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  remarks: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

dailyUpdateSchema.index({ intern: 1, date: -1 });
dailyUpdateSchema.index({ team: 1 });
dailyUpdateSchema.index({ date: -1 });

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default mongoose.model('DailyUpdate', dailyUpdateSchema);