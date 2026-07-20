import mongoose from 'mongoose';

const attendanceRecordSchema = new mongoose.Schema({
    intern: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Intern', 
        required: true 
    },
    isPresent: { 
        type: Boolean, 
        default: false 
    },
    remark: { 
        type: String, 
        default: '' 
    }
});

const attendanceSchema = new mongoose.Schema({
    meetingDate: { 
        type: Date, 
        required: true 
    },
    title: { 
        type: String, 
        default: 'Daily Standup' 
    },
    records: [attendanceRecordSchema]
}, { timestamps: true });

// Ek date sathi ekch document
attendanceSchema.index({ meetingDate: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;