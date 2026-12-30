import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { MongoClient } from 'mongodb';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const IS_DEV_VITE = process.env.SERVE_DEV_VITE === 'true';

const MONGODB_URI = typeof process.env.MONGODB_URI === 'string' ? process.env.MONGODB_URI.trim() : '';
const MONGODB_DB_NAME =
  typeof process.env.MONGODB_DB_NAME === 'string' && process.env.MONGODB_DB_NAME.trim().length > 0
    ? process.env.MONGODB_DB_NAME.trim()
    : 'demon_clan_titans';

const DATA_DIR = path.resolve(__dirname, 'data');
const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');
const ADMIN_AUTH_FILE = path.join(DATA_DIR, 'admin.json');
const SITE_CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const PUBLIC_DIR = path.resolve(__dirname, 'public');
const DIST_DIR = path.resolve(__dirname, 'dist');

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const ALLOWED_ROLES = new Set([
  'Assault',
  'Sniper',
  'Support',
  'Strategist',
  'Scout',
  'Flex',
]);
const ALLOWED_STATUSES = new Set(['pending', 'approved', 'waitlisted']);

let mongoClient = null;
let mongoDb = null;

const DEFAULT_SITE_CONTENT = {
  leaders: [
    {
      id: 'leader-1',
      name: 'Kaelen Veyra',
      callsign: 'DCT·APEX',
      role: 'Founder & Clan Commander',
      division: 'Executive Leadership',
      bio: 'Directs roster strategy, tournament entry calendars, and long-term clan partnerships across regional brackets.',
      image: '/src/assets/images/admin_commander_1798622020435.jpg',
      whatsapp: '+94 77 000 0001',
    },
    {
      id: 'leader-2',
      name: 'Soren Malick',
      callsign: 'DCT·VECTOR',
      role: 'Head Strategist & IGL',
      division: 'Tactical Coaching',
      bio: 'Leads map review sessions, scrimmage debriefs, and structured callout protocols for active competitive squads.',
      image: '/src/assets/images/admin_strategist_1798622018149.jpg',
      whatsapp: '+94 77 000 0002',
    },
    {
      id: 'leader-3',
      name: 'Mina Takahashi',
      callsign: 'DCT·CIPHER',
      role: 'Operations Admin',
      division: 'Match Scheduling',
      bio: 'Coordinates bracket logistics, player verification checks, and communication channels for every official event.',
      image: '/src/assets/images/admin_operations_1798622020877.jpg',
      whatsapp: '+94 77 000 0003',
    },
    {
      id: 'leader-4',
      name: 'Devon Hart',
      callsign: 'DCT·PULSE',
      role: 'Recruitment Manager',
      division: 'Talent Scouting',
      bio: 'Evaluates new applicant registrations, conducts trial matches, and guides incoming recruits through squad onboarding.',
      image: '/src/assets/images/admin_recruiter_1798622020162.jpg',
      whatsapp: '+94 77 000 0004',
    },
  ],
  groupAdmins: Array.from({ length: 12 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return {
      id: `admin-${num}`,
      name: `Group Admin ${num}`,
      role:
        idx === 0
          ? 'Main Group Owner'
          : idx === 1
            ? 'Co-Owner'
            : idx < 6
              ? 'Squad Admin'
              : 'Community Moderator',
      whatsapp: `+94 77 000 ${String(1001 + idx).padStart(4, '0')}`,
    };
  }),
  projects: Array.from({ length: 12 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const names = [
      'DCT Arena Hub',
      'Titan Scrim Manager',
      'Clan Bracket Tracker',
      'Squad Roster Sync',
      'Match Replay Vault',
      'Titans Storefront',
      'Tournament Alert Bot',
      'Player Stats Board',
      'Voice Relay System',
      'Highlight Clip Studio',
      'Clan Merch Catalog',
      'Recruitment Gateway',
    ];
    const categories = [
      'Web Platform',
      'Esports Tool',
      'Tournament',
      'Community',
      'Media Hub',
      'Commerce',
      'Automation',
      'Analytics',
      'Comms',
      'Video',
      'Brand',
      'Onboarding',
    ];
    return {
      id: `project-${num}`,
      name: names[idx],
      category: categories[idx],
      owner: `Group Admin ${num}`,
      description: `Official DEMON CLAN TITANS initiative #${num} — update logo URL (Catbox supported) and live project link from the Admin Portal.`,
      logo: '',
      link: 'https://github.com',
    };
  }),
};

