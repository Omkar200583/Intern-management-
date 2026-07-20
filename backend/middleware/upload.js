<<<<<<< HEAD
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// इंटर्न फोटो अपलोड (आधीचंच)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `intern-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('फक्त इमेज फाईल्स अपलोड करा (JPG, PNG, GIF, WEBP)'), false);
};

export const upload = multer({
  storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 }
});

// ✅ नवीन: प्रोजेक्ट रिपो फाईल अपलोड (zip, pdf, doc, ppt, xls वगैरे)
const repoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `repo-${uniqueSuffix}${ext}`);
  }
});

const repoFileFilter = (req, file, cb) => {
  const allowed = ['.zip', '.rar', '.7z', '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('फक्त ZIP, PDF, DOC, PPT, XLS फाईल्स अपलोड करा'), false);
};

export const uploadRepo = multer({
  storage: repoStorage, fileFilter: repoFileFilter, limits: { fileSize: 20 * 1024 * 1024 } // 20MB
=======
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// इंटर्न फोटो अपलोड (आधीचंच)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `intern-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('फक्त इमेज फाईल्स अपलोड करा (JPG, PNG, GIF, WEBP)'), false);
};

export const upload = multer({
  storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 }
});

// ✅ नवीन: प्रोजेक्ट रिपो फाईल अपलोड (zip, pdf, doc, ppt, xls वगैरे)
const repoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `repo-${uniqueSuffix}${ext}`);
  }
});

const repoFileFilter = (req, file, cb) => {
  const allowed = ['.zip', '.rar', '.7z', '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) cb(null, true);
  else cb(new Error('फक्त ZIP, PDF, DOC, PPT, XLS फाईल्स अपलोड करा'), false);
};

export const uploadRepo = multer({
  storage: repoStorage, fileFilter: repoFileFilter, limits: { fileSize: 20 * 1024 * 1024 } // 20MB
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
});