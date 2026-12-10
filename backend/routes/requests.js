import { Router } from 'express';
import mongoose from 'mongoose';
import Resource from '../models/Resource.js';
import ResourceRequest from '../models/ResourceRequest.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const serializeRequest = request => ({
  ...request.toObject(),
  id: request._id.toString(),
  resourceTitle: request.resource?.title || 'Deleted resource',
  requestDate: request.createdAt?.toISOString().slice(0, 10) || ''
});

router.post('/', async (req, res, next) => {
  try {
    if (req.user.role !== 'receiver') {
      return res.status(403).json({ message: 'Only receivers can request resources' });
    }
    const { resourceId, notes = '' } = req.body;
    if (!mongoose.isValidObjectId(resourceId)) {
      return res.status(400).json({ message: 'A valid resourceId is required' });
    }
    const resource = await Resource.findById(resourceId);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.status !== 'Available') {
      return res.status(400).json({ message: 'This resource is not available' });
    }
    if (resource.donorId.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot request your own resource' });
    }
    const existing = await ResourceRequest.findOne({
      resource: resourceId,
      requesterId: req.user._id,
      status: { $in: ['Pending', 'Approved'] }
    });
    if (existing) {
      return res.status(409).json({ message: 'You already have an active request for this resource' });
    }
    const request = await ResourceRequest.create({
      resource: resource._id,
      requestedBy: req.user.fullName,
      requesterId: req.user._id,
      notes: String(notes).trim()
    });
    await request.populate('resource', 'title category donor image status location');
    res.status(201).json({ message: 'Request submitted successfully', request: serializeRequest(request) });
  } catch (error) { next(error); }
});

router.get('/', async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'admin') {
      filter = {};
    } else if (['donor', 'ngo'].includes(req.user.role)) {
      const owned = await Resource.find({ donorId: req.user._id }).distinct('_id');
      filter = { $or: [{ requesterId: req.user._id }, { resource: { $in: owned } }] };
    } else {
      filter = { requesterId: req.user._id };
    }
    const requests = await ResourceRequest.find(filter)
      .populate('resource', 'title category donor image status location')
      .populate('requesterId', 'fullName email')
      .sort({ createdAt: -1 });
    res.json({ requests: requests.map(serializeRequest) });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request id' });
    }
    const { status } = req.body;
    if (!['Approved', 'Declined', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid request status' });
    }
    const request = await ResourceRequest.findById(req.params.id).populate('resource');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (!request.resource) {
      return res.status(404).json({ message: 'The associated resource no longer exists' });
    }

    const isAdmin = req.user.role === 'admin';
    const isDonor = request.resource.donorId.toString() === req.user.id;
    if (!isAdmin && !isDonor) {
      return res.status(403).json({ message: 'Only the resource donor or an admin can manage this request' });
    }

    if (status === 'Completed') {
      if (request.status !== 'Approved') {
        return res.status(400).json({ message: 'Only approved requests can be completed' });
      }
      request.status = 'Completed';
      request.resource.status = 'Completed';
      await request.resource.save();
      await request.save();
      await Transaction.findOneAndUpdate(
        { request: request._id },
        { status: 'Completed' },
        { new: true }
      );
    } else {
      if (request.status !== 'Pending') {
        return res.status(400).json({ message: 'This request has already been processed' });
      }
      if (status === 'Approved' && request.resource.status !== 'Available') {
        return res.status(409).json({ message: 'This resource is no longer available' });
      }
      request.status = status;
      await request.save();

      if (status === 'Approved') {
        request.resource.status = 'Claimed';
        await request.resource.save();
        // A resource can be accepted by only one receiver. Close competing
        // pending requests so they do not remain stuck in Pending forever.
        await ResourceRequest.updateMany(
          { resource: request.resource._id, _id: { $ne: request._id }, status: 'Pending' },
          { $set: { status: 'Declined' } }
        );
        await Transaction.create({
          resource: request.resource._id,
          donor: request.resource.donor,
          recipient: request.requestedBy,
          request: request._id,
          status: 'In Transit'
        });
      }
    }

    await request.populate('requesterId', 'fullName email');
    await request.populate('resource', 'title category donor image status location');
    res.json({ message: `Request ${status.toLowerCase()} successfully`, request: serializeRequest(request) });
  } catch (error) { next(error); }
});

export default router;