// Local JSON helpers (automatic fallback when MONGODB_URI is not set)
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function atomicWriteJson(filePath, payload) {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, filePath);
}

function readLocalJson(filePath, fallback) {
  ensureDataDir();
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

// Initialize MongoDB if MONGODB_URI is provided
async function initStorage() {
  if (!MONGODB_URI) {
    ensureDataDir();
    console.log('Storage mode: local JSON file store (set MONGODB_URI to enable MongoDB).');
    return;
  }

  try {
    mongoClient = new MongoClient(MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 6000,
    });
    await mongoClient.connect();
    mongoDb = mongoClient.db(MONGODB_DB_NAME);

    // Ensure unique indexes to prevent duplicate registrations under concurrency
    const regsCol = mongoDb.collection('registrations');
    await Promise.all([
      regsCol.createIndex({ id: 1 }, { unique: true }),
      regsCol.createIndex({ usernameLower: 1 }, { unique: true }),
      regsCol.createIndex({ emailLower: 1 }, { unique: true }),
      regsCol.createIndex({ createdAt: -1 }),
    ]);

    console.log(`Storage mode: MongoDB connected (database: ${MONGODB_DB_NAME}).`);
  } catch (err) {
    // Do not leak connection URI in logs
    console.error('MongoDB connection failed; falling back to local JSON store:', err.message);
    mongoClient = null;
    mongoDb = null;
    ensureDataDir();
  }
}

function normalizeRegistrationDoc(doc) {
  return {
    id: String(doc.id),
    username: String(doc.username),
    fullName: String(doc.fullName),
    email: String(doc.email),
    whatsapp: String(doc.whatsapp),
    role: String(doc.role || 'Flex'),
    status: ALLOWED_STATUSES.has(doc.status) ? doc.status : 'pending',
    createdAt: String(doc.createdAt),
    ...(doc.updatedAt ? { updatedAt: String(doc.updatedAt) } : {}),
  };
}

