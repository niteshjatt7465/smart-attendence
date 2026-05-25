import User from '../models/User.js';

/**
 * Creates admin from env on startup (no public seed endpoint).
 * Set ADMIN_EMAIL and ADMIN_PASSWORD on Render / local .env
 */
export async function ensureAdminUser() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || 'Administrator';

  if (!email || !password) {
    console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set — admin auto-setup skipped');
    return;
  }

  let existing = await User.findOne({ email });

  if (!existing) {
    await User.create({ name, email, password, role: 'admin' });
    console.log(`Admin account created: ${email}`);
    return;
  }

  existing.role = 'admin';
  existing.password = password;
  await existing.save();
  console.log(`Admin account synced: ${email}`);
}
