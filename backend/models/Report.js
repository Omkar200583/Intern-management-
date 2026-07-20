<<<<<<< HEAD
import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['team', 'intern', 'project', 'weekly', 'monthly', 'overall'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Intern',
    default: null
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  dateRange: {
    from: Date,
    to: Date
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  generatedBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: true
});

=======
import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['team', 'intern', 'project', 'weekly', 'monthly', 'overall'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    default: null
  },
  intern: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Intern',
    default: null
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null
  },
  dateRange: {
    from: Date,
    to: Date
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  generatedBy: {
    type: String,
    default: 'system'
  }
}, {
  timestamps: true
});

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default mongoose.model('Report', reportSchema);