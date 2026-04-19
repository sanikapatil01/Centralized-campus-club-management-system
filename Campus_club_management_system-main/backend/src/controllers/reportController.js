import EventReport from '../models/EventReport.js';
import Event from '../models/Event.js';
import Notification from '../models/Notification.js';
import Club from '../models/Club.js';

export async function submitEventReport(req, res) {
  try {
    const { eventId, actualAttendees, summary, expenses } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (req.user.role !== 'admin' && event.clubId.toString() !== req.user.clubId?.toString())
      return res.status(403).json({ success: false });

   const report = await EventReport.create({
  eventId,
  clubId: event.clubId,
  submittedBy: req.user._id,
  actualAttendees,
  summary,
  expenses: expenses || []
});

    const club = await Club.findById(event.clubId).populate('coordinatorId');
    if (club?.coordinatorId) {
      await Notification.create({
        userId: club.coordinatorId._id,
        type: 'report',
        title: 'New Event Report',
        message: `Report submitted for ${event.title}`,
        link: `/coordinator/reports/${report._id}`
      });
    }
    res.status(201).json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getClubReports(req, res) {
  try {
    const reports = await EventReport.find({ clubId: req.user.clubId }).populate('eventId', 'title date').sort('-submittedAt');
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getAllReportsForCoordinator(req, res) {
  try {
    const club = await Club.findOne({ coordinatorId: req.user.id });
    if (!club) return res.status(403).json({ success: false });
    const reports = await EventReport.find({ clubId: club._id }).populate('eventId submittedBy', 'title name').sort('-submittedAt');
    res.json({ success: true, reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}