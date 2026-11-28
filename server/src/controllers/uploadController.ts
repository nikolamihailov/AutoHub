import { Router } from 'express';
import multer from 'multer';
import { isAuthenticated } from '../middlewares/isAuthenticated';
import { Role } from '../models/User.model';
import { IMAGE_FOLDERS, ImageFolder, uploadImage } from '../utils/blob';

export const uploadController = Router();

// Vercel functions reject request bodies over 4.5MB, so stay below that.
// The client compresses before uploading, so real uploads are far smaller.
const MAX_BYTES = 4 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

uploadController.post('/', isAuthenticated, (req: any, res) => {
  upload.single('image')(req, res, async (err: any) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'File size too large! File must be below 4MB!' : err.message;
      return res.status(400).json({ errors: [message] });
    }

    const folder = req.query.folder as ImageFolder;
    if (!IMAGE_FOLDERS.includes(folder)) {
      return res.status(400).json({ errors: ['Invalid upload folder'] });
    }
    if (folder === 'categories' && req.user?.data?.user?.role !== Role.ADMIN) {
      return res.status(401).json({ unauthorized: 'You have no power here!' });
    }
    if (!req.file) {
      return res.status(400).json({ errors: ['An image file is required'] });
    }

    try {
      const url = await uploadImage(req.file.buffer, folder);
      res.status(201).json({ url });
    } catch (error: any) {
      console.error('Upload failed', error);
      res.status(400).json({ errors: ['Could not process image. Is it a valid image file?'] });
    }
  });
});
