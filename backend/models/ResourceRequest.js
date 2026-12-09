import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema({
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  requestedBy: { type: String, required: true },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Pending', 'Approved', 'Declined', 'Completed'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('ResourceRequest', requestSchema);
