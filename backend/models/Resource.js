import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['Food & Agriculture', 'Furniture', 'Electronics', 'Clothing', 'Other'] },
  quantity: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  image: { type: String, default: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500' },
  donor: { type: String, required: true },
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Available', 'Pending', 'Claimed', 'Completed', 'Unavailable'], default: 'Available' }
}, { timestamps: true });

resourceSchema.index({ title: 'text', description: 'text', location: 'text' });
export default mongoose.model('Resource', resourceSchema);