// Unified Storage Adapter (MongoDB with local JSON fallback)
async function getAllRegistrations() {
  if (mongoDb) {
    const docs = await mongoDb
      .collection('registrations')
      .find({}, { projection: { _id: 0, usernameLower: 0, emailLower: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map(normalizeRegistrationDoc);
  }
  const parsed = readLocalJson(REGISTRATIONS_FILE, []);
  return Array.isArray(parsed) ? parsed : [];
}

async function getRegistrationStats() {
  if (mongoDb) {
    const col = mongoDb.collection('registrations');
    const [totalRegistered, approvedCount, pendingCount] = await Promise.all([
      col.countDocuments({}),
      col.countDocuments({ status: 'approved' }),
      col.countDocuments({ status: 'pending' }),
    ]);
    return { totalRegistered, approvedCount, pendingCount };
  }
  const list = await getAllRegistrations();
  return {
    totalRegistered: list.length,
    approvedCount: list.filter((item) => item.status === 'approved').length,
    pendingCount: list.filter((item) => item.status === 'pending').length,
  };
}

async function createRegistrationRecord(record) {
  const lowerUser = record.username.toLowerCase();
  const lowerEmail = record.email.toLowerCase();

  if (mongoDb) {
    const col = mongoDb.collection('registrations');
    const existing = await col.findOne(
      { $or: [{ usernameLower: lowerUser }, { emailLower: lowerEmail }] },
      { projection: { usernameLower: 1, emailLower: 1 } }
    );
    if (existing) {
      if (existing.usernameLower === lowerUser) {
        return { conflict: 'username' };
      }
      return { conflict: 'email' };
    }
    try {
      await col.insertOne({
        ...record,
        usernameLower: lowerUser,
        emailLower: lowerEmail,
      });
      return { created: record };
    } catch (err) {
      if (err && err.code === 11000) {
        const keyPattern = err.keyPattern || {};
        if (keyPattern.usernameLower) return { conflict: 'username' };
        return { conflict: 'email' };
      }
      throw err;
    }
  }

  const registrations = await getAllRegistrations();
  if (
    registrations.some(
      (entry) => typeof entry.username === 'string' && entry.username.toLowerCase() === lowerUser
    )
  ) {
    return { conflict: 'username' };
  }
  if (
    registrations.some(
      (entry) => typeof entry.email === 'string' && entry.email.toLowerCase() === lowerEmail
    )
  ) {
    return { conflict: 'email' };
  }
  registrations.unshift(record);
  atomicWriteJson(REGISTRATIONS_FILE, registrations);
  return { created: record };
}

async function updateRegistrationStatus(id, nextStatus) {
  const safeId = String(id);
  const updatedAt = new Date().toISOString();

  if (mongoDb) {
    const result = await mongoDb.collection('registrations').findOneAndUpdate(
      { id: safeId },
      { $set: { status: nextStatus, updatedAt } },
      { returnDocument: 'after', projection: { _id: 0, usernameLower: 0, emailLower: 0 } }
    );
    if (!result) return null;
    return normalizeRegistrationDoc(result);
  }

  const registrations = await getAllRegistrations();
  const index = registrations.findIndex((item) => item.id === safeId);
  if (index === -1) return null;
  registrations[index] = {
    ...registrations[index],
    status: nextStatus,
    updatedAt,
  };
  atomicWriteJson(REGISTRATIONS_FILE, registrations);
  return registrations[index];
}

async function deleteRegistrationById(id) {
  const safeId = String(id);
  if (mongoDb) {
    const result = await mongoDb.collection('registrations').deleteOne({ id: safeId });
    return result.deletedCount > 0;
  }
  const registrations = await getAllRegistrations();
  const nextList = registrations.filter((item) => item.id !== safeId);
  if (nextList.length === registrations.length) return false;
  atomicWriteJson(REGISTRATIONS_FILE, nextList);
  return true;
}

async function getSiteContent() {
  let stored = null;
  if (mongoDb) {
    stored = await mongoDb
      .collection('site_content')
      .findOne({ _id: 'main' }, { projection: { _id: 0 } });
  } else {
    stored = readLocalJson(SITE_CONTENT_FILE, null);
  }
  if (!stored || typeof stored !== 'object') {
    return DEFAULT_SITE_CONTENT;
  }
  return {
    leaders:
      Array.isArray(stored.leaders) && stored.leaders.length > 0
        ? stored.leaders
        : DEFAULT_SITE_CONTENT.leaders,
    groupAdmins:
      Array.isArray(stored.groupAdmins) && stored.groupAdmins.length > 0
        ? stored.groupAdmins
        : DEFAULT_SITE_CONTENT.groupAdmins,
    projects:
      Array.isArray(stored.projects) && stored.projects.length > 0
        ? stored.projects
        : DEFAULT_SITE_CONTENT.projects,
  };
}

async function saveSiteContent(nextContent) {
  if (mongoDb) {
    await mongoDb.collection('site_content').updateOne(
      { _id: 'main' },
      {
        $set: {
          leaders: nextContent.leaders,
          groupAdmins: nextContent.groupAdmins,
          projects: nextContent.projects,
          updatedAt: new Date().toISOString(),
        },
      },
      { upsert: true }
    );
    return nextContent;
  }
  atomicWriteJson(SITE_CONTENT_FILE, nextContent);
  return nextContent;
}

async function getAdminRecord() {
  let parsed = null;
  if (mongoDb) {
    parsed = await mongoDb
      .collection('admin_auth')
      .findOne({ _id: 'primary' }, { projection: { _id: 0 } });
  } else {
    parsed = readLocalJson(ADMIN_AUTH_FILE, null);
  }
  if (parsed && typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
    return parsed;
  }
  return null;
}

async function saveAdminRecord(record) {
  if (mongoDb) {
    await mongoDb.collection('admin_auth').updateOne(
      { _id: 'primary' },
      {
        $set: {
          salt: record.salt,
          hash: record.hash,
          createdAt: record.createdAt,
        },
      },
      { upsert: true }
    );
    return;
  }
  atomicWriteJson(ADMIN_AUTH_FILE, record);
}

// Security helpers
function hashPasscode(passcode, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifySecretEqual(inputA, inputB) {
  const bufA = Buffer.from(String(inputA));
  const bufB = Buffer.from(String(inputB));
  if (bufA.length !== bufB.length) {
    const padded = Buffer.alloc(bufB.length);
    crypto.timingSafeEqual(padded, bufB);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasscodeAgainstRecord(passcode, record) {
  if (!record || typeof record.salt !== 'string' || typeof record.hash !== 'string') {
    return false;
  }
  const derived = crypto.scryptSync(passcode, record.salt, 64).toString('hex');
  return verifySecretEqual(derived, record.hash);
}

function getEnvAdminPasscode() {
  const value = process.env.ADMIN_PASSCODE;
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : '';
}

async function getAdminStatus() {
  if (getEnvAdminPasscode()) {
    return { configured: true, source: 'env' };
  }
  const record = await getAdminRecord();
  if (record) {
    return { configured: true, source: 'claimed' };
  }
  return { configured: false, source: 'unclaimed' };
}

function signSessionToken() {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
    jti: crypto.randomBytes(8).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!verifySecretEqual(signature, expectedSig)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!decoded || decoded.role !== 'admin' || typeof decoded.exp !== 'number') {
      return false;
    }
    return Date.now() < decoded.exp;
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = authHeader.slice(7).trim();
  if (!verifySessionToken(token)) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
  return next();
}

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now - entry.start > windowMs) {
        hits.delete(key);
      }
    }
  }, windowMs);
  if (typeof timer.unref === 'function') {
    timer.unref();
  }

  return (req, res, next) => {
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = hits.get(key);
    if (!record || now - record.start > windowMs) {
      hits.set(key, { start: now, count: 1 });
      return next();
    }
    if (record.count >= max) {
      return res.status(429).json({ error: message });
    }
    record.count += 1;
    return next();
  };
}

