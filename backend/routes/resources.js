import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Resource from '../models/Resource.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) return cb(null, true);
    cb(new Error('Please upload a JPG, PNG, WEBP or GIF image'));
  }
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const serialize = r => ({ ...r.toObject(), id: r._id.toString(), donor: r.donor });

const uploadToCloudinary = file => new Promise((resolve, reject) => {
  const stream = cloudinary.uploader.upload_stream(
    { folder: 'resource-rescue/resources', resource_type: 'image' },
    (error, result) => error ? reject(error) : resolve(result)
  );
  stream.end(file.buffer);
});

router.get('/', async (req, res, next) => {
  try {
    const { search = '', category, status } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (status) filter.status = status;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } }
    ];
    const resources = await Resource.find(filter).populate('donorId', 'fullName').sort({ createdAt: -1 });
    res.json({ resources: resources.map(serialize), count: resources.length });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid resource id' });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json({ resource: serialize(resource) });
  } catch (error) { next(error); }
});

router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    if (!['donor', 'ngo', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Only donors, NGOs and admins can post resources' });
    }
    const { title, category, quantity, location, description = '' } = req.body;
    if (!title || !category || !quantity || !location) {
      return res.status(400).json({ message: 'Title, category, quantity and location are required' });
    }

    let image = '';
    if (req.file) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        return res.status(503).json({ message: 'Image uploads are not configured yet. Add Cloudinary credentials to the backend environment.' });
      }
      const uploaded = await uploadToCloudinary(req.file);
      image = uploaded.secure_url;
    }

    const resource = await Resource.create({
      title, category, quantity, location, description, image,
      donor: req.user.fullName, donorId: req.user._id
    });
    res.status(201).json({ message: 'Resource listed successfully', resource: serialize(resource) });
  } catch (error) { next(error); }
});

router.patch('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid resource id' });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot edit this listing' });
    }
    const allowed = ['title', 'category', 'quantity', 'location', 'description', 'status'];
    allowed.forEach(key => { if (req.body[key] !== undefined) resource[key] = req.body[key]; });
    await resource.save();
    res.json({ message: 'Resource updated', resource: serialize(resource) });
  } catch (error) { next(error); }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid resource id' });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    if (resource.donorId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot delete this listing' });
    }
    await resource.deleteOne();
    res.json({ message: 'Resource deleted' });
  } catch (error) { next(error); }
});

export default router;
