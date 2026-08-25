/**
 * ApexMedia x piSignage Integrated Node.js Backend Server
 * Complete REST API + Static Server + Real-Time Carts Fleet Management
 * Brand Signature: Powered by @Denrech (https://t.me/Denrech)
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 8080;
const DB_FILE = path.join(__dirname, 'data', 'db.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

// Initial Database State
const defaultState = {
  user: {
    name: 'ТОО "Apex Commerce"',
    email: 'media@qazapex.kz',
    phone: '+7 (777) 123-45-67',
    balance: 450000
  },
  stats: {
    today: 14850,
    week: 89420,
    month: 358100,
    total: 1240500,
    daily: [
      { day: '18', count: 8200 },
      { day: '19', count: 9400 },
      { day: '20', count: 11200 },
      { day: '21', count: 10500 },
      { day: '22', count: 13400 },
      { day: '23', count: 16800 },
      { day: '24', count: 15200 },
      { day: '25', count: 18150 }
    ],
    topZones: [
      { name: 'Кассы', shows: 5240, share: 88 },
      { name: 'Молочка', shows: 4120, share: 72 },
      { name: 'Напитки', shows: 3680, share: 64 },
      { name: 'Снеки и сладости', shows: 2950, share: 50 },
      { name: 'Мясной ряд', shows: 2160, share: 38 }
    ]
  },
  campaigns: [
    {
      id: 'c1',
      display_id: '214',
      name: 'QAZApex',
      status: 'pending',
      status_label_ru: 'На модерации',
      used_hours: 0,
      total_hours: 200,
      hours_progress_pct: 0,
      planned_hours_daily: 8,
      budget_used: 100000,
      budget_total: 100000,
      description: 'Рекламный ролик флагманского сервиса QAZApex для тележек',
      video_filename: 'promo_qazapex.mp4',
      video_size: '42.7 МБ',
      cover_filename: 'cover_qazapex.png',
      store_name: 'Magnum (АФМ)',
      zone_name: 'Молочный отдел',
      created_at: '2026-08-22 12:14:08.188'
    },
    {
      id: 'c2',
      display_id: '198',
      name: 'Coca-Cola Summer Vibes',
      status: 'active',
      status_label_ru: 'Активна',
      used_hours: 120,
      total_hours: 200,
      hours_progress_pct: 60,
      planned_hours_daily: 12,
      budget_used: 280000,
      budget_total: 350000,
      description: 'Летняя промо-акция Coca-Cola',
      video_filename: 'coke_summer.mp4',
      video_size: '38.1 МБ',
      cover_filename: 'coke_thumb.png',
      store_name: 'Magnum Mega Park',
      zone_name: 'Напитки и вода',
      created_at: '2026-08-10 10:30:15'
    }
  ],
  carts: [
    { num: '01', zone: 'Кассы', ip: '192.168.4.101', bat: '98%', status: 'online', currentAd: 'QAZApex Promo' },
    { num: '02', zone: 'Молочка', ip: '192.168.4.102', bat: '94%', status: 'online', currentAd: 'Coca-Cola Summer' },
    { num: '03', zone: 'Напитки', ip: '192.168.4.103', bat: '88%', status: 'online', currentAd: 'Danone Activia' },
    { num: '04', zone: 'Снеки', ip: '192.168.4.104', bat: '72%', status: 'online', currentAd: 'Lays Stax' },
    { num: '05', zone: 'Мясной ряд', ip: '192.168.4.105', bat: '91%', status: 'online', currentAd: 'QAZApex Promo' },
    { num: '06', zone: 'Кассы', ip: '192.168.4.106', bat: '0%', status: 'offline', currentAd: 'Офлайн' }
  ]
};

// Load or initialize DB
function getDB() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error reading DB, using defaults', e);
  }
  return defaultState;
}

function saveDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Error saving DB', e);
  }
}

// MIME Types Map
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

// HTTP Server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // =========================================================================
  // REST API ENDPOINTS
  // =========================================================================

  // 1. Health check
  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', server: 'piSignage-Apex-Node', uptime: process.uptime() }));
    return;
  }

  // 2. User info
  if (pathname === '/api/user' && req.method === 'GET') {
    const db = getDB();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(db.user));
    return;
  }

  // 3. Balance Top-up
  if (pathname === '/api/balance/topup' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const amount = Number(data.amount) || 100000;
      const db = getDB();
      db.user.balance += amount;
      saveDB(db);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, newBalance: db.user.balance }));
    });
    return;
  }

  // 4. Stats
  if (pathname === '/api/stats' && req.method === 'GET') {
    const db = getDB();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(db.stats));
    return;
  }

  // 5. Campaigns CRUD
  if (pathname === '/api/campaigns' && req.method === 'GET') {
    const db = getDB();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(db.campaigns));
    return;
  }

  if (pathname === '/api/campaigns' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const db = getDB();
      const newCamp = {
        id: 'c_' + Date.now(),
        display_id: Math.floor(200 + Math.random() * 800).toString(),
        name: data.name || 'Новая кампания',
        status: 'pending',
        status_label_ru: 'На модерации',
        used_hours: 0,
        total_hours: Number(data.hours) || 200,
        hours_progress_pct: 0,
        planned_hours_daily: 8,
        budget_used: 0,
        budget_total: Number(data.budget) || 100000,
        description: data.description || '',
        video_filename: data.videoName || 'promo_qazapex.mp4',
        video_size: '42.7 МБ',
        cover_filename: 'cover_preview.png',
        store_name: 'Magnum (АФМ)',
        zone_name: 'Молочный отдел',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19)
      };
      db.campaigns.unshift(newCamp);
      saveDB(db);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(newCamp));
    });
    return;
  }

  // 6. Delete Campaign
  if (pathname.startsWith('/api/campaigns/') && req.method === 'DELETE') {
    const id = pathname.split('/').pop();
    const db = getDB();
    db.campaigns = db.campaigns.filter(c => c.id !== id && c.display_id !== id);
    saveDB(db);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true, deletedId: id }));
    return;
  }

  // 7. Players / Carts Fleet (piSignage)
  if (pathname === '/api/players' || pathname === '/api/carts') {
    const db = getDB();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(db.carts));
    return;
  }

  // =========================================================================
  // STATIC FILE SERVING
  // =========================================================================
  let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
  
  // Security check to stay inside directory
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA
      filePath = path.join(__dirname, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading file');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });
});

server.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(` ApexMedia x piSignage Backend Server is running!`);
  console.log(` URL: http://localhost:${PORT}`);
  console.log(` REST API: http://localhost:${PORT}/api/campaigns`);
  console.log(` Powered by @Denrech (https://t.me/Denrech)`);
  console.log(`=================================================`);
});
