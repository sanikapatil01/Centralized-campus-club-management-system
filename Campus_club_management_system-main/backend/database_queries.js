import mongoose from 'mongoose';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import Attendance from './models/Attendance.js';
import BudgetRequest from './models/BudgetRequest.js';
import EventReport from './models/EventReport.js';

/**
 * Get club activity report: events created, registrations, attendance
 * @param {string} clubId 
 * @param {Date} startDate 
 * @param {Date} endDate 
 */
export async function getClubActivityReport(clubId, startDate, endDate) {
  const events = await Event.aggregate([
    { $match: { clubId: new mongoose.Types.ObjectId(clubId), date: { $gte: startDate, $lte: endDate } } },
    { $lookup: { from: 'registrations', localField: '_id', foreignField: 'eventId', as: 'regs' } },
    { $addFields: { totalRegistrations: { $size: '$regs' } } },
    { $lookup: { from: 'attendances', localField: '_id', foreignField: 'eventId', as: 'att' } },
    { $addFields: { presentCount: { $size: { $filter: { input: '$att', as: 'a', cond: { $eq: ['$$a.status', 'present'] } } } } } },
    { $project: { title: 1, date: 1, totalRegistrations: 1, registrationsCount: 1, presentCount: 1 } }
  ]);
  return events;
}

/**
 * Total approved budget for a club
 */
export async function getBudgetUtilization(clubId) {
  const result = await BudgetRequest.aggregate([
    { $match: { clubId: new mongoose.Types.ObjectId(clubId), status: 'admin_approved' } },
    { $group: { _id: null, totalApproved: { $sum: '$amount' } } }
  ]);
  return result[0] || { totalApproved: 0 };
}

/**
 * Member engagement: attendance count per member
 */
export async function getMemberEngagement(clubId) {
  const attendance = await Attendance.aggregate([
    { $match: { clubId: new mongoose.Types.ObjectId(clubId) } },
    { $group: { _id: '$userId', presentCount: { $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] } } } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
    { $project: { name: { $arrayElemAt: ['$user.name', 0] }, email: { $arrayElemAt: ['$user.email', 0] }, presentCount: 1 } }
  ]);
  return attendance;
}

/**
 * Event completion report: expenses vs budget
 */
export async function getEventExpenseReport(clubId) {
  const reports = await EventReport.aggregate([
    { $match: { clubId: new mongoose.Types.ObjectId(clubId) } },
    { $lookup: { from: 'events', localField: 'eventId', foreignField: '_id', as: 'event' } },
    { $unwind: '$event' },
    { $project: { eventTitle: '$event.title', totalExpense: 1, actualAttendees: 1, submittedAt: 1 } }
  ]);
  return reports;
}