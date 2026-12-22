import { db } from '../store/index.js';

export async function notify(userIds, n) {
  const at = new Date().toISOString();
  await Promise.all([...new Set(userIds)].filter(Boolean).map((userId) =>
    db.insert('notifications', { userId, title: n.title, body: n.body, kind: n.kind, link: n.link || null, read: false, at })));
}
