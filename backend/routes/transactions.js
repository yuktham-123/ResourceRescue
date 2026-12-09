import { Router } from 'express';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { $or: [{ donor: req.user.fullName }, { recipient: req.user.fullName }] };
    const transactions = await Transaction.find(filter).populate('resource', 'title').sort({ createdAt: -1 });
    res.json({ transactions: transactions.map(t => ({ ...t.toObject(), id: t._id.toString(), resourceTitle: t.resource?.title || 'Deleted resource', date: t.createdAt.toISOString().slice(0, 10) })) });
  } catch (error) { next(error); }
});
export default router;
