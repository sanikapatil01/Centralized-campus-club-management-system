import BudgetRequest from '../models/BudgetRequest.js';
import Notification from '../models/Notification.js';
import Club from '../models/Club.js';

export async function createBudgetRequest(req, res) {
  try {
    console.log('Budget request body:', req.body);
    console.log('User:', req.user?.name, 'clubId:', req.user?.clubId);

    const { eventId, amount, purpose } = req.body;
    const clubId = req.user.clubId;
    
    if (!clubId) {
      return res.status(400).json({ success: false, message: 'You are not assigned to any club. Contact admin.' });
    }

    if (!eventId || !amount || !purpose) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const request = await BudgetRequest.create({
      clubId,
      eventId,
      requestedBy: req.user._id,
      amount,
      purpose
    });

    res.status(201).json({ success: true, request });
  } catch (error) {
    console.error('Budget request error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getClubBudgetRequests(req, res) {
  try {
    const requests = await BudgetRequest.find({ clubId: req.user.clubId }).populate('eventId', 'title').sort('-createdAt');
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getPendingBudgetRequestsForCoordinator(req, res) {
  try {
    const club = await Club.findOne({ coordinatorId: req.user.id });
    if (!club) return res.status(403).json({ success: false, message: 'No club assigned' });
    const requests = await BudgetRequest.find({ clubId: club._id, status: 'pending' }).populate('eventId requestedBy', 'title name');
    res.json({ success: true, requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateBudgetStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, comment } = req.body;
    const request = await BudgetRequest.findById(id);
    if (!request) return res.status(404).json({ success: false, message: 'Not found' });

    if (req.user.role === 'coordinator') {
      const club = await Club.findOne({ coordinatorId: req.user.id });
      if (!club || club._id.toString() !== request.clubId.toString())
        return res.status(403).json({ success: false });
      request.status = status;
      request.coordinatorComment = comment;
    } else if (req.user.role === 'admin') {
      request.status = status;
      request.adminComment = comment;
    } else {
      return res.status(403).json({ success: false });
    }
    await request.save();

    await Notification.create({
      userId: request.requestedBy,
      type: 'budget',
      title: `Budget Request ${status}`,
      message: comment || `Your request has been ${status}`,
      link: `/lead/budgets`
    });
    res.json({ success: true, request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}