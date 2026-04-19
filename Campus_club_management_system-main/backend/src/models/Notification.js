import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['event', 'budget', 'venue', 'suggestion', 'attendance', 'report', 'general'] },
  title: String,
  message: String,
  read: { type: Boolean, default: false },
  link: String,
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);