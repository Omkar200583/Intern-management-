<<<<<<< HEAD
import mongoose from 'mongoose';

const internSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'पूर्ण नाव आवश्यक आहे'],
    trim: true
  },
  photo: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    required: [true, 'ईमेल आवश्यक आहे'],
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  college: {
    type: String,
    trim: true,
    default: ''
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'टीम निवडा']
  },
  designation: {
    type: String,
    trim: true,
    default: 'Intern'
  },
  skills: [{
    type: String,
    trim: true
  }],
  currentProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  currentModule: {
    type: String,
    trim: true,
    default: ''
  },
  currentTask: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'completed', 'dropped'],
    default: 'active'
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  performanceScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  totalHoursWorked: {
    type: Number,
    default: 0
  },
  attendance: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

// इंडेक्सेस
internSchema.index({ team: 1 });
internSchema.index({ status: 1 });
internSchema.index({ fullName: 'text', email: 'text' });

=======
import mongoose from 'mongoose';

const internSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'पूर्ण नाव आवश्यक आहे'],
    trim: true
  },
  photo: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    required: [true, 'ईमेल आवश्यक आहे'],
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  college: {
    type: String,
    trim: true,
    default: ''
  },
  joiningDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: [true, 'टीम निवडा']
  },
  designation: {
    type: String,
    trim: true,
    default: 'Intern'
  },
  skills: [{
    type: String,
    trim: true
  }],
  currentProject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  currentModule: {
    type: String,
    trim: true,
    default: ''
  },
  currentTask: {
    type: String,
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'completed', 'dropped'],
    default: 'active'
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  },
  performanceScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  totalHoursWorked: {
    type: Number,
    default: 0
  },
  attendance: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  }
}, {
  timestamps: true
});

// इंडेक्सेस
internSchema.index({ team: 1 });
internSchema.index({ status: 1 });
internSchema.index({ fullName: 'text', email: 'text' });

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default mongoose.model('Intern', internSchema);