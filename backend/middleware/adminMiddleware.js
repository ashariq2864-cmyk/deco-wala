exports.adminOnly = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'];
  const expectedKey = process.env.ADMIN_SECRET || 'decowala-admin-2026';
  if ((req.auth && req.auth.role === 'ADMIN') || (adminKey && adminKey === expectedKey)) {
    return next();
  }
  return res.status(403).json({ success: false, error: 'Admin privileges required' });
};
