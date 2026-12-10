import { Router } from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import Resource from '../models/Resource.js';
import ResourceRequest from '../models/ResourceRequest.js';
import AdminAuditLog from '../models/AdminAuditLog.js';

const router = Router();
const allowedRoles = ['user', 'donor', 'receiver', 'volunteer', 'ngo', 'admin'];
const allowedResourceStatuses = ['Available', 'Pending', 'Claimed', 'Completed', 'Unavailable'];

router.use(protect, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  if (req.user.isActive === false) return res.status(403).json({ message: 'This account is inactive' });
  next();
});

const logAction = async (admin, action, targetType, targetId, details = {}) => {
  await AdminAuditLog.create({
    adminId: admin._id,
    adminName: admin.fullName,
    action,
    targetType,
    targetId: String(targetId),
    details
  });
};

router.get('/overview', async (req, res, next) => {
  try {
    const [totalUsers, totalResources, pendingRequests, completedRequests, users, resources, logs] = await Promise.all([
      User.countDocuments(),
      Resource.countDocuments(),
      ResourceRequest.countDocuments({ status: 'Pending' }),
      ResourceRequest.countDocuments({ status: 'Completed' }),
      User.find().select('fullName email role isActive createdAt').sort({ createdAt: -1 }).limit(100),
      Resource.find().select('title category quantity location status donor createdAt').sort({ createdAt: -1 }).limit(100),
      AdminAuditLog.find().sort({ createdAt: -1 }).limit(20)
    ]);
    res.json({
      stats: { totalUsers, totalResources, pendingRequests, completedRequests },
      users,
      resources,
      logs
    });
  } catch (error) { next(error); }
});

router.patch('/users/:id/role', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user id' });
    const { role } = req.body;
    if (!allowedRoles.includes(role)) return res.status(400).json({ message: 'Invalid role' });
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'You cannot change your own role' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const previousRole = user.role;
    user.role = role;
    await user.save();
    await logAction(req.user, 'USER_ROLE_CHANGED', 'User', user._id, { email: user.email, from: previousRole, to: role });
    res.json({ message: 'User role updated', user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isActive: user.isActive } });
  } catch (error) { next(error); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user id' });
    if (req.params.id === req.user.id) return res.status(400).json({ message: 'You cannot deactivate your own account' });
    if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be true or false' });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isActive = req.body.isActive;
    await user.save();
    await logAction(req.user, req.body.isActive ? 'USER_REACTIVATED' : 'USER_DEACTIVATED', 'User', user._id, { email: user.email });
    res.json({ message: req.body.isActive ? 'User reactivated' : 'User deactivated', user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, isActive: user.isActive } });
  } catch (error) { next(error); }
});

router.patch('/resources/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid resource id' });
    const { status } = req.body;
    if (!allowedResourceStatuses.includes(status)) return res.status(400).json({ message: 'Invalid resource status' });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    const previousStatus = resource.status;
    resource.status = status;
    await resource.save();
    await logAction(req.user, 'RESOURCE_STATUS_CHANGED', 'Resource', resource._id, { title: resource.title, from: previousStatus, to: status });
    res.json({ message: 'Resource status updated', resource });
  } catch (error) { next(error); }
});

router.get('/logs', async (req, res, next) => {
  try {
    const logs = await AdminAuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ logs });
  } catch (error) { next(error); }
});

export default router;
