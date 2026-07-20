<<<<<<< HEAD
export const errorHandler = (err, req, res, next) => {
    console.error('एरर:', err.message);
  
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
  
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'अवैध ID फॉरमॅट' });
    }
  
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'फाईल 5MB पेक्षा मोठी नाही' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
  
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'सर्व्हर एरर'
    });
=======
export const errorHandler = (err, req, res, next) => {
    console.error('एरर:', err.message);
  
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
  
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'अवैध ID फॉरमॅट' });
    }
  
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'फाईल 5MB पेक्षा मोठी नाही' });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
  
    res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'सर्व्हर एरर'
    });
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
  };