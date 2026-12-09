import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  resource: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource', required: true },
  donor: { type: String, required: true },
  recipient: { type: String, required: true },
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'ResourceRequest' },
  status: { type: String, enum: ['In Transit', 'Completed'], default: 'In Transit' }
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);
