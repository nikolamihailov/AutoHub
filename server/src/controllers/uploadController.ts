import { Router } from 'express';
import { isAuthenticated } from '../middlewares/isAuthenticated';
import { Role } from '../models/User.model';
import { IMAGE_FOLDERS, ImageFolder, MAX_IMAGE_BYTES, isWebp, uploadWebp } from '../utils/blob';

export const uploadController = Router();

// Uploads arrive as JSON { data: <base64 WebP> }. Vercel Services rejects raw
// binary bodies over ~1MB before they reach the function, while text bodies up
// to the 4.5MB limit pass. The app-level JSON parser allows 3mb (2MB + base64).
uploadController.post('/', isAuthenticated, async (req: any, res) => {
  const folder = req.query.folder as ImageFolder;
  if (!IMAGE_FOLDERS.includes(folder)) {
    return res.status(400).json({ errors: ['Invalid upload folder'] });
  }
  if (folder === 'categories' && req.user?.data?.user?.role !== Role.ADMIN) {
    return res.status(401).json({ unauthorized: 'You have no power here!' });
  }

  const data = req.body?.data;
  if (typeof data !== 'string' || !data) {
    return res.status(400).json({ errors: ['An image is required'] });
  }

  const image = Buffer.from(data, 'base64');
  if (image.length > MAX_IMAGE_BYTES) {
    return res.status(400).json({ errors: ['File size too large! Image must be below 2MB!'] });
  }
  if (!isWebp(image)) {
    return res.status(400).json({ errors: ['Image must be a WebP file'] });
  }

  try {
    const url = await uploadWebp(image, folder);
    res.status(201).json({ url });
  } catch (error) {
    console.error('Upload failed', error);
    res.status(500).json({ errors: ['Could not store the image, please try again'] });
  }
});
