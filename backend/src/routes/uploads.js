import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { upload, fileToUrl } from '../middleware/upload.js';

const router = Router();

router.post('/', authRequired, upload.array('files', 8), (req, res) => {
  const files = (req.files || []).map(f => ({ filename: f.filename, url: fileToUrl(f.filename) }));
  res.json({ files });
});

router.post('/single', authRequired, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file' });
  res.json({ file: { filename: req.file.filename, url: fileToUrl(req.file.filename) } });
});

export default router;
