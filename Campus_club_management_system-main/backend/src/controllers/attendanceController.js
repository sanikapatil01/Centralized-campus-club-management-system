import Attendance from '../models/Attendance.js';
import Event from '../models/Event.js';

export async function markAttendance(req, res) {
  try {
    const { eventId, userId, status } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (req.user.role !== 'admin' && event.clubId.toString() !== req.user.clubId?.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const attendance = await Attendance.findOneAndUpdate(
      { eventId, userId },
      { status, markedBy: req.user._id, markedAt: new Date(), clubId: event.clubId },
      { upsert: true, new: true }
    );
    res.json({ success: true, attendance });
  } catch (error) {
    console.error('Attendance error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getEventAttendance(req, res) {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false });

    if (req.user.role !== 'admin' && event.clubId.toString() !== req.user.clubId?.toString())
      return res.status(403).json({ success: false });

    const attendance = await Attendance.find({ eventId }).populate('userId', 'name email');
    res.json({ success: true, attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getMyAttendance(req, res) {
  try {
    const attendance = await Attendance.find({ userId: req.user.id }).populate('eventId', 'title date location').sort('-markedAt');
    res.json({ success: true, attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}