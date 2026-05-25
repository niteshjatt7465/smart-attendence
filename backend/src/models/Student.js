import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNo: { type: String, required: true, unique: true, trim: true },
    branch: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    image: { type: String, default: '' },
    faceDescriptors: {
      type: [[Number]],
      default: [],
    },
    faceRegistered: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Student', studentSchema);
