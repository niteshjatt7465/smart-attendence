import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    markedAt: { type: Date, default: Date.now },
    subject: { type: String, required: true, trim: true },
    status: { type: String, enum: ['present', 'absent'], default: 'present' },
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

attendanceSchema.index({ studentId: 1, date: 1, subject: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
