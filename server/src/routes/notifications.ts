import { Router } from 'express';
import { getState, persistState } from '../db/index.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const notifications = state.notifications
    .filter((n) => n.userId === req.user!.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return res.json({ notifications, unreadCount });
});

router.patch('/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  const notif = state.notifications.find(
    (n) => n.id === req.params.id && n.userId === req.user!.id
  );
  if (!notif) return res.status(404).json({ error: 'Notification not found.' });
  notif.isRead = true;
  persistState(state);
  return res.json({ notification: notif });
});

router.post('/mark-all-read', requireAuth, (req: AuthenticatedRequest, res) => {
  const state = getState();
  for (const n of state.notifications) {
    if (n.userId === req.user!.id) n.isRead = true;
  }
  persistState(state);
  return res.json({ success: true });
});

export default router;