function sanitizeText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeUrl(value, { allowLocalAsset = false } = {}) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';
  if (allowLocalAsset && /^\/src\/assets\/[A-Za-z0-9._/-]+$/.test(raw)) {
    return raw;
  }
  if (raw.length > 500) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.toString();
  } catch {
    return '';
  }
}

function sanitizePhone(value) {
  const raw = sanitizeText(value, 28);
  if (!raw) return '';
  return /^\+?[\d\s()-]{5,28}$/.test(raw) ? raw : '';
}

function escapeCsvCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const registrationLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many registration requests from this connection. Please try again in 15 minutes.',
});

const adminAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 12,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch((err) => {
      console.error('Route error:', err.message);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Internal server error.' });
      }
    });
  };
}

async function startServer() {
  await initStorage();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '128kb' }));

  app.use((err, req, res, next) => {
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    return next(err);
  });

  // Render.com Health Check Endpoint (safe storage indicator, no secrets)
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'demon-clan-titans',
      storage: mongoDb ? 'mongodb' : 'local-file',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  // Public aggregate stats
  app.get(
    '/api/stats',
    asyncRoute(async (req, res) => {
      const [stats, content] = await Promise.all([getRegistrationStats(), getSiteContent()]);
      res.json({
        ...stats,
        groupAdminCount: content.groupAdmins.length,
        projectCount: content.projects.length,
        season: 2026,
      });
    })
  );

  // Public Editable Site Content
  app.get(
    '/api/content',
    asyncRoute(async (req, res) => {
      const content = await getSiteContent();
      res.json(content);
    })
  );

  // Protected Admin Endpoint to update Leaders (Catbox URLs), 12 Group Admins, and 12 Projects
  app.put(
    '/api/content',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ error: 'Invalid content payload.' });
      }

      const current = await getSiteContent();

      const leadersInput = Array.isArray(body.leaders) ? body.leaders.slice(0, 12) : current.leaders;
      const groupAdminsInput = Array.isArray(body.groupAdmins)
        ? body.groupAdmins.slice(0, 30)
        : current.groupAdmins;
      const projectsInput = Array.isArray(body.projects)
        ? body.projects.slice(0, 30)
        : current.projects;

      const sanitizedLeaders = leadersInput.map((item, idx) => ({
        id: sanitizeText(item?.id, 32) || `leader-${idx + 1}`,
        name: sanitizeText(item?.name, 80) || `Leader ${idx + 1}`,
        callsign: sanitizeText(item?.callsign, 32) || `DCT·${idx + 1}`,
        role: sanitizeText(item?.role, 80) || 'Clan Leader',
        division: sanitizeText(item?.division, 80) || 'Leadership',
        bio: sanitizeText(item?.bio, 260),
        image: sanitizeUrl(item?.image, { allowLocalAsset: true }),
        whatsapp: sanitizePhone(item?.whatsapp),
      }));

      const sanitizedGroupAdmins = groupAdminsInput.map((item, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        return {
          id: sanitizeText(item?.id, 32) || `admin-${num}`,
          name: sanitizeText(item?.name, 80) || `Group Admin ${num}`,
          role: sanitizeText(item?.role, 60) || 'Group Admin',
          whatsapp: sanitizePhone(item?.whatsapp),
        };
      });

      const sanitizedProjects = projectsInput.map((item, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        return {
          id: sanitizeText(item?.id, 32) || `project-${num}`,
          name: sanitizeText(item?.name, 80) || `Project ${num}`,
          category: sanitizeText(item?.category, 48) || 'Clan Project',
          owner: sanitizeText(item?.owner, 80),
          description: sanitizeText(item?.description, 260),
          logo: sanitizeUrl(item?.logo, { allowLocalAsset: true }),
          link: sanitizeUrl(item?.link, { allowLocalAsset: false }),
        };
      });

      const nextContent = {
        leaders: sanitizedLeaders,
        groupAdmins: sanitizedGroupAdmins,
        projects: sanitizedProjects,
      };

      await saveSiteContent(nextContent);
      return res.json({ success: true, content: nextContent });
    })
  );

  // Public Player Registration Endpoint
  app.post(
    '/api/registrations',
    registrationLimiter,
    asyncRoute(async (req, res) => {
      const body = req.body;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ error: 'Invalid registration payload.' });
      }

      const username = sanitizeText(body.username, 24);
      const fullName = sanitizeText(body.fullName, 80);
      const email = sanitizeText(body.email, 120).toLowerCase();
      const whatsapp = sanitizeText(body.whatsapp, 24);
      const requestedRole = sanitizeText(body.role, 32);
      const role = ALLOWED_ROLES.has(requestedRole) ? requestedRole : 'Flex';

      const errors = {};

      if (!username || username.length < 3 || !/^[A-Za-z0-9._-]+$/.test(username)) {
        errors.username =
          'Username must be 3 to 24 characters using letters, numbers, dots, underscores, or hyphens.';
      }

      if (!fullName || fullName.length < 2) {
        errors.fullName = 'Please enter your full name (at least 2 characters).';
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!email || !emailRegex.test(email)) {
        errors.email = 'Please provide a valid email address.';
      }

      const digitsOnly = whatsapp.replace(/\D/g, '');
      if (
        !whatsapp ||
        !/^\+?[\d\s()-]{7,24}$/.test(whatsapp) ||
        digitsOnly.length < 7 ||
        digitsOnly.length > 18
      ) {
        errors.whatsapp = 'Enter a valid WhatsApp number with country code (7 to 18 digits).';
      }

      if (Object.keys(errors).length > 0) {
        return res.status(400).json({
          error: 'Please review the highlighted fields and try again.',
          fieldErrors: errors,
        });
      }

      const newRecord = {
        id: `DCT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        username,
        fullName,
        email,
        whatsapp,
        role,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const outcome = await createRegistrationRecord(newRecord);
      if (outcome.conflict === 'username') {
        return res.status(409).json({
          error: 'That username is already registered with DEMON CLAN TITANS.',
          fieldErrors: { username: 'This username is already taken.' },
        });
      }
      if (outcome.conflict === 'email') {
        return res.status(409).json({
          error: 'An application with this email address already exists.',
          fieldErrors: { email: 'This email is already registered.' },
        });
      }

      return res.status(201).json({
        success: true,
        registration: {
          id: newRecord.id,
          username: newRecord.username,
          role: newRecord.role,
          status: newRecord.status,
          createdAt: newRecord.createdAt,
        },
        message: 'Registration received and securely stored.',
      });
    })
  );

  // Admin Portal Authentication & Claim Flow
  app.get(
    '/api/admin/status',
    asyncRoute(async (req, res) => {
      const status = await getAdminStatus();
      res.json(status);
    })
  );

  app.post(
    '/api/admin/setup',
    adminAuthLimiter,
    asyncRoute(async (req, res) => {
      const status = await getAdminStatus();
      if (status.configured) {
        return res.status(409).json({
          error: 'Admin passcode is already configured. Please sign in instead.',
        });
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (passcode.length < 8 || passcode.length > 128) {
        return res.status(400).json({
          error: 'Choose an admin passcode between 8 and 128 characters.',
        });
      }
      const record = {
        ...hashPasscode(passcode),
        createdAt: new Date().toISOString(),
      };
      await saveAdminRecord(record);
      return res.status(201).json({
        success: true,
        token: signSessionToken(),
        source: 'claimed',
      });
    })
  );

  app.post(
    '/api/admin/login',
    adminAuthLimiter,
    asyncRoute(async (req, res) => {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
      if (!passcode) {
        return res.status(400).json({ error: 'Enter the admin passcode.' });
      }

      const envPasscode = getEnvAdminPasscode();
      let authenticated = false;

      if (envPasscode) {
        authenticated = verifySecretEqual(passcode, envPasscode);
      } else {
        const record = await getAdminRecord();
        if (!record) {
          return res.status(409).json({
            error: 'No admin passcode is set yet. Complete first-time setup to claim admin access.',
          });
        }
        authenticated = verifyPasscodeAgainstRecord(passcode, record);
      }

      if (!authenticated) {
        return res.status(401).json({ error: 'Incorrect admin passcode.' });
      }

      return res.json({
        success: true,
        token: signSessionToken(),
      });
    })
  );

  // Protected Admin Registration Management Endpoints
  app.get(
    '/api/registrations',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const registrations = await getAllRegistrations();
      res.json({ registrations });
    })
  );

  app.patch(
    '/api/registrations/:id',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const id = sanitizeText(req.params.id, 32);
      const nextStatus = sanitizeText(req.body?.status, 24);
      if (!ALLOWED_STATUSES.has(nextStatus)) {
        return res.status(400).json({ error: 'Invalid status value.' });
      }
      const updated = await updateRegistrationStatus(id, nextStatus);
      if (!updated) {
        return res.status(404).json({ error: 'Registration record not found.' });
      }
      return res.json({ success: true, registration: updated });
    })
  );

  app.delete(
    '/api/registrations/:id',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const id = sanitizeText(req.params.id, 32);
      const deleted = await deleteRegistrationById(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Registration record not found.' });
      }
      return res.json({ success: true, id });
    })
  );

  app.get(
    '/api/registrations/export',
    requireAdmin,
    asyncRoute(async (req, res) => {
      const registrations = await getAllRegistrations();
      const header = [
        'ID',
        'Username',
        'Full Name',
        'Email',
        'WhatsApp',
        'Role',
        'Status',
        'Submitted At',
      ];
      const lines = [header.join(',')];
      for (const row of registrations) {
        lines.push(
          [
            row.id,
            row.username,
            row.fullName,
            row.email,
            row.whatsapp,
            row.role,
            row.status,
            row.createdAt,
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="demon-clan-titans-registrations.csv"'
      );
      res.send(lines.join('\n'));
    })
  );

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (IS_DEV_VITE) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const staticRoot = fs.existsSync(path.join(PUBLIC_DIR, 'index.html'))
      ? PUBLIC_DIR
      : DIST_DIR;

    app.use(
      express.static(staticRoot, {
        dotfiles: 'deny',
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );

    app.get('*', (req, res) => {
      const indexFile = path.join(staticRoot, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res
          .status(503)
          .send('Frontend build not found. Run "npm run build" to generate public/.');
      }
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(
      `DEMON CLAN TITANS server listening on http://${HOST}:${PORT} (${
        IS_DEV_VITE ? 'dev-vite' : 'production-static'
      })`
    );
  });

  // Graceful shutdown for Render.com deploys
  const shutdown = async () => {
    server.close(async () => {
      if (mongoClient) {
        try {
          await mongoClient.close();
        } catch {
          // ignore close errors during shutdown
        }
      }
      process.exit(0);
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
