import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import Resource from '../models/Resource.js';
import ResourceRequest from '../models/ResourceRequest.js';
import Transaction from '../models/Transaction.js';
import User from '../models/User.js';
const router = Router();
router.get('/stats', protect, async (req, res, next) => {
  try {
    const [activeListings, claimRequests, savedItems, totalUsers, completedTransactions, resources, pendingRequests] = await Promise.all([
      Resource.countDocuments({ donorId: req.user._id, status: 'Available' }),
      ResourceRequest.countDocuments({ requesterId: req.user._id, status: 'Pending' }),
      Promise.resolve(0), User.countDocuments(), Transaction.countDocuments({ status: 'Completed' }),
      Resource.countDocuments(), ResourceRequest.countDocuments({ status: 'Pending' })
    ]);
    res.json({ stats: { activeListings, claimRequests, savedItems, totalUsers, completedTransactions, totalResources: resources, pendingRequests } });
  } catch (error) { next(error); }
});
router.get('/impact', async (req, res, next) => {
  try {
    const [completed, total] = await Promise.all([Transaction.countDocuments({ status: 'Completed' }), Resource.countDocuments()]);
    const wasteDivertedKg = completed * 10;
    res.json({ impact: { wasteDivertedKg, itemsShared: completed, co2SavedKg: Math.round(wasteDivertedKg * 1.96), totalResources: total, completedTransactions: completed } });
  } catch (error) { next(error); }
});
router.get('/admin', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
    const [totalUsers, totalResources, pendingRequests, flaggedItems] = await Promise.all([User.countDocuments(), Resource.countDocuments(), ResourceRequest.countDocuments({ status: 'Pending' }), Resource.countDocuments({ status: 'Unavailable' })]);
    res.json({ stats: { totalUsers, totalResources, pendingRequests, flaggedItems, systemHealth: 100 } });
  } catch (error) { next(error); }
});
export default router;
