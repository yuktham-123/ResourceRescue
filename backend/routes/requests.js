import { Router } from 'express';
import mongoose from 'mongoose';
import Resource from '../models/Resource.js';
import ResourceRequest from '../models/ResourceRequest.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'receiver') {
  return res.status(403).json({
    message: 'Only receivers can request resources'
  });
}
    const { resourceId, notes = '' } = req.body;
    if (!mongoose.isValidObjectId(resourceId)) return res.status(400).json({ message: 'A valid resourceId is required' });
    const resource = await Resource.findById(resourceId);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.status !== 'Available') return res.status(400).json({ message: 'This resource is not available' });
    if (resource.donorId.toString() === req.user.id) return res.status(400).json({ message: 'You cannot request your own resource' });
    const existing = await ResourceRequest.findOne({ resource: resourceId, requesterId: req.user._id, status: 'Pending' });
    if (existing) return res.status(409).json({ message: 'You already have a pending request for this resource' });
    const request = await ResourceRequest.create({ resource: resource._id, requestedBy: req.user.fullName, requesterId: req.user._id, notes });
    res.status(201).json({ message: 'Request submitted', request: await request.populate('resource') });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    const resources = await Resource.find({ donorId: req.user._id }).select('_id title');
    const resourceIds = resources.map(r => r._id);
    const filter = req.user.role === 'admin' ? {} : { $or: [{ requesterId: req.user._id }, { resource: { $in: resourceIds } }] };
    const requests = await ResourceRequest.find(filter).populate('resource', 'title category donor').populate('requesterId', 'fullName email').sort({ createdAt: -1 });
    res.json({ requests: requests.map(r => ({ ...r.toObject(), id: r._id.toString(), resourceTitle: r.resource?.title || 'Deleted resource', requestDate: r.createdAt.toISOString().slice(0, 10) })) });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Declined', 'Completed'].includes(status)) return res.status(400).json({ message: 'Invalid request status' });
    const request = await ResourceRequest.findById(req.params.id).populate('resource');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.resource.donorId.toString() !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Only the donor can manage this request' });
    request.status = status;
    await request.save();
    if (status === 'Approved') {
      request.resource.status = 'Claimed';
      await request.resource.save();
      await Transaction.create({ resource: request.resource._id, donor: request.resource.donor, recipient: request.requestedBy, request: request._id, status: 'In Transit' });
    }
    if (status === 'Completed') {
      request.resource.status = 'Completed';
      await request.resource.save();
      await Transaction.findOneAndUpdate({ request: request._id }, { status: 'Completed' });
    }
    res.json({ message: `Request ${status.toLowerCase()}`, request });
  } catch (error) { next(error); }
  if (!request.resource) {
  return res.status(404).json({
    message: 'The associated resource no longer exists'
  });
}

if (request.status !== 'Pending') {
  if (!(status === 'Completed' && request.status === 'Approved')) {
    return res.status(400).json({
      message: 'This request has already been processed'
    });
  }
}

if (status === 'Approved' && request.resource.status !== 'Available') {
  return res.status(400).json({
    message: 'This resource is no longer available'
  });
}
});
export default router;
