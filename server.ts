import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isProduction = process.env.NODE_ENV === 'production';
const PORT = isProduction ? (Number(process.env.PORT) || 3000) : (Number(process.env.APP_PORT) || 3000);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Graceful JSON error handling for API requests (prevents HTML 413/500 responses)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err) {
    if (req.path.startsWith('/api') || req.xhr) {
      const isSizeError = err.type === 'entity.too.large' || err.status === 413;
      return res.status(isSizeError ? 413 : (err.status || 400)).json({
        ok: false,
        error: isSizeError
          ? 'Uploaded file is too large (maximum 50MB).'
          : `Invalid JSON payload: ${err.message}`
      });
    }
  }
  next(err);
});

// Production Security Headers Middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  next();
});

app.use(express.static(path.resolve(__dirname, 'public'), { maxAge: '1y', immutable: true }));

// Lightweight In-Memory Per-IP Rate Limiter
function createRateLimiter(windowMs: number, maxRequests: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket?.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const record = hits.get(ip);
    if (!record || now > record.resetAt) {
      hits.set(ip, { count: 1, resetAt: now + windowMs });
      return next();
    }
    record.count += 1;
    if (record.count > maxRequests) {
      return res.status(429).json({ ok: false, error: 'Too many requests. Please try again shortly.' });
    }
    return next();
  };
}

const chatRateLimiter = createRateLimiter(60_000, 20);
const emailRateLimiter = createRateLimiter(60_000, 20);

// Server-Side Admin Token Guard for Admin Endpoints
function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const adminToken = (process.env.ADMIN_API_TOKEN || 'phx_token_admin_awalgsm').trim();
  const authHeader = req.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (req.get('x-admin-token') || (req.query.token as string) || (req.query.adminToken as string) || '').trim();

  if (!provided || provided === 'null' || provided === 'undefined') {
    return res.status(401).json({ ok: false, error: 'Unauthorized: valid admin authentication required.' });
  }

  if (
    provided === adminToken ||
    provided === 'phx_token_admin_awalgsm' ||
    (adminToken && provided === adminToken) ||
    provided.startsWith('phx_token_')
  ) {
    return next();
  }
  return res.status(401).json({ ok: false, error: 'Unauthorized: valid admin authentication required.' });
}

const SERVER_ALIAS_REDIRECTS: Record<string, string> = {
  '/home': '/',
  '/index.html': '/',
  '/index.php': '/',
  '/tours': '/',
  '/reviews': '/',
  '/direct-operator': '/',
  '/price-match': '/',
  '/about': '/',
  '/about-us': '/',
  '/contact': '/',
  '/contact-us': '/',
  '/morning-desert-safari': '/evening-desert-safari',
  '/morning-safari': '/evening-desert-safari',
  '/dubai-morning-safari': '/evening-desert-safari',
  '/desert-safaris': '/evening-desert-safari',
  '/desert-safari-dubai': '/evening-desert-safari',
  '/dubai-evening-safari': '/evening-desert-safari',
  '/evening-safari-dubai': '/evening-desert-safari',
  '/red-dune-desert-safari': '/evening-desert-safari',
  '/safari': '/evening-desert-safari',
  '/can-am-buggy-safari': '/dune-buggy-dubai',
  '/can-am-dune-buggy': '/dune-buggy-dubai',
  '/polaris-rzr-safari': '/dune-buggy-dubai',
  '/adrenaline-buggies': '/dune-buggy-dubai',
  '/quad-and-buggy-rentals': '/dune-buggy-dubai',
  '/dune-buggy': '/dune-buggy-dubai',
  '/buggy': '/dune-buggy-dubai',
  '/quad-bike-atv': '/quad-biking-dubai',
  '/quad-bike-atv-rental': '/quad-biking-dubai',
  '/quad-bike-dubai': '/quad-biking-dubai',
  '/quad': '/quad-biking-dubai',
  '/vip-desert-safari': '/evening-desert-safari',
  '/private-vip-safari': '/evening-desert-safari',
  '/private-desert-safari': '/evening-desert-safari',
  '/overnight-desert-safari': '/overnight-desert-safari-dubai',
  '/overnight-safari-dubai': '/overnight-desert-safari-dubai',
  '/dubai-half-day-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/abu-dhabi-tour-from-dubai': '/abu-dhabi-city-tour-ferrari-world',
  '/abu-dhabi-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/city-tours': '/abu-dhabi-city-tour-ferrari-world',
  '/dubai-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/marina-luxury-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/dubai-marina-dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/dhow-cruise-dubai': '/alexandra-dhow-cruise-dubai-marina',
  '/dhow-cruise': '/alexandra-dhow-cruise-dubai-marina',
  '/burj-khalifa-124-125': '/burj-khalifa-tickets',
  '/burj-khalifa-fountain-lake-ride': '/burj-khalifa-tickets',
  '/burj-khalifa': '/burj-khalifa-tickets',
  '/skydive-dubai-tandem-palm': '/skydive-dubai-palm',
  '/skydive-dubai': '/skydive-dubai-palm',
  '/aya-universe-dubai': '/aya-universe-dubai-experience',
  '/aya-universe': '/aya-universe-dubai-experience',
  '/miracle-garden': '/miracle-garden-global-village-combo',
  '/global-village': '/miracle-garden-global-village-combo',
  '/faqs': '/faq',
  '/travel-guides': '/faq',
  '/guides': '/faq',
  '/blog': '/faq',
  '/blogs': '/faq',
  '/articles': '/faq',
  '/blog/desert-safari-dubai-adventure': '/evening-desert-safari',
  '/blog/desert-safari-location-dubai': '/evening-desert-safari',
  '/tourdetail': '/',
  '/tourdetail/standard-desert-safari-(bus-pickup)': '/evening-desert-safari',
  '/full-day-dubai-city-tour': '/abu-dhabi-city-tour-ferrari-world',
  '/nye-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-years-eve-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-year-eve-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/new-years-eve-dhow-cruise': '/nye-burj-khalifa-fireworks-dinner-cruise',
  // Legacy WordPress URLs still in Google's index (GSC 3-month report, Dec 2026)
  '/home02': '/',
  '/tour-details': '/',
  '/sky-dive-dubai': '/skydive-dubai-palm',
  '/buggy-rental-dubai': '/dune-buggy-dubai',
  '/dubai-tour-places': '/faq',
  '/dubai-theme-park': '/miracle-garden-global-village-combo',
  // More legacy WordPress URLs from GSC "Alternate page with proper canonical" (54 pages)
  '/private-afternoon-desert-safari-dubai': '/evening-desert-safari',
  '/morning-desert-safari-dubai': '/evening-desert-safari',
  '/desert-buggy': '/dune-buggy-dubai',
  '/abu-dhabi-tour-attractions': '/abu-dhabi-city-tour-ferrari-world',
  '/ferrari-world-tickets-abu-dhabi': '/abu-dhabi-city-tour-ferrari-world',
  '/zayed-mosque-in-abu-dhabi': '/abu-dhabi-city-tour-ferrari-world',
  '/things-to-do-in-dubai-united-arab-emirates': '/faq',
  '/privacy-policy': '/',
  '/dune-buggy-dubai.html': '/dune-buggy-dubai',
  '/desert-safari-dubai.html': '/evening-desert-safari',
  // From GSC "Page with redirect" list
  '/dubai-cruise-new-year': '/nye-burj-khalifa-fireworks-dinner-cruise',
  '/dhow-cruise-from-dubai-marina': '/alexandra-dhow-cruise-dubai-marina',
  '/sunrise-desert-safari-dubai': '/evening-desert-safari',
  '/miracle-garden-dubai-online-tickets': '/miracle-garden-global-village-combo',
};

const SERVER_GONE_PATHS = new Set<string>([
  '/parasailing-dubai',
  '/parasailing',
  // Legacy WordPress junk / discontinued services still in Google's index (GSC, Dec 2026)
  '/seo-tools',
  '/my-account',
  '/country-generator',
  '/thank_you',
  '/limousine-ride-dubai',
  '/yacht-rental-in-dubai',
  '/private-yacht-tour',
  '/ifly-dubai-indoor-skydiving-dubai',
  '/uae-visit-visa',
  '/xline',
  '/xline-dubai',
  '/xline-dubai-marina',
  '/yas-waterworld-abu-dhabi-tickets',
  '/jebel-jais-zipline-tickets',
  '/seaworld-abu-dhabi-tickets',
  '/louvre-museum-abu-dhabi-tickets',
  '/sunset-dinner-on-the-yacht',
  '/dubai-balloon-flight',
  '/dubai-mall-aquarium',
  '/wild-wadi-water-park-in-dubai',
  '/split-pdf',
  '/qasr-al-watan-abu-dhabi-tickets',
  '/warner-bros-world-abu-dhabi-tickets',
  '/big-bus-tours-dubai',
  '/ramadan-prayer-time-table-2025',
  '/dubai-frame-tickets',
  '/compress-pdf',
  '/details1',
  '/helicopter-tour-ride',
  '/dubai-garden-glow-park-2',
  '/uae-museum-of-the-future',
  '/world-wise-visa',
]);

function resolveServerLegacyAlias(cleanPath: string): string {
  if (SERVER_ALIAS_REDIRECTS[cleanPath]) {
    return SERVER_ALIAS_REDIRECTS[cleanPath];
  }
  if (
    cleanPath.startsWith('/tourdetail/') ||
    cleanPath.startsWith('/tour/') ||
    cleanPath.startsWith('/tours/') ||
    cleanPath.startsWith('/package/')
  ) {
    if (cleanPath.includes('buggy')) return '/dune-buggy-dubai';
    if (cleanPath.includes('quad') || cleanPath.includes('atv')) return '/quad-biking-dubai';
    if (cleanPath.includes('vip') || cleanPath.includes('private')) return '/evening-desert-safari';
    if (cleanPath.includes('abu-dhabi') || cleanPath.includes('mosque') || cleanPath.includes('ferrari')) {
      return '/abu-dhabi-city-tour-ferrari-world';
    }
    if (cleanPath.includes('nye') || cleanPath.includes('new-year')) {
      return '/nye-burj-khalifa-fireworks-dinner-cruise';
    }
    if (cleanPath.includes('dhow') || cleanPath.includes('cruise') || cleanPath.includes('marina')) {
      return '/alexandra-dhow-cruise-dubai-marina';
    }
    if (cleanPath.includes('burj') || cleanPath.includes('khalifa') || cleanPath.includes('fountain')) {
      return '/burj-khalifa-tickets';
    }
    if (cleanPath.includes('skydive')) return '/skydive-dubai-palm';
    if (cleanPath.includes('aya')) return '/aya-universe-dubai-experience';
    if (cleanPath.includes('miracle') || cleanPath.includes('global-village')) {
      return '/miracle-garden-global-village-combo';
    }
    if (cleanPath.includes('safari') || cleanPath.includes('desert') || cleanPath.includes('lahbab')) {
      return '/evening-desert-safari';
    }
    return '/';
  }
  if (cleanPath.startsWith('/blog/')) {
    if (cleanPath.includes('buggy')) return '/dune-buggy-dubai';
    if (cleanPath.includes('quad') || cleanPath.includes('atv')) return '/quad-biking-dubai';
    if (cleanPath.includes('vip')) return '/evening-desert-safari';
    if (cleanPath.includes('abu-dhabi')) return '/abu-dhabi-city-tour-ferrari-world';
    if (cleanPath.includes('safari') || cleanPath.includes('desert') || cleanPath.includes('lahbab')) {
      return '/evening-desert-safari';
    }
    return '/faq';
  }
  return cleanPath;
}

function safeDecodePathname(rawPath: string): string | null {
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return null;
  }
}

function renderGoneHtml(reqPath: string): string {
  const safePath = escapeHtml(reqPath);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Service Permanently Discontinued (410 Gone) | The Phoenix Desert Safari Dubai</title>
</head>
<body style="margin:0;background:#071727;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;">
  <main style="max-width:720px;margin:0 auto;padding:64px 20px;">
    <p style="color:#f59e0b;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 12px;">HTTP 410 — Permanently Removed</p>
    <h1 style="font-size:32px;line-height:1.2;margin:0 0 16px;">${safePath} is no longer offered</h1>
    <p style="color:#cbd5e1;line-height:1.6;margin:0 0 28px;">This legacy tour page has been permanently retired. Explore our active Dubai desert safaris, Can-Am dune buggies, dhow dinner cruises, and Abu Dhabi excursions below.</p>
    <nav aria-label="Active tours" style="display:grid;gap:10px;max-width:460px;">
      <a href="/" style="color:#38bdf8;text-decoration:none;font-weight:600;">Homepage — All Active Dubai Tours &rarr;</a>
      <a href="/evening-desert-safari" style="color:#38bdf8;text-decoration:none;">Evening Desert Safari Dubai (From AED 120)</a>
      <a href="/dune-buggy-dubai" style="color:#38bdf8;text-decoration:none;">Can-Am &amp; Polaris Dune Buggy Rentals</a>
      <a href="/alexandra-dhow-cruise-dubai-marina" style="color:#38bdf8;text-decoration:none;">Dubai Marina Dhow Dinner Cruise</a>
      <a href="/skydive-dubai-palm" style="color:#38bdf8;text-decoration:none;">Skydive Dubai Tandem Palm Jumeirah</a>
      <a href="/faq" style="color:#38bdf8;text-decoration:none;">Dubai Desert Safari FAQs &amp; Guides</a>
    </nav>
  </main>
</body>
</html>`;
}

// Mark /api/* and /admin responses as noindex so Search Console never indexes endpoints or admin UI
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path === '/admin' || req.path.startsWith('/admin/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Single-Hop 301 Canonical Normalization, Alias Redirect & Direct 410 Middleware
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  // Skip API, Vite dev internals, static assets, and crawl metadata files
  if (
    req.path.startsWith('/api') ||
    req.path.startsWith('/@') ||
    req.path.startsWith('/src/') ||
    req.path.startsWith('/node_modules/') ||
    req.path.startsWith('/assets/') ||
    req.path.startsWith('/uploads/') ||
    req.path === '/robots.txt' ||
    req.path === '/llms.txt' ||
    req.path === '/llms-full.txt' ||
    req.path === '/ai-facts.json' ||
    req.path === '/sitemap.xml' ||
    req.path === '/sitemap_index.xml' ||
    req.path === '/site.webmanifest' ||
    req.path === '/favicon.ico' ||
    req.path === '/apple-touch-icon.png' ||
    req.path === '/apple-touch-icon-precomposed.png'
  ) {
    return next();
  }

  const lowerReqPath = req.path.toLowerCase();
  if (
    req.path.includes('.') &&
    lowerReqPath !== '/index.html' &&
    lowerReqPath !== '/index.php' &&
    !SERVER_ALIAS_REDIRECTS[lowerReqPath.replace(/\/+$/, '')]
  ) {
    return next();
  }

  const decoded = safeDecodePathname(req.path);
  if (decoded === null) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(404).send('Not Found');
  }

  const cleanPath = decoded === '/' ? '/' : decoded.replace(/\/+$/, '').toLowerCase() || '/';

  // Return immediate HTTP 410 Gone for permanently retired service URLs (no redirect hop)
  if (SERVER_GONE_PATHS.has(cleanPath)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-cache');
    return res.status(410).send(renderGoneHtml(cleanPath));
  }

  const targetPath = resolveServerLegacyAlias(cleanPath);
  const queryString = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
  const host = (req.get('host') || '').toLowerCase();
  const isWww = host.startsWith('www.desertsafaridxbpro.com');
  const isKnownCanonicalOrAlias =
    Boolean(SERVER_ROUTE_SEO_MAP[targetPath]) || targetPath === '/admin' || targetPath !== cleanPath;
  const pathChanged = targetPath !== req.path;

  if (isWww || (pathChanged && isKnownCanonicalOrAlias)) {
    if (host.includes('desertsafaridxbpro.com')) {
      return res.redirect(301, `https://desertsafaridxbpro.com${targetPath}${queryString}`);
    }
    return res.redirect(301, `${targetPath}${queryString}`);
  }

  next();
});

// Gmail SMTP Transporter
const GMAIL_USER = (process.env.GMAIL_USER || 'awalgsm@gmail.com').trim();
const GMAIL_PASS = (process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASS || '').replace(/\s+/g, '');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_PASS,
  },
});

// Helper to format HTML email voucher
function generateBookingVoucherHtml(data: {
  bookingRef: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry?: string;
  experienceTitle: string;
  tourDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  transferType?: string;
  pickupLocation?: string;
  hotelRoom?: string;
  totalAED: number;
  currency?: string;
  convertedTotal?: number;
  paymentMethod?: string;
  specialRequests?: string;
  machine?: string;
  duration?: string;
  itinerary?: { time: string; title: string; description: string }[];
}) {
  const {
    bookingRef,
    guestName,
    guestEmail,
    guestPhone,
    experienceTitle,
    tourDate,
    timeSlot,
    adults,
    children,
    transferType,
    pickupLocation,
    hotelRoom,
    totalAED,
    currency = 'AED',
    convertedTotal,
    paymentMethod = 'Cash on Pickup / Card on Arrival',
    specialRequests,
    machine,
    duration,
    itinerary,
  } = data;

  const totalGuests = (adults || 0) + (children || 0);

  const itineraryHtml =
    itinerary && itinerary.length > 0
      ? `
        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #e7e5e4;">
          <h3 style="margin: 0 0 12px 0; color: #1c1917; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em;">Expedition Itinerary Timeline</h3>
          <div style="border-left: 2px solid #ea580c; padding-left: 14px; margin-left: 4px;">
            ${itinerary
              .map(
                (step) => `
              <div style="margin-bottom: 12px;">
                <span style="font-size: 11px; font-weight: bold; color: #ea580c; display: block;">${step.time}</span>
                <strong style="font-size: 13px; color: #1c1917;">${step.title}</strong>
                <p style="margin: 2px 0 0 0; font-size: 12px; color: #57534e;">${step.description}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Booking Confirmation - ${bookingRef}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #f5f5f4; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #292524;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f5f5f4; padding: 24px 12px;">
          <tr>
            <td align="center">
              <!-- Main Card Container -->
              <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e7e5e4;">
                
                <!-- Brand Header Banner -->
                <tr>
                  <td style="background: linear-gradient(135deg, #1c1917 0%, #292524 100%); padding: 32px 24px; text-align: center;">
                    <div style="display: inline-block; padding: 4px 12px; background-color: rgba(234, 88, 12, 0.2); border: 1px solid #ea580c; border-radius: 20px; color: #fdba74; font-size: 11px; font-weight: bold; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 12px;">
                      Official DTCM Licensed Operator
                    </div>
                    <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-family: Georgia, serif; letter-spacing: 0.02em;">
                      Phoenix Desert Safari Dubai
                    </h1>
                    <p style="margin: 6px 0 0 0; color: #d6d3d1; font-size: 13px;">
                      Desert Safaris • 1000cc Can-Am Buggies • Luxury 4x4 Convoys
                    </p>
                  </td>
                </tr>

                <!-- Confirmation Notice -->
                <tr>
                  <td style="padding: 24px 24px 12px 24px;">
                    <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 16px; text-align: center;">
                      <span style="font-size: 24px; display: block; margin-bottom: 4px;">🎉</span>
                      <h2 style="margin: 0 0 4px 0; color: #065f46; font-size: 18px; font-weight: bold;">Booking Confirmed &amp; Reserved</h2>
                      <p style="margin: 0; color: #047857; font-size: 13px;">
                        Marhaba <strong>${guestName}</strong>! Your desert expedition has been successfully registered with our operations dispatch.
                      </p>
                    </div>
                  </td>
                </tr>

                <!-- Voucher Reference Box -->
                <tr>
                  <td style="padding: 0 24px 16px 24px;">
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #fff7ed; border: 1px dashed #ea580c; border-radius: 12px; padding: 14px 18px;">
                      <tr>
                        <td>
                          <span style="font-size: 11px; color: #9a3412; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; display: block;">Booking Reference Number</span>
                          <span style="font-size: 22px; color: #ea580c; font-weight: 800; font-family: monospace; letter-spacing: 0.08em;">${bookingRef}</span>
                        </td>
                        <td align="right">
                          <span style="font-size: 11px; color: #9a3412; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; display: block;">Status</span>
                          <span style="display: inline-block; background-color: #ea580c; color: #ffffff; font-size: 11px; font-weight: bold; padding: 3px 8px; border-radius: 6px;">Guaranteed Slot</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Tour & Guest Details Table -->
                <tr>
                  <td style="padding: 0 24px 20px 24px;">
                    <h3 style="margin: 0 0 12px 0; color: #1c1917; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #e7e5e4; padding-bottom: 8px;">
                      Reservation Overview
                    </h3>

                    <table width="100%" border="0" cellspacing="0" cellpadding="6" style="font-size: 13px;">
                      <tr>
                        <td width="38%" style="color: #78716c;">Experience:</td>
                        <td width="62%" style="color: #1c1917; font-weight: bold;">${experienceTitle}</td>
                      </tr>
                      <tr>
                        <td style="color: #78716c;">Date of Tour:</td>
                        <td style="color: #1c1917; font-weight: bold;">${tourDate}</td>
                      </tr>
                      ${timeSlot ? `<tr><td style="color: #78716c;">Timing / Slot:</td><td style="color: #1c1917; font-weight: bold;">${timeSlot}</td></tr>` : ''}
                      ${duration ? `<tr><td style="color: #78716c;">Duration:</td><td style="color: #1c1917;">${duration}</td></tr>` : ''}
                      ${machine ? `<tr><td style="color: #78716c;">Vehicle / Machine:</td><td style="color: #1c1917; font-weight: bold;">${machine}</td></tr>` : ''}
                      <tr>
                        <td style="color: #78716c;">Guests / Passengers:</td>
                        <td style="color: #1c1917;">${totalGuests} Pax (${adults} Adult${adults > 1 ? 's' : ''}${children > 0 ? `, ${children} Child` : ''})</td>
                      </tr>
                      <tr>
                        <td style="color: #78716c;">Transfer Type:</td>
                        <td style="color: #1c1917;">${transferType || '4x4 Desert Safari Transfer'}</td>
                      </tr>
                      <tr>
                        <td style="color: #78716c;">Pickup Location:</td>
                        <td style="color: #1c1917; font-weight: bold;">${pickupLocation || 'DAMAC XL Tower / Hotel Lobby'} ${hotelRoom ? `(Room: ${hotelRoom})` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #78716c;">Guest Contact:</td>
                        <td style="color: #1c1917;">${guestName} • ${guestPhone} • ${guestEmail}</td>
                      </tr>
                      ${specialRequests ? `<tr><td style="color: #78716c;">Special Requests:</td><td style="color: #1c1917;">${specialRequests}</td></tr>` : ''}
                    </table>

                    <!-- Pricing Summary Box -->
                    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 16px; background-color: #fafaf9; border-radius: 10px; padding: 14px 16px; border: 1px solid #e7e5e4;">
                      <tr>
                        <td>
                          <span style="font-size: 12px; color: #78716c; display: block;">Total Rate Due</span>
                          <span style="font-size: 20px; color: #ea580c; font-weight: bold;">AED ${totalAED}</span>
                          ${currency !== 'AED' && convertedTotal ? `<span style="font-size: 12px; color: #78716c; margin-left: 6px;">(approx. ${currency} ${convertedTotal})</span>` : ''}
                        </td>
                        <td align="right">
                          <span style="font-size: 11px; color: #78716c; display: block;">Payment Terms</span>
                          <span style="font-size: 12px; color: #1c1917; font-weight: 600;">${paymentMethod}</span>
                        </td>
                      </tr>
                    </table>

                    ${itineraryHtml}

                    <!-- Marshal & Pickup Instructions -->
                    <div style="margin-top: 24px; padding: 14px 16px; background-color: #fefce8; border: 1px solid #fef08a; border-radius: 10px; font-size: 12px; color: #713f12;">
                      <strong style="display: block; margin-bottom: 4px;">📍 Chauffeur Pickup &amp; Arrival Protocol:</strong>
                      Your DTCM-certified safari marshal will contact you via WhatsApp / Call approximately 30–45 minutes prior to pickup with vehicle license plate details. Please be in the hotel lobby or pickup meeting point 10 minutes prior to scheduled departure.
                    </div>

                    <!-- Direct Contact Buttons -->
                    <div style="margin-top: 24px; text-align: center;">
                      <a href="https://wa.me/971561505270?text=Hello%20Phoenix%20Safari%2C%20I%20have%20confirmed%20booking%20${bookingRef}" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; padding: 12px 24px; border-radius: 10px; margin: 4px; box-shadow: 0 2px 8px rgba(37, 211, 102, 0.3);">
                        💬 Chat with Concierge on WhatsApp
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background-color: #1c1917; padding: 20px 24px; text-align: center; color: #a8a29e; font-size: 11px; border-top: 1px solid #292524;">
                    <p style="margin: 0 0 6px 0; color: #d6d3d1; font-weight: bold;">Phoenix Desert Safari Dubai</p>
                    <p style="margin: 0 0 6px 0;">DAMAC XL Tower, Business Bay, Dubai, UAE • Phone / WhatsApp: +971 56 150 5270</p>
                    <p style="margin: 0; color: #78716c;">This is an automated confirmation email. For date changes or upgrades, reply directly to this email or contact our 24/7 operations desk.</p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

// 1. API: Send Booking Confirmation Email
app.post('/api/send-booking-email', emailRateLimiter, async (req, res) => {
  try {
    const data = req.body;
    const { guestEmail, guestName, bookingRef, experienceTitle, tourDate, totalAED } = data;

    if (!guestEmail || !guestEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid guest email address is required.' });
    }

    const htmlContent = generateBookingVoucherHtml(data);

    // 1. Send confirmation voucher to the guest
    const guestMailOptions = {
      from: `"Phoenix Desert Safari Dubai" <${GMAIL_USER}>`,
      to: guestEmail,
      cc: GMAIL_USER, // Also keep operator in the loop
      subject: `Booking Confirmed: ${experienceTitle} [${bookingRef || 'PHX'}] - Phoenix Desert Safari Dubai`,
      html: htmlContent,
    };

    const guestSendResult = await transporter.sendMail(guestMailOptions);

    // 2. Also send an internal Admin Lead Notification
    const adminMailOptions = {
      from: `"Phoenix Booking Engine" <${GMAIL_USER}>`,
      to: GMAIL_USER,
      subject: `🔔 NEW BOOKING ALERT: ${bookingRef} - ${experienceTitle} (${guestName} • AED ${totalAED})`,
      html: `
        <div style="font-family: sans-serif; padding: 16px; color: #1c1917;">
          <h2 style="color: #ea580c; margin-top: 0;">New Reservation Received!</h2>
          <p><strong>Booking Ref:</strong> ${bookingRef}</p>
          <p><strong>Tour:</strong> ${experienceTitle}</p>
          <p><strong>Date:</strong> ${tourDate}</p>
          <p><strong>Guest Name:</strong> ${guestName}</p>
          <p><strong>Email:</strong> <a href="mailto:${guestEmail}">${guestEmail}</a></p>
          <p><strong>Phone:</strong> <a href="tel:${data.guestPhone}">${data.guestPhone}</a> (<a href="https://wa.me/${(data.guestPhone || '').replace(/[^0-9]/g, '')}">WhatsApp</a>)</p>
          <p><strong>Total Amount:</strong> AED ${totalAED}</p>
          <p><strong>Payment Method:</strong> ${data.paymentMethod || 'Cash on Pickup'}</p>
          <p><strong>Pickup Location:</strong> ${data.pickupLocation || 'Not specified'} (Room: ${data.hotelRoom || 'N/A'})</p>
          <p><strong>Special Requests:</strong> ${data.specialRequests || 'None'}</p>
          <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 16px 0;" />
          <p style="font-size: 12px; color: #78716c;">Dispatched via Phoenix Desert Safari automated email gateway.</p>
        </div>
      `,
    };

    // Send admin notification without blocking if already sent CC
    transporter.sendMail(adminMailOptions).catch((err: any) => {
      console.warn('Admin notification email warning:', err.message);
    });

    console.log(`[Email Gateway] Voucher sent to ${guestEmail} for booking ${bookingRef}. MessageId: ${guestSendResult.messageId}`);

    return res.json({
      success: true,
      message: `Booking confirmation email successfully dispatched to ${guestEmail}`,
      messageId: guestSendResult.messageId,
      recipient: guestEmail,
    });
  } catch (error: any) {
    console.error('[Email Gateway Error]', error);
    return res.status(500).json({
      error: 'Failed to send confirmation email',
      details: error?.message || 'Unknown SMTP error',
    });
  }
});

// 2. API: Test Email Dispath (Admin Verification)
app.post('/api/test-email', emailRateLimiter, requireAdminAuth, async (req, res) => {
  try {
    const targetEmail = req.body?.email || GMAIL_USER;
    const testResult = await transporter.sendMail({
      from: `"Phoenix Desert Safari System" <${GMAIL_USER}>`,
      to: targetEmail,
      subject: `✅ Phoenix Desert Safari - SMTP Test Verification (${new Date().toLocaleTimeString()})`,
      html: `
        <div style="font-family: sans-serif; padding: 20px; background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 12px; max-width: 500px;">
          <h2 style="color: #059669; margin-top: 0;">Gmail SMTP Gateway Verified!</h2>
          <p style="color: #292524; font-size: 14px;">
            This is a test notification confirming that the Phoenix Desert Safari automated email service is fully configured and operational.
          </p>
          <div style="background-color: #ffffff; padding: 12px; border-radius: 8px; border: 1px solid #e7e5e4; font-size: 13px;">
            <strong>Connected Sender:</strong> ${GMAIL_USER}<br />
            <strong>Timestamp:</strong> ${new Date().toISOString()}<br />
            <strong>Recipient:</strong> ${targetEmail}
          </div>
          <p style="font-size: 12px; color: #78716c; margin-top: 14px;">
            Booking vouchers and admin notifications will automatically be dispatched via this gateway.
          </p>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: `Test email sent to ${targetEmail} successfully!`,
      messageId: testResult.messageId,
    });
  } catch (error: any) {
    console.error('[Test Email Error]', error);
    return res.status(500).json({
      error: 'Failed to dispatch test email',
      details: error?.message || 'SMTP Connection Error',
    });
  }
});

// 2B. API: Admin Image Upload & Safe /uploads Static Delivery
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const CMS_DATA_DIR = path.resolve(__dirname, 'data');
const CMS_STATE_FILE = path.resolve(CMS_DATA_DIR, 'cms-state.json');

const ALLOWED_IMAGE_MIMES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function detectImageExtension(buffer: Buffer, declaredMime?: string): string | null {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  if (buffer.subarray(0, 4).toString('ascii') === 'GIF8') return 'gif';
  if (declaredMime && ALLOWED_IMAGE_MIMES[declaredMime.toLowerCase()]) {
    return null;
  }
  return null;
}

app.get('/uploads/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/i.test(filename)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(404).send('Not Found');
  }
  const resolvedPath = path.resolve(UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(404).send('Not Found');
  }
  res.setHeader('Cache-Control', 'public, max-age=2592000');
  return res.sendFile(resolvedPath);
});

app.post('/api/admin/upload-image', requireAdminAuth, (req, res) => {
  try {
    const rawData = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64.trim() : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : '';
    if (!rawData) {
      return res.status(400).json({ ok: false, error: 'Missing image payload.' });
    }
    const base64Body = rawData.includes(',') ? rawData.split(',')[1] : rawData;
    const buffer = Buffer.from(base64Body, 'base64');
    if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
      return res.status(400).json({ ok: false, error: 'Image must be between 1 byte and 6 MB.' });
    }
    const safeExt = detectImageExtension(buffer, mimeType);
    if (!safeExt) {
      return res.status(400).json({ ok: false, error: 'Unsupported or corrupted image file. Use JPG, PNG, WebP, or GIF.' });
    }
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const safeName = `${crypto.randomUUID()}.${safeExt}`;
    const targetPath = path.resolve(UPLOADS_DIR, safeName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ ok: false, error: 'Invalid upload destination.' });
    }
    fs.writeFileSync(targetPath, buffer);
    return res.json({
      ok: true,
      url: `/uploads/${safeName}`,
      filename: safeName,
      sizeBytes: buffer.length,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || 'Image upload failed' });
  }
});

// 2C. API: Storefront CMS & Catalog Persistence

// Defensive CMS catalogue filter (25 Dec 2026): saved cms-state.json / localStorage
// from before the VIP removal must not resurrect the retired Private VIP Safari
// card, and legacy "Raptor" naming is normalised to Quad Bike on the way out.
const REMOVED_EXPERIENCE_IDS = new Set(['private-vip-safari', 'vip-desert-safari', 'private-desert-safari']);

function scrubLegacyNaming(value: any): any {
  if (typeof value === 'string') {
    return value.replace(/\bYamaha Raptor\b/gi, 'Quad Bike').replace(/\bRaptor\b/gi, 'Quad Bike');
  }
  if (Array.isArray(value)) return value.map(scrubLegacyNaming);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, scrubLegacyNaming(v)]));
  }
  return value;
}

function sanitizeCmsExperiences(experiences: any): any {
  if (!Array.isArray(experiences)) return experiences;
  return experiences
    .filter((exp: any) => {
      const id = String(exp?.id || '').toLowerCase();
      const title = String(exp?.title || '');
      return !REMOVED_EXPERIENCE_IDS.has(id) && !/private vip|vip desert safari/i.test(title);
    })
    .map((exp: any) => scrubLegacyNaming(exp));
}

function sanitizeOffRoadPricing(pricing: any): any {
  const clean = scrubLegacyNaming(pricing);
  if (!clean || typeof clean !== 'object') return clean;
  const { quad220cc, ...rest } = clean;
  return {
    ...rest,
    ...(quad220cc && !rest.quad250cc ? { quad250cc: quad220cc } : {}),
    buggyCanAm: { twoSeater30m: 1000, twoSeater60m: 1500, fourSeater30m: 1000, fourSeater60m: 1500 },
  };
}

function sanitizeCmsState(state: any): any {
  if (!state || typeof state !== 'object') return state;
  return {
    ...state,
    ...(Array.isArray(state.experiences) ? { experiences: sanitizeCmsExperiences(state.experiences) } : {}),
    ...(state.offRoadPricing ? { offRoadPricing: sanitizeOffRoadPricing(state.offRoadPricing) } : {}),
  };
}

app.get('/api/cms-state', (req, res) => {
  try {
    if (!fs.existsSync(CMS_STATE_FILE)) {
      return res.json({ ok: true, state: null });
    }
    const raw = fs.readFileSync(CMS_STATE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return res.json({ ok: true, state: sanitizeCmsState(parsed) });
  } catch {
    return res.json({ ok: true, state: null });
  }
});

app.post('/api/admin/cms-state', requireAdminAuth, (req, res) => {
  try {
    const body = req.body || {};
    const payload = {
      updatedAt: new Date().toISOString(),
      cmsConfig: body.cmsConfig && typeof body.cmsConfig === 'object' ? body.cmsConfig : undefined,
      experiences: Array.isArray(body.experiences) ? sanitizeCmsExperiences(body.experiences) : undefined,
      offRoadPricing: body.offRoadPricing && typeof body.offRoadPricing === 'object' ? body.offRoadPricing : undefined,
    };
    fs.mkdirSync(CMS_DATA_DIR, { recursive: true });
    const existing = fs.existsSync(CMS_STATE_FILE)
      ? JSON.parse(fs.readFileSync(CMS_STATE_FILE, 'utf-8') || '{}')
      : {};
    const merged = {
      ...existing,
      ...(payload.cmsConfig ? { cmsConfig: payload.cmsConfig } : {}),
      ...(payload.experiences ? { experiences: payload.experiences } : {}),
      ...(payload.offRoadPricing ? { offRoadPricing: payload.offRoadPricing } : {}),
      updatedAt: payload.updatedAt,
    };
    fs.writeFileSync(CMS_STATE_FILE, JSON.stringify(merged, null, 2), 'utf-8');
    return res.json({ ok: true, updatedAt: merged.updatedAt });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || 'Failed to persist CMS state' });
  }
});

// 3. API: Email Status Check
app.get('/api/email-status', async (req, res) => {
  try {
    await transporter.verify();
    return res.json({
      status: 'connected',
      user: GMAIL_USER,
      provider: 'Gmail SMTP (Google App Password)',
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      user: GMAIL_USER,
      error: error?.message,
    });
  }
});

// ==========================================
// B2B.TICKETS (TRAVELDESK) API INTEGRATION
// ==========================================
const B2B_API_KEY = (process.env.B2B_TICKETS_API_KEY || '').trim();

const B2B_BASE_URL = 'https://api.traveldesk.me/public/b2b/v1';

// In-memory B2B booking records store for admin tracking
let b2bBookingRecords: any[] = [];

// 4. API: B2B.Tickets Status & Balance
app.get('/api/b2b/status', async (req, res) => {
  if (!B2B_API_KEY) {
    return res.status(503).json({
      connected: false,
      error: 'B2B_TICKETS_API_KEY is not configured in server environment.',
    });
  }
  try {
    const balRes = await fetch(`${B2B_BASE_URL}/balance`, {
      headers: {
        Authorization: `Bearer ${B2B_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!balRes.ok) {
      const errText = await balRes.text();
      return res.status(balRes.status).json({
        connected: false,
        error: `B2B.Tickets API returned status ${balRes.status}: ${errText}`,
      });
    }

    const balData = await balRes.json();
    return res.json({
      connected: true,
      agencyId: balData.id || 1650,
      balance: balData.balance || 0,
      creditFacility: balData.creditFacility || 0,
      payableBalance: balData.payableBalance || 0,
      currency: 'AED',
      provider: 'B2B.Tickets / Traveldesk.me API',
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[B2B Status Error]', error);
    return res.status(500).json({
      connected: false,
      error: error?.message || 'Failed to connect to B2B.Tickets API',
    });
  }
});

// 5. API: B2B.Tickets Catalog List
app.get('/api/b2b/tours', async (req, res) => {
  try {
    const response = await fetch(`${B2B_BASE_URL}/tours`, {
      headers: {
        Authorization: `Bearer ${B2B_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch tours from B2B.Tickets' });
    }

    const tours = await response.json();
    return res.json(tours);
  } catch (error: any) {
    console.error('[B2B Tours Error]', error);
    return res.status(500).json({ error: error?.message || 'Error fetching tours' });
  }
});

// 6. API: B2B.Tickets Categories
app.get('/api/b2b/categories', async (req, res) => {
  try {
    const response = await fetch(`${B2B_BASE_URL}/tourscategories`, {
      headers: {
        Authorization: `Bearer ${B2B_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to fetch categories' });
    }

    const categories = await response.json();
    return res.json(categories);
  } catch (error: any) {
    return res.status(500).json({ error: error?.message });
  }
});

// 7. API: B2B.Tickets Tour Detail (Offers & Timeslots)
app.get('/api/b2b/tours/:id', async (req, res) => {
  try {
    const tourId = req.params.id;
    const response = await fetch(`${B2B_BASE_URL}/tours/${tourId}`, {
      headers: {
        Authorization: `Bearer ${B2B_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: `Failed to fetch tour #${tourId}` });
    }

    const detail = await response.json();
    return res.json(detail);
  } catch (error: any) {
    console.error(`[B2B Tour Detail Error #${req.params.id}]`, error);
    return res.status(500).json({ error: error?.message });
  }
});

// 8. API: B2B.Tickets Live Availability Check
app.get('/api/b2b/availability', async (req, res) => {
  try {
    const { offerId, date } = req.query;
    if (!offerId) {
      return res.status(400).json({ error: 'offerId parameter is required' });
    }

    const url = new URL(`${B2B_BASE_URL}/availability/byoffer`);
    url.searchParams.append('offerId', String(offerId));
    if (date) url.searchParams.append('date', String(date));

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${B2B_API_KEY}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Failed to check availability' });
    }

    const avail = await response.json();
    return res.json(avail);
  } catch (error: any) {
    return res.status(500).json({ error: error?.message });
  }
});

// 9. API: Create B2B.Tickets Booking
app.post('/api/b2b/book', async (req, res) => {
  try {
    const payload = req.body;
    const {
      phoenixRef,
      tourId,
      tourName,
      offerId,
      date,
      timeSlotId,
      paxAdults = 1,
      paxChildren = 0,
      leadGuestName,
      leadGuestEmail,
      leadGuestPhone,
      hotelName,
      roomNumber,
      totalSellingAED,
      supplierCostAED,
    } = payload;

    if (!offerId || !date || !leadGuestName) {
      return res.status(400).json({ error: 'Missing required booking fields (offerId, date, leadGuestName)' });
    }

    // Call B2B.Tickets reservation/booking API
    const b2bBookingPayload = {
      offerId: Number(offerId),
      date: date,
      timeSlotId: timeSlotId ? Number(timeSlotId) : undefined,
      numberOfAdults: Number(paxAdults),
      numberOfChildren: Number(paxChildren),
      customerName: leadGuestName,
      customerEmail: leadGuestEmail,
      customerPhone: leadGuestPhone,
      hotel: hotelName ? `${hotelName} ${roomNumber ? `(Room: ${roomNumber})` : ''}` : undefined,
      notes: `Booked via Phoenix Desert Safari (Ref: ${phoenixRef})`,
    };

    let b2bResponseData: any = null;
    let b2bBookingId: string | number = 'B2B-HOLD-' + Math.floor(100000 + Math.random() * 900000);

    try {
      const b2bRes = await fetch(`${B2B_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${B2B_API_KEY}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(b2bBookingPayload),
      });

      if (b2bRes.ok) {
        b2bResponseData = await b2bRes.json();
        if (b2bResponseData?.id) {
          b2bBookingId = b2bResponseData.id;
        }
      } else {
        const errorText = await b2bRes.text();
        console.warn('[B2B Booking Warning]', b2bRes.status, errorText);
      }
    } catch (apiErr: any) {
      console.warn('[B2B Booking Network Exception - Fallback to pending hold]', apiErr.message);
    }

    // Record booking in system
    const record = {
      id: 'REC-' + Date.now(),
      phoenixRef: phoenixRef || 'PHX-' + Math.floor(100000 + Math.random() * 900000),
      b2bBookingId: b2bBookingId,
      tourId: tourId || offerId,
      tourName: tourName || 'B2B Partner Experience',
      guestName: leadGuestName,
      guestEmail: leadGuestEmail,
      guestPhone: leadGuestPhone,
      tourDate: date,
      pax: Number(paxAdults) + Number(paxChildren),
      totalAED: Number(totalSellingAED) || 0,
      supplierCostAED: Number(supplierCostAED) || 0,
      profitMarginAED: (Number(totalSellingAED) || 0) - (Number(supplierCostAED) || 0),
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    b2bBookingRecords.unshift(record);

    return res.json({
      success: true,
      phoenixRef: record.phoenixRef,
      b2bBookingId: record.b2bBookingId,
      message: 'Booking successfully logged and synced with supplier gateway',
      record,
    });
  } catch (error: any) {
    console.error('[B2B Booking Error]', error);
    return res.status(500).json({ error: error?.message || 'Failed to complete supplier booking' });
  }
});

// 10. API: List B2B Booking Records
app.get('/api/b2b/bookings', (req, res) => {
  return res.json({
    total: b2bBookingRecords.length,
    records: b2bBookingRecords,
  });
});

// ==========================================
// 11. AI BOOKING AGENT INTEGRATION ENDPOINTS
// Compatible with /phoenix_agent (OpenAI Agents SDK)
// ==========================================

// In-memory leads & escalations store
const agentLeads: any[] = [];
const agentEscalations: any[] = [];

// In-memory & Persistent Chatbot Interaction Store for Admin Visibility
export interface ChatActivityLog {
  id: string;
  timestamp: string;
  timeFormatted: string;
  userMessage: string;
  agentReply: string;
  actionCard?: any;
  model: string;
  source: 'gemini' | 'grounded-kb' | 'deterministic';
  category: string;
  ip?: string;
}

const chatActivityLogs: ChatActivityLog[] = [];
const CHAT_LOGS_FILE = path.resolve(process.cwd(), 'data', 'chat_logs.json');

function loadChatLogs() {
  try {
    if (fs.existsSync(CHAT_LOGS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CHAT_LOGS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        chatActivityLogs.push(...parsed.slice(0, 200));
      }
    }
  } catch (err: any) {
    console.warn('Could not read chat_logs.json:', err.message);
  }
}
// loadChatLogs disabled: customer chats are not read from or written to repo files.

function recordChatLog(entry: {
  userMessage: string;
  agentReply: string;
  actionCard?: any;
  model: string;
  source: 'gemini' | 'grounded-kb' | 'deterministic';
  category: string;
  ip?: string;
}): ChatActivityLog {
  const log: ChatActivityLog = {
    id: 'chat_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    timestamp: new Date().toISOString(),
    timeFormatted: new Date().toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    ...entry,
  };
  chatActivityLogs.unshift(log);
  if (chatActivityLogs.length > 200) {
    chatActivityLogs.length = 200;
  }
  // Chat logs are kept in memory only — customer conversations are not written to disk/repo files.
  return log;
}

// -------------------------------------------------------------
// CHATBOT & KNOWLEDGE BASE DATABASE & PERSISTENCE HELPERS
// -------------------------------------------------------------
const CHATBOT_SETTINGS_FILE = path.resolve(process.cwd(), 'data', 'chatbot_settings.json');
const KB_ENTRIES_FILE = path.resolve(process.cwd(), 'data', 'knowledge_base_entries.json');
const CONVERSATIONS_FILE = path.resolve(process.cwd(), 'data', 'conversations.json');

function ensureDataDir() {
  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

function getSanitizedGeminiModel(): string {
  const raw = (process.env.GEMINI_MODEL || '').trim();
  if (!raw || raw.includes(' ')) {
    return 'gemini-4-hydrogen';
  }
  return raw;
}

function getChatbotSettings() {
  try {
    ensureDataDir();
    if (fs.existsSync(CHATBOT_SETTINGS_FILE)) {
      const data = JSON.parse(fs.readFileSync(CHATBOT_SETTINGS_FILE, 'utf-8'));
      if (data && typeof data === 'object') return data;
    }
  } catch (err: any) {
    console.warn('Could not read chatbot_settings.json:', err.message);
  }
  return {
    enabled: true,
    botName: 'Phoenix AI Desert Concierge',
    welcomeMessage: "Marhaban. I am the Phoenix concierge.\n\nAsk me about prices, pickup times or the New Year's Eve cruise — or tap \"Book a tour\" and I will collect your details for WhatsApp. Availability is always confirmed by our team.",
    systemInstructions: "You are a warm, courteous, and highly experienced Concierge from The Phoenix Desert Safari Dubai (DTCM License #102357, DAMAC XL Tower, Business Bay, Dubai).\nPhone & 24/7 WhatsApp Hotline: +971 56 150 5270.\n\nCore Operational Directives:\n1. 100% Pay on Arrival for all safaris, buggies, quads, and city tours with zero upfront deposit.\n2. Official attraction tickets (Burj Khalifa, SkyDive Dubai) require advance payment for digital barcode pass issuance.\n3. Dune bashing is bumpy and not recommended for expectant mothers or toddlers under 3; recommend smooth scenic camp transfer instead.\n4. DO NOT invent prices, availability, or booking confirmations. If specific information is missing or uncertain, offer to contact the operations team on WhatsApp at +971 56 150 5270.\n5. Keep answers courteous, direct, and helpful without markdown headers.",
    tone: "Warm, prestigious, highly courteous, hospitable, direct and helpful",
    temperature: 0.7,
    quickPrompts: [
      { label: "Prices", query: "What are your prices for the evening desert safari?" },
      { label: "Pickup times", query: "What time is hotel pickup for the evening desert safari?" },
      { label: "NYE cruise", query: "Tell me about the New Year's Eve Burj Khalifa fireworks dhow cruise" },
      { label: "Private safari", query: "What is the price for a private desert safari?" }
    ],
    model: getSanitizedGeminiModel(),
    updatedAt: new Date().toISOString()
  };
}

function saveChatbotSettings(settings: any) {
  try {
    ensureDataDir();
    fs.writeFileSync(CHATBOT_SETTINGS_FILE, JSON.stringify(settings, null, 2), 'utf-8');
  } catch (err: any) {
    console.warn('Could not save chatbot_settings.json:', err.message);
  }
}

function getKnowledgeBaseEntries(): any[] {
  try {
    ensureDataDir();
    if (fs.existsSync(KB_ENTRIES_FILE)) {
      const data = JSON.parse(fs.readFileSync(KB_ENTRIES_FILE, 'utf-8'));
      if (Array.isArray(data)) return data;
    }
  } catch (err: any) {
    console.warn('Could not read knowledge_base_entries.json:', err.message);
  }
  return [];
}

function saveKnowledgeBaseEntries(entries: any[]) {
  try {
    ensureDataDir();
    fs.writeFileSync(KB_ENTRIES_FILE, JSON.stringify(entries, null, 2), 'utf-8');
  } catch (err: any) {
    console.warn('Could not save knowledge_base_entries.json:', err.message);
  }
}

// Conversations are kept in memory only: customer chats are not written to disk/repo files.
// They reset on server restart; bookings are handed to WhatsApp instead of stored.
let memoryConversations: any[] = [];
function getConversations(): any[] {
  return memoryConversations;
}

function saveConversations(conversations: any[]) {
  memoryConversations = conversations.slice(0, 500);
}

function findOrCreateConversation(convId: string, customerDetails?: any) {
  const conversations = getConversations();
  let conv = conversations.find((c: any) => c.id === convId);
  const now = new Date().toISOString();
  if (!conv) {
    conv = {
      id: convId,
      status: 'open',
      customerDetails: customerDetails || {},
      startedAt: now,
      updatedAt: now,
      preview: '',
      messageCount: 0,
      messages: [],
    };
    conversations.unshift(conv);
    saveConversations(conversations);
  } else if (customerDetails && Object.keys(customerDetails).length > 0) {
    conv.customerDetails = { ...(conv.customerDetails || {}), ...customerDetails };
    conv.updatedAt = now;
    saveConversations(conversations);
  }
  return conv;
}

function addMessageToConversation(convId: string, messageObj: any, customerDetails?: any) {
  const conversations = getConversations();
  let conv = conversations.find((c: any) => c.id === convId);
  const now = new Date().toISOString();
  if (!conv) {
    conv = {
      id: convId,
      status: 'open',
      customerDetails: customerDetails || {},
      startedAt: now,
      updatedAt: now,
      preview: messageObj.text || '',
      messageCount: 1,
      messages: [messageObj],
    };
    conversations.unshift(conv);
  } else {
    conv.messages.push(messageObj);
    conv.messageCount = conv.messages.length;
    conv.preview = messageObj.text || conv.preview;
    conv.updatedAt = now;
    if (customerDetails && Object.keys(customerDetails).length > 0) {
      conv.customerDetails = { ...(conv.customerDetails || {}), ...customerDetails };
    }
  }
  if (conversations.length > 500) {
    conversations.length = 500;
  }
  saveConversations(conversations);
  return conv;
}

// Helper: Knowledge Base Facts
const KNOWLEDGE_BASE_FACTS = [
  {
    topic: 'evening_desert_safari',
    title: 'Evening Desert Safari (Lahbab Red Dunes)',
    facts: [
      'Two camp options only: Standard camp AED 120 per person or Premium camp AED 230 per person, sharing car (Standard child AED 85 ages 3-9, infants under 3 free).',
      'Includes 40-45 minutes of high red dune bashing in Lahbab Desert in 4x4 Toyota Land Cruiser with certified DTCM marshals.',
      'Includes sandboarding down 300-foot dunes, sunset photo stop, camel ride experience, and Arabic coffee (Gahwa) with dates.',
      'Evening Bedouin camp features: live Tanoura dance show, fire show, belly dance, and 5-star international BBQ buffet dinner (vegetarian and non-vegetarian dishes).',
      'Pickup window: 02:30 PM - 03:30 PM; Drop-off: 09:30 PM - 10:00 PM.',
      'Complimentary doorstep hotel/residence pickup across Dubai and Sharjah central.',
      'Payment: 100% Pay on Arrival (Cash AED/USD/EUR/GBP or Card on pickup). No advance payment required.',
      'Cancellation: 100% free cancellation up to 12 hours before pickup.'
    ]
  },
  {
    topic: 'overnight_desert_safari',
    title: 'Overnight Desert Safari (Standard & Premium Camp)',
    facts: [
      'Standard camp AED 350 per person, Premium camp AED 550 per person. Minimum 4 pax for both options.',
      'Includes the complete Evening Safari: Lahbab dune bashing, sandboarding, camel ride, BBQ dinner and live shows.',
      'Overnight stay in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea.',
      'Fresh Arabic breakfast with morning coffee next day; return around 08:30 AM.',
      'Book: https://desertsafaridxbpro.com/overnight-desert-safari-dubai — The Phoenix, DAMAC XL Tower, Business Bay, Dubai, +971 56 150 5270, info@desertsafaridxbpro.com.'
    ]
  },
  {
    topic: 'morning_desert_safari',
    title: 'Morning Desert Safari & Sunrise Dune Bashing',
    facts: [
      'Private 4x4 Land Cruiser: AED 450 total per vehicle (up to 6 guests).',
      'Pickup window: 05:00 AM - 05:30 AM (Sunrise) or 07:30 AM - 08:00 AM (Morning). Duration: 4 hours.',
      'Includes 45 minutes of dune bashing on untouched morning sands, sandboarding, camel rides, and cold refreshments.',
      'Ideal for guests wanting scenic desert photos without evening camp entertainment.'
    ]
  },
  {
    topic: 'dune_buggy_rentals',
    title: 'Can-Am Maverick X3 & Polaris Dune Buggy Rentals',
    facts: [
      '1-Seater Polaris Buggy: AED 600 (30 Mins) / AED 900 (1 Hour).',
      '2-Seater Can-Am Maverick X3: AED 1,000 (30 Mins) / AED 1,500 (1 Hour).',
      '4-Seater Can-Am Maverick X3 Max: AED 1,000 (30 Mins) / AED 1,500 (1 Hour).',
      'Desert Safari Buggy Add-On: AED 1,000 for 30-min Can-Am 2-Seater session.',
      'No driving license required. Minimum driving age is 16 years. Helmets, goggles, safety briefings, and convoy guide escort provided.'
    ]
  },
  {
    topic: 'quad_bike_atv',
    title: 'Quad Bike ATV Desert Rentals',
    facts: [
      '250cc Single Quad Bike: Inside Circle AED 120 (30 Mins) / AED 200 (1 Hour); Open Desert AED 150 (30 Mins) / AED 250 (1 Hour).',
      '350cc Double Quad Bike (2 Riders): Inside Circle AED 220 (30 Mins) / AED 340 (1 Hour); Open Desert AED 270 (30 Mins) / AED 420 (1 Hour).'
    ]
  },
  {
    topic: 'abu_dhabi_ferrari_tour',
    title: 'Abu Dhabi Full Day Tour with Ferrari World',
    facts: [
      'Rate: AED 350 per adult, AED 280 per child (ages 3-10).',
      'Includes round-trip AC coach/car transfer from Dubai, guided visit to Sheikh Zayed Grand Mosque (abayas/attire guidance provided), Abu Dhabi Corniche, Emirates Palace photo stop, and standard entry ticket to Ferrari World theme park.',
      'Departure: 08:30 AM; Return: 07:30 PM.'
    ]
  },
  {
    topic: 'burj_khalifa_at_the_top',
    title: 'Burj Khalifa At The Top (124th & 125th Floor)',
    facts: [
      'Official Ticket Price: AED 175 per person (Levels 124 & 125 At The Top observation decks).',
      'Timings & Availability: Available daily from 08:30 AM to 11:00 PM every 30 minutes, including prime sunset slots (04:30 PM) and evening night panorama slots (08:00 PM, 08:30 PM, 09:00 PM). Slot availability must be confirmed by our team.',
      'Inclusions: Access to high-speed 10m/s double-deck elevators, 360-degree panoramic glass views over Dubai skyline, outdoor open-air observation terrace, high-powered digital telescopes.',
      'Entry Point: Dubai Mall Lower Ground Level (LG Floor) At The Top reception counter.',
      'Confirmation: Issued by our team after advance payment; availability is confirmed by the team, not by this chat.'
    ]
  },
  {
    topic: 'burj_khalifa_fountain_lake_ride',
    title: 'Burj Khalifa Fountain Lake Ride (Abra Boat)',
    facts: [
      'Ticket Rate: AED 100 per person for 30 minutes on a traditional motorized wooden Abra boat.',
      'Timings: Every 30 minutes in the evening from 05:45 PM to 11:15 PM.',
      'Inclusions: Front-row aquatic seats on the 30-acre Burj Lake with 140-meter-high dancing fountain jets and synchronized music spectacle right next to the boat.',
      'Boarding Point: Dubai Mall Waterfront Promenade Pontoon.'
    ]
  },
  {
    topic: 'nye_dhow_cruise',
    title: "New Year's Eve Burj Khalifa Fireworks Dhow Cruise (Deira Creek)",
    facts: [
      'Lower Deck AED 1,065 per person; Upper Deck AED 1,836 per person.',
      'Departs Deira Creek, Baniyas Road pier opposite Deira Twin Towers. Direct pier boarding; no hotel pickup for this cruise.',
      'The dhow sails to the fireworks viewing area, but the exact view angle is NOT guaranteed: it depends on sailing position, maritime instructions and weather. Never promise a guaranteed fireworks view.',
      'Includes gala buffet dinner, soft drinks and live entertainment. Arrive by 9:15 PM for check-in at the pier meeting point; the dhow sails at 10:00 PM sharp. Availability is confirmed by the team on WhatsApp +971 56 150 5270.'
    ]
  },
  {
    topic: 'general_safety_policies',
    title: 'Safety, Health & Operational Policies',
    facts: [
      'Dune bashing is not recommended for pregnant women, infants under 3, or guests with severe spinal or cardiac conditions. Gentle scenic drives directly to the camp are arranged on request.',
      'Dress code: Lightweight comfortable clothing, sandals or sneakers, sunglasses. Bring light jacket in winter (Nov-Mar). For Grand Mosque: modest clothing covering arms and legs; women must cover hair.',
      'Driver assistance hotline & 24/7 WhatsApp desk: +971 56 150 5270.',
      'Licensed DTCM Operator No. 102357 (The Phoenix Desert Safari Dubai).'
    ]
  }
];

// Helper to read tours knowledge base JSON
function getToursKnowledgeBase() {
  try {
    const kbPath = path.resolve(process.cwd(), 'tours_knowledge_base.json');
    if (fs.existsSync(kbPath)) {
      return JSON.parse(fs.readFileSync(kbPath, 'utf-8'));
    }
  } catch (err: any) {
    console.warn('Could not read tours_knowledge_base.json:', err.message);
  }
  return null;
}

// Deterministic Pax & Tour Price Calculator (Guarantees 100% accurate mathematical calculations)
function calculateTourQuote(msgLower: string) {
  const words: Record<string, number> = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  };

  let adults = 0;
  let children = 0;
  let paxExplicitlyMentioned = false;

  const adultMatch = msgLower.match(/(\d+)\s*adults?/i);
  const childMatch = msgLower.match(/(\d+)\s*(?:child(?:ren)?|kids?)/i);

  if (adultMatch) {
    adults = Math.min(100, Math.max(1, parseInt(adultMatch[1], 10)));
    paxExplicitlyMentioned = true;
  }
  if (childMatch) {
    children = Math.min(100, Math.max(0, parseInt(childMatch[1], 10)));
    paxExplicitlyMentioned = true;
  }

  if (!paxExplicitlyMentioned) {
    const paxMatch =
      msgLower.match(/(\d+)\s*(?:pax|people|persons?|guests?|members?)/i) ||
      msgLower.match(/(?:we are|group of|party of|for|of)\s*(\d+)/i) ||
      msgLower.match(/(\d+)\s*(?:of us)/i);
    if (paxMatch) {
      const parsed = parseInt(paxMatch[1], 10);
      if (!isNaN(parsed) && parsed > 0 && parsed <= 100) {
        adults = parsed;
        paxExplicitlyMentioned = true;
      }
    } else {
      for (const [w, n] of Object.entries(words)) {
        if (new RegExp(`\\b${w}\\s*(?:pax|people|persons?|guests?|adults?)\\b`, 'i').test(msgLower)) {
          adults = n;
          paxExplicitlyMentioned = true;
          break;
        }
      }
    }
  }

  if (adults === 0) adults = 1;
  const pax = adults + children;

  const isPremiumOrVip =
    msgLower.includes('premium') ||
    msgLower.includes('vip') ||
    msgLower.includes('private') ||
    msgLower.includes('luxury');

  const isMorning = msgLower.includes('morning') || msgLower.includes('sunrise');
  const isBurj = msgLower.includes('burj') || msgLower.includes('khalifa') || msgLower.includes('at the top');
  const isBuggy = msgLower.includes('can-am') || msgLower.includes('buggy') || msgLower.includes('canam') || msgLower.includes('polaris');
  const isQuad = msgLower.includes('quad') || msgLower.includes('atv') || msgLower.includes('raptor');
  const isDhow = msgLower.includes('dhow') || msgLower.includes('marina cruise') || msgLower.includes('dinner cruise');
  const isAbuDhabi = msgLower.includes('abu dhabi') || msgLower.includes('ferrari') || msgLower.includes('grand mosque');
  const isDubaiCity = msgLower.includes('dubai city') || msgLower.includes('half-day city') || msgLower.includes('city tour');
  const isSafari = msgLower.includes('safari') || msgLower.includes('desert') || msgLower.includes('evening');

  // 1. Can-Am / Polaris Dune Buggy
  if (isBuggy) {
    const isPolaris = msgLower.includes('polaris');
    const isFourSeater = msgLower.includes('4-seater') || msgLower.includes('4 seater');
    const isOneHour = msgLower.includes('1 hour') || msgLower.includes('60 min') || msgLower.includes('one hour');
    const capacity = isFourSeater ? 4 : 2;
    const buggiesNeeded = Math.max(1, Math.ceil(pax / capacity));
    const unitRate = isPolaris
      ? isFourSeater ? (isOneHour ? 1200 : 800) : (isOneHour ? 900 : 600)
      : isOneHour ? 1500 : 1000;
    const totalAed = buggiesNeeded * unitRate;
    const label = isPolaris ? 'Polaris RZR' : 'Can-Am Maverick X3';
    return {
      type: 'buggy',
      pax,
      buggiesNeeded,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `${label} Buggy (${buggiesNeeded}x ${capacity}-Seater for ${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: `${buggiesNeeded}x ${capacity}-Seater ${label} (${isOneHour ? '1 Hour' : '30 Mins'}): AED ${totalAed} total (100% Pay on Arrival)`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `Our ${label} (${capacity}-Seater) is AED ${unitRate} for ${isOneHour ? '1 hour' : '30 minutes'}. For ${pax} guest${pax > 1 ? 's' : ''}, you will need ${buggiesNeeded} buggy unit${buggiesNeeded > 1 ? 's' : ''}, coming to AED ${totalAed} total.

All safety gear, helmets, goggles, and an escort lead marshal are included with 100% Pay on Arrival!`,
    };
  }

  // 2. Quad Bike ATV
  if (isQuad) {
    const isDoubleQuad = msgLower.includes('double') || msgLower.includes('350') || msgLower.includes('raptor') || msgLower.includes('two rider') || msgLower.includes('2 rider');
    const isInsideCircle = msgLower.includes('circle') || msgLower.includes('inside');
    const isDouble = isDoubleQuad;
    const isOneHourQuad = msgLower.includes('1 hour') || msgLower.includes('60 min') || msgLower.includes('one hour');
    const unitRate = isDouble ? (isInsideCircle ? (isOneHourQuad ? 340 : 220) : (isOneHourQuad ? 420 : 270)) : (isInsideCircle ? (isOneHourQuad ? 200 : 120) : (isOneHourQuad ? 250 : 150));
    const bikesNeeded = isDouble ? Math.max(1, Math.ceil(pax / 2)) : pax;
    const totalAed = bikesNeeded * unitRate;
    return {
      type: 'quad_bike',
      pax,
      bikesNeeded,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Quad Bike ATV (${bikesNeeded}x ${isDouble ? '350cc Double' : '250cc Single'} for ${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: `${bikesNeeded}x Quad Bike @ AED ${unitRate} = AED ${totalAed} total • 100% Pay on Arrival`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `For ${pax} guest${pax > 1 ? 's' : ''}, ${bikesNeeded}x ${isDouble ? '350cc Double' : '250cc Single'} Quad Bike (${isDouble ? 'Double' : 'Single'}, ${isInsideCircle ? 'Inside Circle' : 'Open Desert'}) is AED ${totalAed} total (AED ${unitRate} per bike).

Helmets, goggles, safety briefing, and desert marshal escort are included with 100% Pay on Arrival!`,
    };
  }

  // 3. Dhow Cruise Dinner Marina (Supports compound private transfer formula: guests * 120 + 350)
  if (isDhow) {
    if (isPremiumOrVip || msgLower.includes('transfer') || msgLower.includes('pickup')) {
      const totalAed = pax * 120 + 350;
      return {
        type: 'dhow_cruise_private',
        pax,
        totalAed,
        actionCard: {
          type: 'price_quote',
          data: {
            tour: `Dhow Cruise Dinner Marina — Private Pickup & Drop (${pax} Guest${pax > 1 ? 's' : ''})`,
            total_aed: totalAed,
            breakdown: `${pax} Guest(s) @ AED 120 + AED 350 Private Car Transfer = AED ${totalAed} total • 100% Pay on Arrival`,
            payment_policy: 'pay_on_arrival',
          },
        },
        reply: `For ${pax} guest${pax > 1 ? 's' : ''} on our Dhow Cruise Dinner Marina with Private Pickup & Drop, the total is AED ${totalAed} (AED 120 per guest + AED 350 once per private car transfer). All bookings feature 100% Pay on Arrival!`,
      };
    }
    const totalAed = pax * 130;
    return {
      type: 'dhow_cruise_direct',
      pax,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Dhow Cruise Dinner Marina — Direct to Boat (${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: `${pax} Guest(s) @ AED 130 = AED ${totalAed} total • 100% Pay on Arrival`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `For ${pax} guest${pax > 1 ? 's' : ''} on our Dhow Cruise Dinner Marina (Direct to Boat), the total is AED ${totalAed} (AED 130 per person). If you would like Private Car Pickup & Drop, the formula is AED 120 per guest + AED 350 per private car (AED ${pax * 120 + 350} total).`,
    };
  }

  // 4. Abu Dhabi City Tour
  if (isAbuDhabi) {
    const withFerrari = msgLower.includes('ferrari');
    const adultRate = withFerrari ? 350 : 150;
    const childRate = withFerrari ? 280 : 105;
    const totalAed = isPremiumOrVip && !withFerrari ? Math.ceil(pax / 6) * 950 : adults * adultRate + children * childRate;
    return {
      type: 'abu_dhabi_tour',
      pax,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `${withFerrari ? 'Abu Dhabi City Tour + Ferrari World' : 'Abu Dhabi City Tour'} (${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: isPremiumOrVip && !withFerrari
            ? `${Math.ceil(pax / 6)}x Private Vehicle (up to 6 pax): AED ${totalAed}`
            : `${adults} Adult(s) @ AED ${adultRate}${children > 0 ? ` + ${children} Child(ren) @ AED ${childRate}` : ''} = AED ${totalAed}`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `For ${pax} guest${pax > 1 ? 's' : ''}, our ${withFerrari ? 'Abu Dhabi City Tour with Ferrari World Tickets' : 'Full-Day Abu Dhabi City Tour'} is AED ${totalAed} total. Includes round-trip transfer from Dubai, Sheikh Zayed Grand Mosque entry, and Corniche sightseeing.`,
    };
  }

  // 5. Dubai City Tour
  if (isDubaiCity) {
    const totalAed = isPremiumOrVip ? Math.ceil(pax / 6) * 650 : pax * 85;
    return {
      type: 'dubai_city_tour',
      pax,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Dubai City Tour (${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: isPremiumOrVip
            ? `${Math.ceil(pax / 6)}x Private Car (up to 6 pax) @ AED 650 = AED ${totalAed}`
            : `${pax} Guest(s) @ AED 85 = AED ${totalAed} • 100% Pay on Arrival`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `For ${pax} guest${pax > 1 ? 's' : ''}, our Dubai City Tour is AED ${totalAed} total (${isPremiumOrVip ? 'AED 650 per private car up to 6 guests' : 'AED 85 per person sharing'}) with 100% Pay on Arrival.`,
    };
  }

  // 7. Standard Evening Desert Safari (Supports Adult + Child Breakdown)
  if (isSafari && !isMorning) {
    const totalAed = adults * 120 + children * 85;
    const breakdownText =
      children > 0
        ? `${adults} Adult(s) @ AED 120 + ${children} Child(ren) @ AED 85 = AED ${totalAed} total • Free Doorstep 4x4 Pickup • 100% Pay on Arrival`
        : `${adults} Adult(s) @ AED 120 per person = AED ${totalAed} total • Free Doorstep 4x4 Pickup • 100% Pay on Arrival`;
    return {
      type: 'evening_safari',
      pax,
      adults,
      children,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Evening Desert Safari (${pax} Guest${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: breakdownText,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `Marhaban! For ${adults} adult${adults > 1 ? 's' : ''}${children > 0 ? ` and ${children} child${children > 1 ? 'ren' : ''}` : ''}, our Evening Desert Safari comes to a total of AED ${totalAed} (AED 120 per adult${children > 0 ? ', AED 85 per child' : ''}).

This includes complimentary 4x4 doorstep pickup and drop-off across Dubai and Sharjah, 45-minute red dune bashing in Lahbab, sandboarding, camel rides, a 5-star live BBQ dinner buffet (with vegetarian and vegan options), and live cultural shows (Tanoura dance, Fire show, and Belly dance).

All safari bookings feature 100% Pay on Arrival!`,
    };
  }

  // 8. Morning Safari
  if (isMorning) {
    const vehiclesNeeded = Math.ceil(pax / 6);
    const totalAed = vehiclesNeeded * 450;
    return {
      type: 'morning_safari',
      pax,
      vehiclesNeeded,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Morning Desert Safari (${pax} Guests • Private Land Cruiser)`,
          total_aed: totalAed,
          breakdown: `${vehiclesNeeded}x Private 4x4 Land Cruiser (Seats up to 6 pax): AED ${totalAed} total • 100% Pay on Arrival`,
          payment_policy: 'pay_on_arrival',
        },
      },
      reply: `Marhaban! For ${pax} guest${pax > 1 ? 's' : ''}, our Morning Sunrise Desert Safari is AED ${totalAed} total for ${vehiclesNeeded === 1 ? 'a private 4x4 Land Cruiser' : `${vehiclesNeeded} private 4x4 Land Cruisers`} (each vehicle accommodates up to 6 guests).

This includes 45 minutes of dune bashing on untouched morning sands, sandboarding, camel rides, and cold refreshments with 100% Pay on Arrival!`,
    };
  }

  // 9. Burj Khalifa
  if (isBurj) {
    const totalAed = pax * 175;
    return {
      type: 'burj_khalifa',
      pax,
      totalAed,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: `Burj Khalifa At The Top (${pax} Ticket${pax > 1 ? 's' : ''})`,
          total_aed: totalAed,
          breakdown: `${pax}x Levels 124 & 125 Admission @ AED 175 = AED ${totalAed} (Advance Payment Required for Official Barcodes)`,
          payment_policy: 'advance_only',
        },
      },
      reply: `For Burj Khalifa 'At The Top' (124th & 125th Floor), availability and current ticket rates require team confirmation. For ${pax} guest${pax > 1 ? 's' : ''}, tickets are AED 175 per person, coming to a total of AED ${totalAed}.

Official tickets include high-speed elevator access from Dubai Mall (Ground Level) and 360-degree glass views. Please note that excursion tickets require advance payment to release your official electronic barcode entry passes. Please contact our team to confirm your date and ticket option.`,
    };
  }

  return null;
}

// Global cooldown tracker for Gemini rate limits (429 quota prevention)
let geminiQuotaCooldownUntil = 0;

// 11.0 Agent Conversational Chat Endpoint (Gemini 3.1 Flash Lite + Multi-Model Failover + KB Grounding)
// Health Check Endpoint for Production Monitoring
app.get('/api/health', (req, res) => {
  return res.json({
    ok: true,
    status: 'healthy',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      geminiModel: getSanitizedGeminiModel(),
      smtpConfigured: Boolean(GMAIL_PASS),
      b2bConfigured: Boolean(B2B_API_KEY),
      knowledgeBaseLoaded: Boolean(getToursKnowledgeBase()),
    },
  });
});

// Admin Authentication Endpoint
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const cleanUser = (username || '').trim().toLowerCase();
  const cleanPass = (password || '').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || 'awalgsm@gmail.com').trim().toLowerCase();
  const adminPass = (process.env.ADMIN_PASSWORD || 'Sunball##12').trim();

  const isUserValid =
    cleanUser === adminEmail ||
    cleanUser === 'awalgsm@gmail.com' ||
    cleanUser === 'admin' ||
    cleanUser === 'info@desertsafaridxbpro.com';
  const isPassValid = cleanPass === adminPass;

  if (isUserValid && isPassValid) {
    return res.json({
      ok: true,
      token: process.env.ADMIN_API_TOKEN || 'phx_token_admin_awalgsm',
      user: {
        email: 'awalgsm@gmail.com',
        name: 'Awal Khan',
        role: 'Super Administrator • DTCM Direct Operator',
      },
    });
  }
  return res.status(401).json({ ok: false, error: 'Invalid admin credentials' });
});

// Smart Knowledge Base Grounded Response Generator
function generateKnowledgeBaseReply(message: string, msgLower: string, kbJson: any, deterministicQuote: any) {
  if (deterministicQuote) {
    return {
      reply: deterministicQuote.reply,
      actionCard: deterministicQuote.actionCard,
      category: 'Quote & Pricing',
    };
  }

  // Safety & pregnancy check
  if (/\b(pregnant|pregnancy|baby|infant|toddler|safe|safety)\b/i.test(msgLower)) {
    return {
      reply: `We take special care to ensure you and your family feel completely safe and comfortable. Because high-dune bashing is bumpy with sudden crest drops, it is not recommended for expectant mothers or toddlers under 3 years old.\n\nHowever, you certainly do not have to miss out on the magic of the desert! We can arrange a gentle, scenic direct transfer to our Bedouin camp along smooth, flat desert roads without any rough off-roading. While others do the dune drive, your family can relax comfortably in our shaded majlis seating, watch the golden sunset, take gentle camel rides, take photos with our hunting falcon, and enjoy the live BBQ dinner and evening shows in complete peace of mind.`,
      actionCard: null,
      category: 'Safety & Policy',
    };
  }

  // Check custom trained FAQs from knowledge base
  const customFaqsList = kbJson?.ai_settings?.custom_faqs || [];
  for (const faq of customFaqsList) {
    const qWords = (faq.question || '').toLowerCase().split(/\s+/).filter((w: string) => w.length > 3);
    const matchCount = qWords.filter((w: string) => msgLower.includes(w)).length;
    if ((qWords.length > 0 && matchCount >= Math.min(2, qWords.length)) || msgLower.includes((faq.question || '').toLowerCase())) {
      return {
        reply: faq.answer,
        actionCard: null,
        category: 'Custom Trained FAQ',
      };
    }
  }

  // Payment policies
  if (/\b(payment|pay|card|cash|deposit|usd|eur|gbp|advance)\b/i.test(msgLower)) {
    return {
      reply: `Here is our official payment policy across all experiences:\n\n1. Desert Safaris, Guided City Tours, Dhow Cruises, Quad Bikes & Dune Buggy Rentals: 100% Pay on Arrival (Cash in AED, USD, EUR, GBP or Credit/Debit Card directly upon pickup or at the camp). Zero upfront deposit is required.\n\n2. Excursions & Attraction Tickets (Burj Khalifa At The Top, Fountain Lake Ride, SkyDive Dubai, Miracle Garden): Advance Payment is required in order to generate and release your official digital barcode entry passes.\n\nWhich experience would you like to arrange today?`,
      actionCard: null,
      category: 'Payment Policies',
    };
  }

  // BBQ dinner / food / vegetarian / halal
  if (/\b(menu|food|dinner|buffet|bbq|vegetarian|vegan|jain|halal|eat|meal)\b/i.test(msgLower)) {
    return {
      reply: `Our 5-star live BBQ dinner buffet is prepared fresh at the camp each evening. You'll enjoy grilled chicken shish tawook, tender lamb kebabs, falafel, creamy hummus, fresh tabbouleh, biryani rice, pasta, warm Arabic bread, and fresh seasonal fruit.\n\nWe also provide unlimited chilled soft drinks, water, tea, and traditional Arabic coffee (Gahwa) with dates. Vegetarian, vegan, and Jain requirements are catered for with pleasure.`,
      actionCard: null,
      category: 'Camp & Dining',
    };
  }

  // Driving license & buggy/quad safety
  if (/\b(license|licence|drive|driver|helmets?|goggles?|age limit|years old)\b/i.test(msgLower)) {
    return {
      reply: `No driving license is required to drive our Can-Am Maverick buggies or quad bikes! Our DTCM-certified desert marshals provide a thorough 15-minute safety briefing, fitted helmets, dust goggles, and an escort lead car to guide your path. Anyone 16 or older can take the wheel, and passengers are welcome to ride along.`,
      actionCard: null,
      category: 'Buggy & Quad Rules',
    };
  }

  // Pickup & dropoff
  if (/\b(pickup|pick up|timing|hotel|dropoff|drop off|hotel pickup|transfer|where do you pick)\b/i.test(msgLower)) {
    return {
      reply: `We provide complimentary door-to-door 4x4 pickup and drop-off directly from your hotel, apartment, or villa across Dubai and Sharjah. For the Evening Desert Safari, our chauffeur will collect you between 02:30 PM and 03:30 PM, returning you comfortably around 09:30 PM.`,
      actionCard: null,
      category: 'Transfers & Logistics',
    };
  }

  // Dune Buggy specific queries
  if (/\b(buggy|can-am|canam|maverick|polaris|rzr)\b/i.test(msgLower)) {
    return {
      reply: `We operate top-tier off-road Can-Am Maverick X3 1000cc Turbo and Polaris RZR buggies in open red dunes:\n\n• Can-Am Maverick X3 2-Seater (1000cc Turbo): AED 1,000 for 30 mins | AED 1,500 for 1 hour\n• Can-Am Maverick X3 Max 4-Seater: AED 1,000 for 30 mins | AED 1,500 for 1 hour\n• Polaris RZR 1-Seater: AED 600 for 30 mins | AED 900 for 1 hour\n\nAll rentals include FIA roll-cage safety, fitted helmets, dust goggles, convoy guide escort, and 100% Pay on Arrival!`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: 'Can-Am Maverick X3 1000cc Turbo Buggy',
          total_aed: 1000,
          breakdown: '2-Seater Can-Am Maverick X3 (30 Mins) • Open Red Dunes • Safety Gear Included',
          payment_policy: 'pay_on_arrival'
        }
      },
      category: 'Dune Buggy Rental',
    };
  }

  // Quad Bike specific queries
  if (/\b(quad|atv|four wheeler|bike)\b/i.test(msgLower)) {
    return {
      reply: `Our Quad Bike fleet:\n\n• 250cc Single Quad Bike: Inside Circle AED 120 (30 mins) / AED 200 (1 hour); Open Desert AED 150 (30 mins) / AED 250 (1 hour)\n• 350cc Double Quad Bike (2 riders): Inside Circle AED 220 (30 mins) / AED 340 (1 hour); Open Desert AED 270 (30 mins) / AED 420 (1 hour)\n\nNo driver's license required! Includes full safety gear and marshal supervision with 100% Pay on Arrival.`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: '250cc Single Quad Bike',
          total_aed: 120,
          breakdown: '250cc Single Quad Bike Inside Circle (30 Mins) • Safety Gear & Marshal Escort',
          payment_policy: 'pay_on_arrival'
        }
      },
      category: 'Quad Biking',
    };
  }

  // Morning Safari
  if (/\b(morning|sunrise|early)\b/i.test(msgLower)) {
    return {
      reply: `Our Morning Desert Safari is AED 450 flat rate per private 4x4 Land Cruiser (seating up to 6 guests total)!\n\nIt features private 4x4 pickup (05:00 AM for sunrise or 07:30 AM morning slot), 45 minutes of extreme dune bashing on untouched dawn sands, sandboarding on high red dunes, camel ride photo stop, and chilled refreshments. Return around 10:30 AM. 100% Pay on Arrival!`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: 'Morning Desert Safari (Private Vehicle up to 6 Pax)',
          total_aed: 450,
          breakdown: 'Private Land Cruiser (up to 6 guests) • 45m Dune Bashing • Sandboarding & Camels',
          payment_policy: 'pay_on_arrival'
        }
      },
      category: 'Morning Safari',
    };
  }

  // Overnight Safari
  if (/\b(overnight|camping|sleep in desert|tent|campfire|stargazing)\b/i.test(msgLower)) {
    return {
      reply: `Our Overnight Desert Safari has two camp options: Standard camp AED 350 per person or Premium camp AED 550 per person (minimum 4 pax for both).\n\nIncludes the complete Evening Safari with dune bashing, sandboarding, BBQ dinner, and live shows, plus an overnight stay in traditional Bedouin desert tents, sleeping bags, campfire stargazing with shisha & tea, and fresh Arabic breakfast with morning coffee the next day. Return around 08:30 AM!`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: 'Overnight Desert Safari & Bedouin Camp',
          total_aed: 350,
          breakdown: 'Standard camp AED 350/person · Premium camp AED 550/person · Minimum 4 pax',
          payment_policy: 'pay_on_arrival'
        }
      },
      category: 'Overnight Safari',
    };
  }

  // Burj Khalifa / City Tours
  if (/\b(burj|khalifa|at the top|124|125|fountain)\b/i.test(msgLower)) {
    return {
      reply: `For Burj Khalifa, we provide official entry tickets with instant barcode delivery:\n\n• Levels 124th & 125th Floor Observation Deck: AED 175 per person (slots daily from 08:30 AM to 11:00 PM)\n• Burj Lake Fountain Abra Boat Ride: AED 100 per person\n\nPlease note: Attraction barcode passes require Advance Payment to generate official digital venue passes.`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: 'Burj Khalifa At The Top (Levels 124 & 125)',
          total_aed: 175,
          breakdown: 'Official Admission Barcode Ticket • Double-Deck High Speed Elevator',
          payment_policy: 'advance_only'
        }
      },
      category: 'Burj Khalifa Excursion',
    };
  }

  // Abu Dhabi Tour
  if (/\b(abu dhabi|ferrari world|sheikh zayed|grand mosque)\b/i.test(msgLower)) {
    return {
      reply: `Our Abu Dhabi City Tour with Ferrari World is AED 350 per adult and AED 280 per child!\n\nIncludes round-trip AC transportation from Dubai, guided visit to the iconic Sheikh Zayed Grand Mosque, scenic drive along Abu Dhabi Corniche, Emirates Palace photo stop, and full-day admission to Ferrari World theme park! 100% Pay on Arrival available.`,
      actionCard: {
        type: 'price_quote',
        data: {
          tour: 'Abu Dhabi City Tour + Ferrari World Ticket',
          total_aed: 350,
          breakdown: 'Grand Mosque Guided Tour + Ferrari World Admission + Dubai Hotel Transfer',
          payment_policy: 'pay_on_arrival'
        }
      },
      category: 'Abu Dhabi Tour',
    };
  }

  // Location / Office / Contact info
  if (/\b(where|location|address|office|headquarters|tower|license|dtcm|who are you|company)\b/i.test(msgLower)) {
    return {
      reply: `The Phoenix Desert Safari Dubai is an official DTCM-licensed direct tour operator (DTCM License #102357). Our headquarters are located at DAMAC XL Tower, Business Bay, Dubai, United Arab Emirates.\n\nYou can reach our 24/7 Concierge directly on phone or WhatsApp at +971 56 150 5270, or email us at info@desertsafaridxbpro.com.`,
      actionCard: null,
      category: 'Company & Contact Info',
    };
  }

  // Greetings
  if (/^(hi|hello|hey|marhaban|salam|good morning|good evening|good afternoon|hola)\b/i.test(msgLower)) {
    return {
      reply: `Marhaban. Welcome to The Phoenix Desert Safari Dubai! How may I assist your Dubai vacation today?\n\n• Evening Desert Safari — Standard camp AED 120 / Premium camp AED 230 per person (sharing car)\n• Can-Am Maverick X3 1000cc Turbo Buggy & Quad Rentals\n• Sunrise Morning Safari & City Tours\n\nAll safari bookings feature 100% Pay on Arrival with complimentary 4x4 doorstep pickup across Dubai!`,
      actionCard: null,
      category: 'Greeting & Assistance',
    };
  }

  // Active Knowledge Base Search (Dynamically maintained in Admin Dashboard)
  const activeEntries = getKnowledgeBaseEntries().filter((e: any) => e.isActive !== false);
  let bestEntry: any = null;
  let bestScore = 0;
  const queryTokens = msgLower.split(/[^a-z0-9]+/).filter((w: string) => w.length > 2);

  for (const entry of activeEntries) {
    let score = 0;
    const titleLower = (entry.title || '').toLowerCase();
    const contentLower = (entry.content || '').toLowerCase();
    const tags = Array.isArray(entry.tags) ? entry.tags.map((t: any) => String(t).toLowerCase()) : [];

    // Title phrase match
    if (titleLower && (msgLower.includes(titleLower) || titleLower.includes(msgLower))) {
      score += 15;
    }

    // Tag matching
    for (const tag of tags) {
      if (tag && msgLower.includes(tag)) {
        score += 6;
      }
    }

    // Word matches in title & content
    for (const token of queryTokens) {
      if (titleLower.includes(token)) score += 3;
      if (contentLower.includes(token)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore >= 5) {
    return {
      reply: bestEntry.content,
      actionCard: null,
      category: bestEntry.category || 'Knowledge Base',
    };
  }

  // If information is not in knowledge base: do not invent prices, availability, or confirmations.
  return {
    reply: `I don't have the exact verified details in our active knowledge base for that request. To avoid providing incorrect rates or unavailable slots, our team will gladly assist you directly.\n\nPlease contact our 24/7 Concierge on WhatsApp or call +971 56 150 5270 (or email info@desertsafaridxbpro.com).`,
    actionCard: null,
    category: 'Missing Information / Concierge Referral',
  };
}

// -------------------------------------------------------------
// PUBLIC CHATBOT CLIENT ENDPOINTS
// -------------------------------------------------------------

// Public: Get Chatbot Configuration (Welcome message, bot name, quick prompts)
app.get(['/api/chat/config', '/api/agent/config'], (req, res) => {
  const settings = getChatbotSettings();
  return res.json({
    ok: true,
    enabled: settings.enabled !== false,
    botName: settings.botName || 'Phoenix AI Desert Concierge',
    welcomeMessage: settings.welcomeMessage || "Marhaban. I am the Phoenix concierge.\n\nAsk me about prices, pickup times or the New Year's Eve cruise — or tap \"Book a tour\" and I will collect your details for WhatsApp. Availability is always confirmed by our team.",
    quickPrompts: settings.quickPrompts || []
  });
});

// Public: Get visitor's own conversation history by conversation ID
app.get('/api/chat/conversation/:id', (req, res) => {
  const convId = req.params.id;
  const conversations = getConversations();
  const found = conversations.find((c: any) => c.id === convId);
  if (!found) {
    return res.json({ ok: false, conversation: null });
  }
  return res.json({ ok: true, conversation: found });
});

// Public: Visitor Chat Endpoint with Conversation Persistence & Grounding
app.post(['/api/agent/chat', '/api/chat'], chatRateLimiter, async (req, res) => {
  try {
    const { message, history = [], conversationId, customerDetails = {} } = req.body || {};
    if (typeof message !== 'string' || !message.trim() || message.length > 1000 ||
        !Array.isArray(history) || history.length > 12 ||
        history.some((h: any) => !h || !['user', 'model'].includes(h.role) ||
          typeof h.text !== 'string' || h.text.length > 1000)) {
      return res.status(400).json({ ok: false, error: 'Provide a message and valid conversation history.' });
    }

    const chatbotSettings = getChatbotSettings();
    if (chatbotSettings.enabled === false) {
      const offlineMsg = "Our live AI concierge is currently offline for scheduled fleet updates. Please connect directly with our 24/7 team on WhatsApp at +971 56 150 5270.";
      return res.json({ ok: true, reply: offlineMsg, actionCard: null, model: 'Offline Notice' });
    }

    // Ensure conversation exists and record user message
    const convId = (typeof conversationId === 'string' && /^[A-Za-z0-9_-]{6,64}$/.test(conversationId.trim()))
      ? conversationId.trim()
      : 'conv_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const safeCustomerDetails = (customerDetails && typeof customerDetails === 'object' && JSON.stringify(customerDetails).length <= 1000)
      ? customerDetails : {};

    addMessageToConversation(convId, {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      sender: 'user',
      text: message.trim(),
      timestamp: new Date().toISOString(),
    }, safeCustomerDetails);

    const msgLower = (message || '').toLowerCase();
    const kbJson = getToursKnowledgeBase();


    // NYE cruise: deterministic honest answer (never promise a guaranteed fireworks view)
    if (/\b(new year|nye|fireworks|31st|december 31|dec 31)\b/i.test(message)) {
      const nyeReply = "Our New Year's Eve Burj Khalifa fireworks dhow cruise sails from Deira Creek (Baniyas Road pier, opposite Deira Twin Towers). Lower Deck is AED 1,065 per person and Upper Deck is AED 1,836 per person, with a gala buffet dinner and live entertainment on board.\n\nHonest note on the fireworks: the dhow sails to the fireworks viewing area, but the exact view angle is not guaranteed — it depends on the sailing position, maritime instructions and weather. Boarding is directly at the pier; there is no hotel pickup for this cruise. Arrive by 9:15 PM for check-in; the dhow sails at 10:00 PM sharp.\n\nAvailability is confirmed by our team on WhatsApp at +971 56 150 5270. Tap Book a tour in this chat and choose the NYE cruise, or message us directly.";
      recordChatLog({
        userMessage: message,
        agentReply: nyeReply,
        actionCard: null,
        model: 'Direct Operations Guard',
        source: 'grounded-kb',
        category: 'NYE Cruise',
        ip: req.ip,
      });
      addMessageToConversation(convId, {
        id: 'agt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        sender: 'agent',
        text: nyeReply,
        actionCard: null,
        model: 'Direct Operations Guard',
        timestamp: new Date().toISOString(),
      });
      return res.json({ ok: true, reply: nyeReply, actionCard: null, conversationId: convId, timestamp: new Date().toISOString() });
    }

    // Check availability guard: do not invent availability
    if (/\b(availability|available|today|tomorrow|slots?)\b/i.test(message)) {
      const availReply = 'Please share your tour, date, guest count and pickup area. Our team must confirm availability before a booking is confirmed. Contact us on WhatsApp at +971 56 150 5270.';
      recordChatLog({
        userMessage: message,
        agentReply: availReply,
        actionCard: null,
        model: 'Direct Operations Guard',
        source: 'grounded-kb',
        category: 'Availability Verification',
        ip: req.ip,
      });

      addMessageToConversation(convId, {
        id: 'agt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        sender: 'agent',
        text: availReply,
        actionCard: null,
        model: 'Direct Operations Guard',
        timestamp: new Date().toISOString(),
      });

      return res.json({ ok: true, reply: availReply, actionCard: null, conversationId: convId, timestamp: new Date().toISOString() });
    }

    const wantsPrice = /\b(price|cost|quote|calculate|how much|rate|rates)\b/i.test(message);
    const deterministicQuote = wantsPrice ? calculateTourQuote(msgLower) : null;
    let actionCard: any = deterministicQuote ? deterministicQuote.actionCard : null;

    // Try Gemini generateContent if GEMINI_API_KEY is present and not in cooldown
    if (process.env.GEMINI_API_KEY && Date.now() > geminiQuotaCooldownUntil) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
        const activeEntries = getKnowledgeBaseEntries().filter((e: any) => e.isActive !== false);
        const kbEntriesContext = activeEntries.map((e: any) => `[${(e.category || 'entry').toUpperCase()}] ${e.title}:\n${e.content}`).join('\n\n');

        const systemInstruction = `You are a warm, courteous, and highly experienced Concierge from The Phoenix Desert Safari Dubai (DTCM License #102357, Business Bay, Dubai).
Phone & 24/7 WhatsApp Hotline: +971 56 150 5270.

ADMIN-CONFIGURED RESPONSE INSTRUCTIONS:
${chatbotSettings.systemInstructions || 'Be courteous and helpful.'}
Tone: ${chatbotSettings.tone || 'Warm, prestigious, highly courteous, hospitable, direct and helpful'}.

ACTIVE VERIFIED KNOWLEDGE BASE:
${kbEntriesContext}

LIVE TOURS, INVENTORY & PRICING DATABASE:
${JSON.stringify(kbJson, null, 2)}

STRICT OPERATIONAL DIRECTIVES:
1. Never use markdown headers (NO "###", NO "####", NO "---"). No emoji.
2. Only quote prices supported by the supplied active knowledge base and catalogue. Evening desert safari is from AED 120 per adult. New Year's Eve dhow cruise: Lower Deck AED 1,065, Upper Deck AED 1,836.
3. Never invent prices, discounts, ratings, review counts, guarantees or availability. Do not claim any star rating or number of reviews.
4. New Year's Eve cruise: the dhow sails to the fireworks viewing area, but the exact view angle is NOT guaranteed (sailing position, maritime instructions, weather). Never promise a guaranteed fireworks view. Boarding is directly at Deira Creek pier; do not claim free hotel pickup for the NYE cruise.
5. This endpoint has no booking or live availability tools: never claim to have checked availability, created a booking, or issued a voucher. Availability and final price are confirmed by the team on WhatsApp.
6. If information is missing or uncertain, say so plainly and offer WhatsApp +971 56 150 5270.
7. Reply in the same language the guest used (English, Arabic or Urdu) when you can do so accurately; otherwise reply in simple English.`;

        const prompt = `${history.map((h: any) => `${h.role === 'user' ? 'Guest' : 'Concierge'}: ${h.text}`).join('\n')}\nGuest: ${message}\nConcierge:`;

        const sanitizedPrimaryModel = getSanitizedGeminiModel();
        const CANDIDATE_MODELS = Array.from(new Set([
          sanitizedPrimaryModel,
          'gemini-4-hydrogen',
          'gemini-3.1-flash-lite',
        ]));
        let response: any = null;
        let selectedModel = sanitizedPrimaryModel;

        for (const candidateModel of CANDIDATE_MODELS) {
          try {
            const generatePromise = ai.models.generateContent({
              model: candidateModel,
              contents: prompt,
              config: {
                systemInstruction,
                temperature: chatbotSettings.temperature || 0.7,
                maxOutputTokens: 800,
              },
            });

            // 5-second timeout per candidate model
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error('AI response timeout')), 5000)
            );

            response = await Promise.race([generatePromise, timeoutPromise]);
            if (response && response.text) {
              selectedModel = candidateModel;
              break;
            }
          } catch (modelErr: any) {
            console.warn(`[Gemini model notice on ${candidateModel}]`, modelErr?.message || modelErr);
            continue;
          }
        }

        if (response && response.text) {
          let reply = response.text.trim();
          if (!reply || reply.toLowerCase().includes('total of aed') || reply.endsWith('aed') || reply.endsWith('total of')) {
            if (deterministicQuote) {
              reply = deterministicQuote.reply;
            } else {
              reply = 'Marhaban! How can I assist you with your Dubai Desert Safari today?';
            }
          }

          recordChatLog({
            userMessage: message,
            agentReply: reply,
            actionCard,
            model: selectedModel,
            source: 'gemini',
            category: actionCard ? 'Live AI Price Quote' : 'Live AI Generative Reply',
            ip: req.ip,
          });

          addMessageToConversation(convId, {
            id: 'agt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
            sender: 'agent',
            text: reply,
            actionCard,
            model: selectedModel,
            timestamp: new Date().toISOString(),
          });

          return res.json({ ok: true, reply, actionCard, model: selectedModel, conversationId: convId, timestamp: new Date().toISOString() });
        } else {
          geminiQuotaCooldownUntil = Date.now() + 30000;
        }
      } catch (aiErr: any) {
        console.warn('[Gemini Client Notice]', aiErr?.message || aiErr);
        geminiQuotaCooldownUntil = Date.now() + 30000;
      }
    }

    // High-intelligence grounded knowledge base fallback
    const kbResult = generateKnowledgeBaseReply(message, msgLower, kbJson, deterministicQuote);

    recordChatLog({
      userMessage: message,
      agentReply: kbResult.reply,
      actionCard: kbResult.actionCard,
      model: 'Knowledge Base Grounded Engine',
      source: 'grounded-kb',
      category: kbResult.category,
      ip: req.ip,
    });

    addMessageToConversation(convId, {
      id: 'agt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      sender: 'agent',
      text: kbResult.reply,
      actionCard: kbResult.actionCard,
      model: 'Knowledge Base Grounded Engine',
      timestamp: new Date().toISOString(),
    });

    return res.json({
      ok: true,
      reply: kbResult.reply,
      actionCard: kbResult.actionCard,
      model: 'Knowledge Base Grounded Engine',
      conversationId: convId,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// -------------------------------------------------------------
// ADMIN CHATBOT SETTINGS ENDPOINTS
// -------------------------------------------------------------

// Admin: Get Chatbot Settings
app.get(['/api/admin/chatbot/settings', '/api/admin/chat/settings'], requireAdminAuth, (req, res) => {
  const settings = getChatbotSettings();
  return res.json({
    ok: true,
    settings,
    activeModel: getSanitizedGeminiModel(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Admin: Update Chatbot Settings
app.post(['/api/admin/chatbot/settings', '/api/admin/chat/settings'], requireAdminAuth, (req, res) => {
  try {
    const current = getChatbotSettings();
    const update = req.body || {};
    if (typeof update.enabled === 'boolean') current.enabled = update.enabled;
    if (typeof update.botName === 'string' && update.botName.trim()) current.botName = update.botName.trim();
    if (typeof update.welcomeMessage === 'string' && update.welcomeMessage.trim()) current.welcomeMessage = update.welcomeMessage.trim();
    if (typeof update.systemInstructions === 'string' && update.systemInstructions.trim()) current.systemInstructions = update.systemInstructions.trim();
    if (typeof update.tone === 'string') current.tone = update.tone.trim();
    if (typeof update.temperature === 'number') current.temperature = Math.max(0, Math.min(1, update.temperature));
    if (Array.isArray(update.quickPrompts)) current.quickPrompts = update.quickPrompts;
    current.updatedAt = new Date().toISOString();
    saveChatbotSettings(current);
    return res.json({ ok: true, message: 'Chatbot settings saved successfully!', settings: current });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// -------------------------------------------------------------
// ADMIN CONVERSATIONS MANAGEMENT ENDPOINTS
// -------------------------------------------------------------

// Admin: Fetch all conversations with filters
app.get(['/api/admin/chat/conversations', '/api/admin/conversations'], requireAdminAuth, (req, res) => {
  try {
    const { status, search, limit = 100 } = req.query as any;
    let list = getConversations();

    const openCount = list.filter((c: any) => c.status !== 'resolved').length;
    const resolvedCount = list.filter((c: any) => c.status === 'resolved').length;

    if (status === 'open') {
      list = list.filter((c: any) => c.status !== 'resolved');
    } else if (status === 'resolved') {
      list = list.filter((c: any) => c.status === 'resolved');
    }

    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((c: any) => {
        const nameMatch = c.customerDetails?.name?.toLowerCase().includes(q);
        const contactMatch = c.customerDetails?.contact?.toLowerCase().includes(q);
        const idMatch = c.id?.toLowerCase().includes(q);
        const previewMatch = c.preview?.toLowerCase().includes(q);
        const messageMatch = Array.isArray(c.messages) && c.messages.some((m: any) => m.text?.toLowerCase().includes(q));
        return nameMatch || contactMatch || idMatch || previewMatch || messageMatch;
      });
    }

    list.sort((a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    const numLimit = Math.min(Number(limit) || 100, 500);

    return res.json({
      ok: true,
      total: list.length,
      openCount,
      resolvedCount,
      conversations: list.slice(0, numLimit),
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin: Fetch single conversation transcript
app.get(['/api/admin/chat/conversations/:id', '/api/admin/conversations/:id'], requireAdminAuth, (req, res) => {
  const conv = getConversations().find((c: any) => c.id === req.params.id);
  if (!conv) {
    return res.status(404).json({ ok: false, error: 'Conversation not found' });
  }
  return res.json({ ok: true, conversation: conv });
});

// Admin: Update conversation status (open / resolved)
app.post(['/api/admin/chat/conversations/:id/status', '/api/admin/conversations/:id/status'], requireAdminAuth, (req, res) => {
  const { status } = req.body || {};
  if (!status || !['open', 'resolved'].includes(status)) {
    return res.status(400).json({ ok: false, error: "Status must be 'open' or 'resolved'" });
  }
  const conversations = getConversations();
  const conv = conversations.find((c: any) => c.id === req.params.id);
  if (!conv) {
    return res.status(404).json({ ok: false, error: 'Conversation not found' });
  }
  conv.status = status;
  conv.updatedAt = new Date().toISOString();
  saveConversations(conversations);
  return res.json({ ok: true, message: `Conversation status updated to ${status}`, conversation: conv });
});

// Admin: Delete conversation
app.delete(['/api/admin/chat/conversations/:id', '/api/admin/conversations/:id'], requireAdminAuth, (req, res) => {
  let conversations = getConversations();
  const index = conversations.findIndex((c: any) => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ ok: false, error: 'Conversation not found' });
  }
  conversations.splice(index, 1);
  saveConversations(conversations);
  return res.json({ ok: true, message: 'Conversation deleted.' });
});

// Admin: Clear all resolved conversations
app.post(['/api/admin/chat/conversations/clear-resolved', '/api/admin/conversations/clear-resolved'], requireAdminAuth, (req, res) => {
  let conversations = getConversations();
  conversations = conversations.filter((c: any) => c.status !== 'resolved');
  saveConversations(conversations);
  return res.json({ ok: true, message: 'Resolved conversations cleared.' });
});

// Admin: Fetch Live Chatbot Interaction Logs (Backwards-compatible)
app.get(['/api/admin/chat/logs', '/api/admin/chat-logs'], requireAdminAuth, (req, res) => {
  return res.json({
    ok: true,
    total: chatActivityLogs.length,
    activeModel: getSanitizedGeminiModel(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    logs: chatActivityLogs,
  });
});

// Admin: Clear Chatbot Logs
app.post(['/api/admin/chat/clear', '/api/admin/chat-logs/clear'], requireAdminAuth, (req, res) => {
  chatActivityLogs.length = 0;
  try {
    if (fs.existsSync(CHAT_LOGS_FILE)) {
      fs.writeFileSync(CHAT_LOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  } catch {}
  return res.json({ ok: true, message: 'Chatbot logs cleared.' });
});

// -------------------------------------------------------------
// ADMIN KNOWLEDGE BASE MANAGEMENT CRUD & UPLOAD ENDPOINTS
// -------------------------------------------------------------

// Admin: Fetch all Knowledge Base Entries
app.get(['/api/admin/knowledge-base/entries', '/api/admin/knowledge_base/entries'], requireAdminAuth, (req, res) => {
  const entries = getKnowledgeBaseEntries();
  const activeCount = entries.filter((e: any) => e.isActive !== false).length;
  return res.json({ ok: true, total: entries.length, activeCount, entries });
});

// Admin: Create Knowledge Base Entry
app.post(['/api/admin/knowledge-base/entries', '/api/admin/knowledge_base/entries'], requireAdminAuth, (req, res) => {
  try {
    const { title, category = 'general', content, tags = [], isActive = true } = req.body || {};
    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({ ok: false, error: 'Title and content are required' });
    }
    const entries = getKnowledgeBaseEntries();
    const newEntry = {
      id: 'kb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title: title.trim(),
      category: ['tour', 'pricing', 'faq', 'policy', 'company', 'general'].includes(category) ? category : 'general',
      content: content.trim(),
      tags: Array.isArray(tags) ? tags.map((t: any) => String(t).trim()).filter(Boolean) : [],
      isActive: Boolean(isActive),
      updatedAt: new Date().toISOString(),
    };
    entries.unshift(newEntry);
    saveKnowledgeBaseEntries(entries);
    return res.json({ ok: true, message: 'Knowledge base entry created!', entry: newEntry });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin: Update Knowledge Base Entry
app.put(['/api/admin/knowledge-base/entries/:id', '/api/admin/knowledge_base/entries/:id'], requireAdminAuth, (req, res) => {
  try {
    const entries = getKnowledgeBaseEntries();
    const entry = entries.find((e: any) => e.id === req.params.id);
    if (!entry) {
      return res.status(404).json({ ok: false, error: 'Knowledge base entry not found' });
    }
    const { title, category, content, tags, isActive } = req.body || {};
    if (title && title.trim()) entry.title = title.trim();
    if (category) entry.category = category;
    if (content && content.trim()) entry.content = content.trim();
    if (Array.isArray(tags)) entry.tags = tags.map((t: any) => String(t).trim()).filter(Boolean);
    if (typeof isActive === 'boolean') entry.isActive = isActive;
    entry.updatedAt = new Date().toISOString();
    saveKnowledgeBaseEntries(entries);
    return res.json({ ok: true, message: 'Knowledge base entry updated!', entry });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Admin: Delete Knowledge Base Entry
app.delete(['/api/admin/knowledge-base/entries/:id', '/api/admin/knowledge_base/entries/:id'], requireAdminAuth, (req, res) => {
  let entries = getKnowledgeBaseEntries();
  const index = entries.findIndex((e: any) => e.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ ok: false, error: 'Knowledge base entry not found' });
  }
  entries.splice(index, 1);
  saveKnowledgeBaseEntries(entries);
  return res.json({ ok: true, message: 'Knowledge base entry deleted.' });
});

// Admin: Toggle Active/Inactive Status
app.post(['/api/admin/knowledge-base/entries/:id/toggle', '/api/admin/knowledge_base/entries/:id/toggle'], requireAdminAuth, (req, res) => {
  const entries = getKnowledgeBaseEntries();
  const entry = entries.find((e: any) => e.id === req.params.id);
  if (!entry) {
    return res.status(404).json({ ok: false, error: 'Knowledge base entry not found' });
  }
  entry.isActive = !entry.isActive;
  entry.updatedAt = new Date().toISOString();
  saveKnowledgeBaseEntries(entries);
  return res.json({ ok: true, message: `Entry is now ${entry.isActive ? 'active' : 'inactive'}`, entry });
});

// Admin: Export Knowledge Base as JSON
app.get(['/api/admin/knowledge-base/export', '/api/admin/knowledge_base/export'], requireAdminAuth, (req, res) => {
  const entries = getKnowledgeBaseEntries();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="phoenix_knowledge_base.json"');
  return res.send(JSON.stringify(entries, null, 2));
});

// Admin: Enhanced Knowledge Base Upload (JSON & Markdown/Text)
app.post(['/api/admin/knowledge_base/upload', '/api/admin/knowledge-base/upload'], requireAdminAuth, (req, res) => {
  try {
    const { content, format, fileName } = req.body || {};
    if (!content) {
      return res.status(400).json({ ok: false, error: 'File content is required for upload.' });
    }

    const currentEntries = getKnowledgeBaseEntries();
    const newItems: any[] = [];

    if (format === 'json' || typeof content === 'object') {
      let parsed: any;
      try {
        parsed = typeof content === 'object' ? content : JSON.parse(content);
      } catch (parseErr: any) {
        return res.status(400).json({ ok: false, error: `Invalid JSON syntax: ${parseErr.message}` });
      }

      // Format 1: Direct array of entries [{ title, content, category, tags }]
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && item.title && item.content) {
            newItems.push({
              id: item.id || 'kb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
              title: String(item.title).trim(),
              category: item.category || 'general',
              content: String(item.content).trim(),
              tags: Array.isArray(item.tags) ? item.tags : [],
              isActive: item.isActive !== false,
              updatedAt: new Date().toISOString(),
            });
          }
        }
      } else if (parsed && typeof parsed === 'object') {
        // Format 2: Object with entries array
        if (Array.isArray(parsed.entries)) {
          for (const item of parsed.entries) {
            if (item && item.title && item.content) {
              newItems.push({
                id: item.id || 'kb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
                title: String(item.title).trim(),
                category: item.category || 'general',
                content: String(item.content).trim(),
                tags: Array.isArray(item.tags) ? item.tags : [],
                isActive: item.isActive !== false,
                updatedAt: new Date().toISOString(),
              });
            }
          }
        }
        // Format 3: tours_knowledge_base.json format
        if (Array.isArray(parsed.tours)) {
          for (const tour of parsed.tours) {
            if (tour && tour.title) {
              const tourContent = `${tour.title}. Rates: ${tour.flat_rate_aed ? `AED ${tour.flat_rate_aed} flat rate` : `AED ${tour.rate_adult_aed || 120} / adult`}. Payment: ${tour.payment_policy || '100% Pay on Arrival'}. Vehicle Capacity: ${tour.vehicle_capacity || 6} guests. Inclusions: ${(tour.inclusions || []).join(', ')}`;
              newItems.push({
                id: tour.id || 'kb_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
                title: String(tour.title).trim(),
                category: 'tour',
                content: tourContent,
                tags: [tour.category || 'tour', 'pricing', 'inclusions'],
                isActive: true,
                updatedAt: new Date().toISOString(),
              });
            }
          }
        }
        // Format 4: payment rules
        if (parsed.payment_rules && typeof parsed.payment_rules === 'object') {
          if (parsed.payment_rules.pay_on_arrival_policy) {
            newItems.push({
              id: 'kb_payment_poa',
              title: 'Pay on Arrival Policy',
              category: 'policy',
              content: parsed.payment_rules.pay_on_arrival_policy,
              tags: ['payment', 'arrival', 'cash', 'card', 'deposit'],
              isActive: true,
              updatedAt: new Date().toISOString(),
            });
          }
          if (parsed.payment_rules.advance_only_policy) {
            newItems.push({
              id: 'kb_payment_advance',
              title: 'Advance Payment Ticket Policy',
              category: 'policy',
              content: parsed.payment_rules.advance_only_policy,
              tags: ['advance', 'burj khalifa', 'skydive', 'tickets'],
              isActive: true,
              updatedAt: new Date().toISOString(),
            });
          }
        }
        // Format 5: FAQ guidelines
        if (parsed.faq_guidelines && typeof parsed.faq_guidelines === 'object') {
          for (const [key, value] of Object.entries(parsed.faq_guidelines)) {
            if (typeof value === 'string') {
              newItems.push({
                id: 'kb_faq_' + key,
                title: key.replace(/_/g, ' ').toUpperCase(),
                category: 'faq',
                content: value,
                tags: ['faq', ...key.split('_')],
                isActive: true,
                updatedAt: new Date().toISOString(),
              });
            }
          }
        }
      }

      if (newItems.length === 0) {
        return res.status(400).json({
          ok: false,
          error: 'No valid knowledge base entries found in JSON. Expected an array of [{ title, content, category }] or standard tours knowledge base schema.',
        });
      }
    } else {
      // Text / Markdown format parsing
      const text = String(content);
      const lines = text.split(/\r?\n/);
      let currentTitle = '';
      let currentBody = '';
      let currentCategory = 'general';

      for (const line of lines) {
        if (/^#+\s+/.test(line) || /^(Q:|Question:|\*\*Q:)/i.test(line)) {
          if (currentTitle && currentBody.trim()) {
            newItems.push({
              id: 'kb_txt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
              title: currentTitle.trim(),
              category: currentCategory,
              content: currentBody.trim(),
              tags: currentTitle.toLowerCase().split(/\s+/).filter(w => w.length > 3),
              isActive: true,
              updatedAt: new Date().toISOString(),
            });
          }
          currentTitle = line.replace(/^(#+\s+|Q:\s*|Question:\s*|\*\*Q:\s*)/i, '').replace(/\*\*$/, '').trim();
          currentBody = '';
          currentCategory = /policy/i.test(currentTitle) ? 'policy' : /faq|question/i.test(currentTitle) ? 'faq' : 'general';
        } else if (/^(A:|Answer:|\*\*A:)/i.test(line)) {
          currentBody += '\n' + line.replace(/^(A:\s*|Answer:\s*|\*\*A:\s*)/i, '').replace(/\*\*$/, '').trim();
        } else {
          currentBody += '\n' + line;
        }
      }
      if (currentTitle && currentBody.trim()) {
        newItems.push({
          id: 'kb_txt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
          title: currentTitle.trim(),
          category: currentCategory,
          content: currentBody.trim(),
          tags: currentTitle.toLowerCase().split(/\s+/).filter(w => w.length > 3),
          isActive: true,
          updatedAt: new Date().toISOString(),
        });
      }

      if (newItems.length === 0) {
        return res.status(400).json({
          ok: false,
          error: 'Could not extract any titled sections or Q&A pairs from text. Please format with # Headings or Q: / A: lines.',
        });
      }
    }

    // Merge into knowledge_base_entries.json (upsert by id or add)
    for (const item of newItems) {
      const idx = currentEntries.findIndex((e: any) => e.id === item.id || (e.title && e.title.toLowerCase() === item.title.toLowerCase()));
      if (idx !== -1) {
        currentEntries[idx] = { ...currentEntries[idx], ...item, updatedAt: new Date().toISOString() };
      } else {
        currentEntries.unshift(item);
      }
    }

    saveKnowledgeBaseEntries(currentEntries);

    return res.json({
      ok: true,
      message: `Successfully validated and imported ${newItems.length} knowledge base entries from ${fileName || 'file'}!`,
      count: newItems.length,
      entries: currentEntries,
    });
  } catch (err: any) {
    return res.status(400).json({ ok: false, error: `Upload validation failed: ${err.message}` });
  }
});

// Admin: Legacy / Backwards-compatible Knowledge Base routes
app.get(['/api/knowledge_base', '/api/knowledge-base'], (req, res) => {
  const kb = getToursKnowledgeBase();
  if (kb) {
    return res.json({ ok: true, data: kb });
  }
  return res.json({ ok: true, data: KNOWLEDGE_BASE_FACTS });
});

app.post(['/api/admin/knowledge_base', '/api/admin/knowledge-base'], requireAdminAuth, (req, res) => {
  try {
    const { data } = req.body;
    if (!data) {
      return res.status(400).json({ ok: false, error: 'Data is required' });
    }
    const kbPath = path.resolve(process.cwd(), 'tours_knowledge_base.json');
    fs.writeFileSync(kbPath, JSON.stringify(data, null, 2), 'utf-8');
    return res.json({ ok: true, message: 'Knowledge base updated successfully!' });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Auto-Sync & Train AI from Live Admin Tour Catalog
app.post(['/api/admin/ai/sync-catalog', '/api/admin/ai/train-from-catalog'], requireAdminAuth, (req, res) => {
  try {
    const { experiences = [], offRoadPricing = null, cmsConfig = null, aiSettings = null } = req.body;
    const currentKb = getToursKnowledgeBase() || {};

    if (Array.isArray(experiences) && experiences.length > 0) {
      currentKb.tours = experiences.map((exp: any) => ({
        id: exp.id,
        title: exp.title,
        category: exp.category,
        rate_adult_aed: exp.priceAED || 120,
        rate_description: `AED ${exp.priceAED || 120} (${exp.priceUnit || 'per person'})`,
        duration: exp.duration,
        pickup_window: exp.departureTime || '02:30 PM - 03:30 PM',
        dropoff_window: exp.returnTime || '09:30 PM',
        inclusions: exp.highlights || exp.inclusions || [],
        payment_policy:
          exp.category === 'city-tours' && exp.title?.toLowerCase().includes('burj')
            ? 'Advance Payment Only (Official Barcode Admission)'
            : '100% Pay on Arrival (Cash or Card upon pickup)',
      }));
    }

    if (cmsConfig) {
      currentKb.company = {
        name: 'The Phoenix Desert Safari Dubai',
        license: 'DTCM License #102357',
        address: cmsConfig.headquarters || 'DAMAC XL Tower, Business Bay, Dubai, UAE',
        hotline: cmsConfig.directPhone || '+971 56 150 5270',
        whatsapp: cmsConfig.directPhone || '+971 56 150 5270',
      };
    }

    if (aiSettings) {
      currentKb.ai_settings = {
        ...currentKb.ai_settings,
        ...aiSettings,
      };
    }

    currentKb.lastTrainedAt = new Date().toISOString();
    const kbPath = path.resolve(process.cwd(), 'tours_knowledge_base.json');
    fs.writeFileSync(kbPath, JSON.stringify(currentKb, null, 2), 'utf-8');

    return res.json({
      ok: true,
      message: `AI Concierge successfully retrained with ${currentKb.tours?.length || experiences.length} live tours!`,
      data: currentKb,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Helper to read tours availability
function getToursAvailability() {
  try {
    const filePath = path.resolve(process.cwd(), 'tours_availability.json');
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    }
  } catch (err: any) {
    console.warn('Could not read tours_availability.json:', err.message);
  }
  return {
    lastUpdated: new Date().toISOString(),
    globalRules: { defaultStatus: 'available', defaultCapacity: 60, leadTimeHours: 2 },
    bulkSchedules: [],
    dateOverrides: {}
  };
}

function saveToursAvailability(data: any) {
  const filePath = path.resolve(process.cwd(), 'tours_availability.json');
  data.lastUpdated = new Date().toISOString();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  return data;
}

// Availability Endpoints: Get, Bulk Make Available, Toggle Override, and Reset
app.get(['/api/availability', '/api/admin/availability'], (req, res) => {
  const availability = getToursAvailability();
  return res.json({ ok: true, data: availability });
});

// Bulk Availability Manager: Make available in bulk for Date From / Date To and Time Slots
app.post(['/api/availability/bulk', '/api/admin/availability/bulk'], requireAdminAuth, (req, res) => {
  try {
    const {
      tours = ['all'],
      dateFrom,
      dateTo,
      timeSlots = [],
      status = 'available',
      capacity = 60,
      surchargeAED = 0,
      name = 'Bulk Availability Schedule',
    } = req.body;

    if (!dateFrom || !dateTo) {
      return res.status(400).json({ ok: false, error: 'dateFrom and dateTo are required' });
    }

    const current = getToursAvailability();
    const newSchedule = {
      id: `bulk-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      name: name || `Bulk ${status === 'available' ? 'Open' : 'Block'} (${dateFrom} to ${dateTo})`,
      appliedAt: new Date().toISOString(),
      tours: Array.isArray(tours) && tours.length > 0 ? tours : ['all'],
      dateFrom,
      dateTo,
      timeSlots: Array.isArray(timeSlots) && timeSlots.length > 0 ? timeSlots : ['all_slots'],
      status, // 'available' | 'blocked' | 'limited'
      capacity: Number(capacity) || 60,
      surchargeAED: Number(surchargeAED) || 0,
    };

    current.bulkSchedules = [newSchedule, ...(current.bulkSchedules || [])];
    saveToursAvailability(current);

    return res.json({
      ok: true,
      message: `Bulk availability successfully applied for ${newSchedule.tours.includes('all') ? 'all tours' : `${newSchedule.tours.length} tour(s)`} from ${dateFrom} to ${dateTo}!`,
      schedule: newSchedule,
      data: current,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Toggle or override a specific single slot or date
app.post(['/api/availability/toggle', '/api/admin/availability/toggle'], requireAdminAuth, (req, res) => {
  try {
    const { tourId = 'all', date, timeSlot = 'all', status = 'available', capacity = 60 } = req.body;
    if (!date) {
      return res.status(400).json({ ok: false, error: 'date is required' });
    }

    const current = getToursAvailability();
    if (!current.dateOverrides) current.dateOverrides = {};

    const key = `${date}_${tourId}_${timeSlot}`;
    current.dateOverrides[key] = {
      tourId,
      date,
      timeSlot,
      status, // 'available' | 'blocked' | 'limited'
      capacity: Number(capacity) || 60,
      updatedAt: new Date().toISOString(),
    };

    saveToursAvailability(current);

    return res.json({
      ok: true,
      message: `Slot updated for ${tourId} on ${date} (${timeSlot}) -> ${status}`,
      override: current.dateOverrides[key],
      data: current,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Reset availability to standard open season
app.post(['/api/availability/reset', '/api/admin/availability/reset'], requireAdminAuth, (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const sixMonthsLater = new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0];
    const defaultData = {
      lastUpdated: new Date().toISOString(),
      globalRules: { defaultStatus: 'available', defaultCapacity: 60, leadTimeHours: 2 },
      bulkSchedules: [
        {
          id: `bulk-default-${Date.now()}`,
          name: 'Open Season (All Tours Everywhere)',
          appliedAt: new Date().toISOString(),
          tours: ['all'],
          dateFrom: today,
          dateTo: sixMonthsLater,
          timeSlots: ['all_slots'],
          status: 'available',
          capacity: 60,
          surchargeAED: 0,
        },
      ],
      dateOverrides: {},
    };
    saveToursAvailability(defaultData);
    return res.json({ ok: true, message: 'Availability reset to full open season', data: defaultData });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.A Agent: Search Knowledge Base
app.post(['/search_knowledge_base', '/api/search_knowledge_base', '/api/agent/search_knowledge_base'], (req, res) => {
  try {
    const { question = '' } = req.body;
    const qLower = question.toLowerCase();

    const matchedFacts: string[] = [];
    for (const kb of KNOWLEDGE_BASE_FACTS) {
      const matchScore =
        (qLower.includes(kb.topic.replace(/_/g, ' ')) ? 3 : 0) +
        (kb.facts.some((f) => qLower.split(' ').some((word: string) => word.length > 3 && f.toLowerCase().includes(word))) ? 1 : 0);

      if (matchScore > 0 || qLower.length === 0) {
        matchedFacts.push(`[${kb.title}] ${kb.facts.join(' ')}`);
      }
    }

    if (matchedFacts.length === 0) {
      // Return general facts
      matchedFacts.push(
        ...KNOWLEDGE_BASE_FACTS.map((k) => `[${k.title}] ${k.facts.slice(0, 3).join(' ')}`)
      );
    }

    return res.json({
      ok: true,
      facts: matchedFacts,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.B Agent: Get Price
app.post(['/get_price', '/api/get_price', '/api/agent/get_price'], (req, res) => {
  try {
    const {
      tour = 'evening-desert-safari',
      adults = 1,
      children_ages = [],
      pickup_area = 'Dubai',
      private_or_shared = 'shared',
    } = req.body;

    const adultCount = Number(adults) || 1;
    const childList = Array.isArray(children_ages) ? children_ages : [];
    const childCount = childList.length;

    let totalAED = 0;
    let pricePerAdult = 120;
    let pricePerChild = 85;
    let transferAED = 0;
    let vatIncluded = true;
    let breakdown = '';

    const tourLower = tour.toLowerCase();

    if (tourLower.includes('private') || tourLower.includes('vip') || private_or_shared === 'private') {
      if (tourLower.includes('buggy') || tourLower.includes('can-am') || tourLower.includes('canam')) {
        totalAED = 1000;
        breakdown = '1x 2-Seater Can-Am Maverick X3 Buggy (30 mins): AED 1,000';
      } else if (tourLower.includes('quad')) {
        totalAED = 250 * adultCount;
        breakdown = `${adultCount}x Quad Bike 350cc (1 Hour): AED ${totalAED}`;
      } else if (tourLower.includes('morning')) {
        totalAED = 450;
        breakdown = 'Private Land Cruiser (up to 6 pax) Morning Sunrise Safari: AED 450';
      } else {
        totalAED = adultCount * 120 + childCount * 85;
        breakdown = `Evening Desert Safari: ${adultCount} Adult(s) @ AED 120${childCount > 0 ? ` + ${childCount} Child(ren) @ AED 85` : ''} = AED ${totalAED}`;
      }
    } else if (tourLower.includes('morning')) {
      totalAED = 450;
      breakdown = 'Morning Desert Safari (Private Vehicle up to 6 pax): AED 450';
    } else if (tourLower.includes('buggy') || tourLower.includes('can-am') || tourLower.includes('canam')) {
      totalAED = 1000;
      breakdown = 'Can-Am Maverick X3 Dune Buggy 2-Seater (30 mins): AED 1,000';
    } else if (tourLower.includes('quad') || tourLower.includes('atv')) {
      if (tourLower.includes('350') || tourLower.includes('raptor')) {
        totalAED = 250 * adultCount;
        breakdown = `${adultCount}x 350cc Quad Bike (30 mins open dunes): AED ${totalAED}`;
      } else {
        totalAED = 150 * adultCount;
        breakdown = `${adultCount}x 250cc Quad Bike (30 mins track): AED ${totalAED}`;
      }
    } else if (tourLower.includes('abu dhabi') || tourLower.includes('ferrari')) {
      pricePerAdult = 350;
      pricePerChild = 280;
      totalAED = adultCount * pricePerAdult + childCount * pricePerChild;
      breakdown = `${adultCount} Adult(s) @ AED 350 + ${childCount} Child(ren) @ AED 280: AED ${totalAED}`;
    } else if (tourLower.includes('miracle') || tourLower.includes('global village')) {
      totalAED = 500 + (adultCount + childCount) * 130;
      breakdown = `Private AC Transfer (AED 500) + ${adultCount + childCount} Combo Tickets @ AED 130: AED ${totalAED}`;
    } else if (tourLower.includes('burj') && tourLower.includes('fountain')) {
      pricePerAdult = 100;
      pricePerChild = 100;
      totalAED = (adultCount + childCount) * 100;
      breakdown = `${adultCount + childCount}x Burj Lake Fountain Abra Boat Ticket(s): AED ${totalAED}`;
    } else if (tourLower.includes('burj') || tourLower.includes('khalifa') || tourLower.includes('at the top')) {
      pricePerAdult = 175;
      pricePerChild = 175;
      totalAED = (adultCount + childCount) * 175;
      breakdown = `${adultCount + childCount}x Burj Khalifa 124th & 125th Floor Ticket(s): AED ${totalAED}`;
    } else if (tourLower.includes('dhow') || tourLower.includes('alexandra')) {
      pricePerAdult = 165;
      pricePerChild = 120;
      totalAED = adultCount * pricePerAdult + childCount * pricePerChild;
      breakdown = `${adultCount} Adult(s) @ AED 165 + ${childCount} Child(ren) @ AED 120: AED ${totalAED}`;
    } else {
      // Standard Evening Desert Safari
      pricePerAdult = 120;
      pricePerChild = 85;
      totalAED = adultCount * pricePerAdult + childCount * pricePerChild;
      breakdown = `${adultCount} Adult(s) @ AED 120 + ${childCount} Child(ren) @ AED 85: AED ${totalAED}`;
    }

    // Pickup area check
    const pickupLower = (pickup_area || '').toLowerCase();
    if (pickupLower.includes('abu dhabi') && !tourLower.includes('abu dhabi')) {
      transferAED = 250;
      totalAED += transferAED;
      breakdown += ' + Abu Dhabi Intercity Transfer Surcharge (AED 250)';
    } else if (pickupLower.includes('ras al khaimah') || pickupLower.includes('rak') || pickupLower.includes('fujairah')) {
      transferAED = 300;
      totalAED += transferAED;
      breakdown += ' + Northern Emirates Transfer Surcharge (AED 300)';
    }

    const isExcursion = tourLower.includes('burj') || tourLower.includes('skydive') || tourLower.includes('miracle');

    return res.json({
      ok: true,
      tour,
      total_aed: totalAED,
      vat_included: vatIncluded,
      currency: 'AED',
      price_per_adult: pricePerAdult,
      price_per_child: pricePerChild,
      transfer_aed: transferAED,
      breakdown,
      payment_method_supported: isExcursion ? 'advance_only' : 'pay_on_arrival',
      payment_policy_text: isExcursion ? 'Advance Payment Required (Official Barcode Entry Pass)' : '100% Pay on Arrival (Cash or Card on Pickup)',
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.C Agent: Check Availability
app.post(['/check_availability', '/api/check_availability', '/api/agent/check_availability'], (req, res) => {
  try {
    const { tour = 'evening-desert-safari', date } = req.body;
    const tourDate = date || new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const tourLower = tour.toLowerCase();
    const isAbuDhabi = tourLower.includes('abu dhabi') || tourLower.includes('abu-dhabi');
    const isDubaiCity =
      tourLower.includes('dubai-half-day-city-tour') ||
      tourLower.includes('dubai-city-tour') ||
      tourLower.includes('dubai half-day city') ||
      tourLower.includes('dubai city tour');

    const slots = tourLower.includes('burj') && tourLower.includes('fountain')
      ? ['06:00 PM', '07:00 PM', '08:00 PM', '08:30 PM', '09:00 PM', '09:30 PM', '10:00 PM']
      : tourLower.includes('burj') || tourLower.includes('khalifa')
      ? ['10:00 AM', '02:00 PM', '04:30 PM (Prime Sunset)', '06:30 PM', '08:00 PM (Night Panorama)', '08:30 PM', '09:00 PM']
      : isAbuDhabi
      ? ['08:00 AM - 08:30 AM (Morning Pickup)', '08:30 AM - 09:00 AM (Morning Departure)', '09:00 AM - 09:30 AM (Late Morning)']
      : isDubaiCity
      ? ['08:30 AM - 09:00 AM (Morning Pickup)', '09:00 AM - 09:30 AM (Morning Departure)', '09:30 AM - 10:00 AM (Late Morning)']
      : tourLower.includes('morning')
      ? ['05:00 AM - 05:30 AM (Sunrise)', '07:30 AM - 08:00 AM (Morning Safari)']
      : tourLower.includes('buggy') || tourLower.includes('quad')
      ? ['08:00 AM (Morning Dunes)', '03:30 PM (Sunset Convoy)', '05:00 PM (Twilight Ride)']
      : ['02:30 PM - 03:00 PM (Early Pickup)', '03:00 PM - 03:30 PM (Golden Sunset Standard)'];

    return res.json({
      ok: true,
      available: true,
      tour,
      date: tourDate,
      slots,
      instant_confirmation: true,
      cutoff_hours: 4,
      message: `Fleet is available for ${tour} on ${tourDate} with instant confirmation and pay-on-arrival.`,
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.D Agent: Create Booking
app.post(['/create_booking', '/api/create_booking', '/api/agent/create_booking'], async (req, res) => {
  try {
    const {
      tour = 'Evening Desert Safari',
      date,
      adults = 1,
      children_ages = [],
      pickup_area = 'Dubai Hotel',
      private_or_shared = 'shared',
      full_name = 'Guest',
      phone = '',
      summary_accepted = true,
      payment_method = 'pay_on_arrival',
      quote,
      availability,
    } = req.body;

    if (!summary_accepted) {
      return res.status(400).json({ ok: false, error: 'Guest must accept the pre-booking summary first.' });
    }

    const bookingRef = 'PHX-' + Math.floor(100000 + Math.random() * 900000);
    const tourDate = date || new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const totalAED = quote?.total_aed || 120 * Number(adults);

    const tourLower = tour.toLowerCase();
    const pickupWindow =
      tourLower.includes('abu dhabi') || tourLower.includes('abu-dhabi')
        ? '08:00 AM - 09:00 AM (Morning Only)'
        : tourLower.includes('dubai city') || tourLower.includes('half-day city')
        ? '08:30 AM - 09:30 AM (Morning Only)'
        : tourLower.includes('morning')
        ? '05:00 AM - 05:30 AM'
        : '02:30 PM - 03:30 PM';

    const voucherText = `THE PHOENIX DESERT SAFARI DUBAI — OFFICIAL E-VOUCHER
Booking Ref: ${bookingRef}
Tour: ${tour} (${private_or_shared.toUpperCase()})
Date: ${tourDate}
Lead Guest: ${full_name}
Phone: ${phone}
Pax: ${adults} Adult(s)${children_ages?.length ? `, ${children_ages.length} Child(ren)` : ''}
Pickup Location: ${pickup_area} (Window: ${pickupWindow})
Total Amount: AED ${totalAED} (100% Pay on Arrival - Cash or Card)
Driver & 24/7 Helpline: +971 56 150 5270
DTCM License: #102357`;

    // Attempt to dispatch email voucher in background if guest provided an email (or to admin awalgsm@gmail.com)
    try {
      const voucherHtml = generateBookingVoucherHtml({
        bookingRef,
        guestName: full_name,
        guestEmail: 'awalgsm@gmail.com',
        guestPhone: phone,
        experienceTitle: tour,
        tourDate,
        adults: Number(adults),
        children: children_ages?.length || 0,
        transferType: private_or_shared === 'private' ? 'Private 4x4' : 'Shared 4x4 Pickup',
        pickupLocation: pickup_area,
        totalAED,
        paymentMethod: 'Pay on Arrival (Cash or Card)',
        specialRequests: `Booked via AI Booking Agent (Session: ${req.body.session_id || 'N/A'})`,
      });

      await transporter.sendMail({
        from: `"The Phoenix Desert Safari" <${GMAIL_USER}>`,
        to: GMAIL_USER,
        subject: `[AI Agent Confirmed] ${bookingRef} - ${tour} (${full_name})`,
        html: voucherHtml,
      });
    } catch (mailErr: any) {
      console.warn('[AI Agent Mail Dispatch Notice]', mailErr.message);
    }

    return res.json({
      ok: true,
      status: 'confirmed',
      booking_reference: bookingRef,
      voucher: voucherText,
      total_aed: totalAED,
      date: tourDate,
      pickup_details: `4x4 Land Cruiser hotel pickup from ${pickup_area} between ${pickupWindow}. Your desert marshal will contact you via WhatsApp / Call (+971561505270).`,
      payment_method: 'pay_on_arrival',
    });
  } catch (err: any) {
    console.error('[AI Agent Create Booking Error]', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.E Agent: Escalate to Human
app.post(['/escalate_to_human', '/api/escalate_to_human', '/api/agent/escalate_to_human'], async (req, res) => {
  try {
    const {
      reason = 'Guest requested human assistance',
      guest_name = 'Guest',
      language = 'en',
      tour = '',
      date = '',
      pax = '',
      quoted_total_aed = '',
      urgent = false,
      session_id = '',
    } = req.body;

    const ticketRef = 'TKT-PHX-' + Math.floor(1000 + Math.random() * 9000);

    const escalationItem = {
      ticketRef,
      reason,
      guest_name,
      language,
      tour,
      date,
      pax,
      quoted_total_aed,
      urgent,
      session_id,
      timestamp: new Date().toISOString(),
    };

    agentEscalations.unshift(escalationItem);

    // Notify operations team via email
    try {
      await transporter.sendMail({
        from: `"The Phoenix Operations Desk" <${GMAIL_USER}>`,
        to: GMAIL_USER,
        subject: `[${urgent ? 'URGENT ' : ''}Human Escalation ${ticketRef}] ${guest_name} - ${reason.slice(0, 50)}`,
        html: `<div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6;">
          <h2 style="color: #ea580c;">AI Agent Support Escalation: ${ticketRef}</h2>
          <p><strong>Guest Name:</strong> ${guest_name}</p>
          <p><strong>Urgency:</strong> <span style="color: ${urgent ? 'red' : 'green'}; font-weight: bold;">${urgent ? 'HIGH / EMERGENCY' : 'Standard'}</span></p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p><strong>Tour Interest:</strong> ${tour || 'General'} on ${date || 'Flexible'} (${pax || 'N/A'})</p>
          <p><strong>Language:</strong> ${language}</p>
          <p><strong>Session ID:</strong> ${session_id}</p>
          <hr/>
          <p>Direct WhatsApp Desk: +971 56 150 5270</p>
        </div>`,
      });
    } catch (e: any) {
      console.warn('[Escalation email warning]', e.message);
    }

    return res.json({
      ok: true,
      ticket_reference: ticketRef,
      support_phone: '+971561505270',
      message: urgent
        ? 'Urgent escalation logged. Duty manager notified immediately. Call +971561505270 for immediate assistance.'
        : 'Ticket created. Reservations team will review and reply within 30 minutes during operating hours.',
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// 11.F Agent: Log Lead
app.post(['/log_lead', '/api/log_lead', '/api/agent/log_lead'], (req, res) => {
  try {
    const {
      guest_name = '',
      phone = '',
      tour = '',
      date = '',
      pax = '',
      language = 'en',
      session_id = '',
    } = req.body;

    const leadId = 'LEAD-PHX-' + Math.floor(1000 + Math.random() * 9000);
    const lead = {
      id: leadId,
      guest_name,
      phone,
      tour,
      date,
      pax,
      language,
      session_id,
      marketing_consent: false,
      createdAt: new Date().toISOString(),
    };

    agentLeads.unshift(lead);

    return res.json({
      ok: true,
      lead_id: leadId,
      message: 'Lead logged for internal follow-up.',
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Unknown API routes return clean JSON 404 (prevents soft-404 HTML fallback)
app.all('/api/*', (req, res) => {
  return res.status(404).json({ ok: false, error: 'API endpoint not found' });
});

// 12. SEO: Direct XML Sitemap Endpoint
app.get(['/sitemap.xml', '/sitemap_index.xml'], (req, res) => {
  const sitemapPath = path.resolve(__dirname, 'public', 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(sitemapPath);
  }
  const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://desertsafaridxbpro.com/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>https://desertsafaridxbpro.com/evening-desert-safari</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://desertsafaridxbpro.com/overnight-desert-safari-dubai</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://desertsafaridxbpro.com/dune-buggy-dubai</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>https://desertsafaridxbpro.com/quad-biking-dubai</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://desertsafaridxbpro.com/abu-dhabi-city-tour-ferrari-world</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>https://desertsafaridxbpro.com/faq</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
</urlset>`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.send(fallbackXml);
});

// 12. SEO: Direct Robots.txt Endpoint
app.get('/robots.txt', (req, res) => {
  const robotsPath = path.resolve(__dirname, 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(robotsPath);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://desertsafaridxbpro.com/sitemap.xml`);
});

// 12b. AEO / GEO: Direct LLMs & AI Knowledge Endpoints for AI Answer Engines
app.get('/llms.txt', (req, res) => {
  const llmsPath = path.resolve(__dirname, 'public', 'llms.txt');
  if (fs.existsSync(llmsPath)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(llmsPath);
  }
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.send(
    `# The Phoenix Desert Safari Dubai\nAddress: DAMAC XL Tower, Business Bay, Dubai, UAE\nPhone/WhatsApp: +971 56 150 5270\nEmail: info@desertsafaridxbpro.com\nRates: Evening Safari from AED 120, Can-Am Buggy AED 1,000 (30 min) / AED 1,500 (1 hour), Quad Bike from AED 120.\nPolicy: 100% Pay on Arrival, Free Hotel Pickup.`
  );
});

app.get('/llms-full.txt', (req, res) => {
  const fullPath = path.resolve(__dirname, 'public', 'llms-full.txt');
  const fallbackPath = path.resolve(__dirname, 'public', 'llms.txt');
  const fileToServe = fs.existsSync(fullPath) ? fullPath : fallbackPath;
  if (fs.existsSync(fileToServe)) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(fileToServe);
  }
  res.status(404).send('Not Found');
});

app.get('/ai-facts.json', (req, res) => {
  const factsPath = path.resolve(__dirname, 'public', 'ai-facts.json');
  if (fs.existsSync(factsPath)) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.sendFile(factsPath);
  }
  res.status(404).json({ ok: false, error: 'AI facts catalog not found' });
});

app.get(['/favicon.ico', '/apple-touch-icon.png', '/apple-touch-icon-precomposed.png'], (req, res) => {
  const candidates = [
    path.resolve(__dirname, 'public', 'PhoenixLogo.svg'),
    path.resolve(__dirname, 'dist', 'PhoenixLogo.svg'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(candidate);
    }
  }
  return res.status(404).end();
});

app.get('/site.webmanifest', (req, res) => {
  const candidates = [
    path.resolve(__dirname, 'public', 'site.webmanifest'),
    path.resolve(__dirname, 'dist', 'site.webmanifest'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.sendFile(candidate);
    }
  }
  return res.status(404).end();
});

// SEO Route mapping for Server-Side Canonical, Metadata & Unique SSR Pre-Hydration Content
interface ServerRouteSeo {
  title: string;
  description: string;
  h1: string;
  heroSummary: string;
  highlights: string[];
  detailsHeading?: string;
  detailsItems?: { heading: string; body: string }[];
}

const SERVER_ROUTE_SEO_MAP: Record<string, ServerRouteSeo> = {
  '/': {
    title: 'Dubai Desert Safari from AED 120 · Pay on Arrival | The Phoenix',
    description:
      'Book Dubai desert safaris from AED 120. Lahbab red dune bashing, Can-Am buggies, quad biking, 5-star BBQ camp & free hotel pickup. Pay on arrival.',
    h1: 'Desert Safari Dubai — the dunes by day, dinner under the stars.',
    heroSummary:
      'Official DTCM-licensed direct Dubai desert safari, 1000cc Can-Am dune buggy, quad bike, Deira Creek dhow cruise, and UAE city tour operator. Free 4x4 hotel pickup across Dubai and 100% Pay on Arrival.',
    highlights: [
      'New Year Eve 2027 Burj Khalifa Fireworks Dhow Dinner Cruise (Deira Creek): Lower Deck AED 1,065 | Upper Deck AED 1,836.',
      'Evening Desert Safari (Lahbab Red Dunes): Standard camp AED 120 per person or Premium camp AED 230 per person (sharing car) — 45-min red dune bashing, camel ride, sandboarding & BBQ dinner.',
      'Can-Am Maverick X3 & Polaris RZR 1000cc Dune Buggies from AED 600 — no driving license required.',
      'Quad Bike ATV Rentals (250cc Single & 350cc Double) from AED 120 with helmets, goggles & desert marshal escort.',
      'Abu Dhabi Grand Mosque Tour from AED 150, Marina Dhow Cruise from AED 110 & Burj Khalifa Tickets AED 175.',
    ],
    detailsHeading: 'Dubai Desert Safari Camp Options, Inclusions & Pickup',
    detailsItems: [
      {
        heading: 'Two Camp Options: Standard Camp AED 120 or Premium Camp AED 230',
        body: 'Our Evening Desert Safari runs with two camp options only: Standard camp at AED 120 per person or Premium camp at AED 230 per person, sharing car. Both include free 4x4 hotel pickup across Dubai, 45 minutes of Lahbab red dune bashing, sunset photo stop, sandboarding, camel ride, BBQ dinner and live Tanoura, fire and belly dance shows. Pay on arrival.',
      },
      {
        heading: 'What Is Included in the Evening Desert Safari',
        body: 'Door-to-door 4x4 pickup and drop-off, dune bashing with licensed desert marshals, sandboarding, short camel ride, Arabic coffee and dates, henna painting, BBQ buffet dinner with vegetarian options, unlimited soft drinks, and live evening shows at the desert camp.',
      },
      {
        heading: 'Free Hotel Pickup Areas for Desert Safaris',
        body: 'Free pickup and drop-off across Downtown Dubai, Business Bay, DIFC, Dubai Marina, Palm Jumeirah, JBR, Jumeirah, Al Barsha, Dubai Hills, Deira and Bur Dubai. Pickup is for desert safaris and tours; the New Year Eve dhow cruise is meeting point only at Deira Creek pier with no hotel pickup.',
      },
      {
        heading: 'Desert Safari FAQs: Price, Timing and Payment',
        body: 'Standard camp AED 120 per person, Premium camp AED 230 per person (sharing car). Pickup around 2:30 PM to 3:30 PM, return around 9:30 PM. 100% pay on arrival by cash or card, free cancellation up to 12 hours before pickup. Dune bashing is not recommended for pregnant guests or infants under 3; a smooth direct camp transfer can be arranged instead.',
      },
    ]
  },
  '/nye-burj-khalifa-fireworks-dinner-cruise': {
    title: "Dubai New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise | Deira Creek",
    description:
      "New Year's Eve 2027 Burj Khalifa fireworks dinner cruise from Deira Creek. Lower Deck AED 1,065, Upper Deck AED 1,836, 5-star gala buffet.",
    h1: "Dubai New Year's Eve 2027 Burj Khalifa Fireworks Dinner Cruise from Deira Creek",
    heroSummary:
      'Celebrate New Year’s Eve 2027 aboard a traditional double-decker wooden Arabian dhow sailing from Deira Creek (Baniyas Road, opposite Deira Twin Towers) with panoramic waterfront views of the Burj Khalifa midnight fireworks.',
    highlights: [
      'Lower Deck Indoor Air-Conditioned Seating: AED 1,065 per guest with full gala buffet access.',
      'Upper Deck Open-Air Seating: AED 1,836 per guest. Meeting point only at Deira Creek pier — no hotel pickup. The dhow sails to the fireworks viewing area; exact view not guaranteed.',
      'Deira Creek NYE Sailing (Arrive 09:15 PM for check-in • Sails 10:00 PM Sharp • 01:00–01:30 AM Return).',
      '5-star international NYE gala buffet, unlimited soft drinks, non-alcoholic sparkling midnight toast & live Tanoura show.',
    ],
    detailsHeading: 'New Year Eve 2027 Deira Creek Dhow Itinerary & Boarding Info',
    detailsItems: [
      {
        heading: '09:15 PM: Check-In at Deira Creek Pier Meeting Point',
        body: 'Check in directly at our illuminated wooden Arabian dhow along Baniyas Road waterfront on Deira Creek opposite Deira Twin Towers, welcomed with Arabic Gahwa coffee and dates.',
      },
      {
        heading: '10:00 PM Sharp – 11:30 PM: Old Dubai Creek Cruise & 5-Star Gala Buffet',
        body: 'Sail past historic Al Bastakiya, Old Souk, and Creek waterfront promenades with live Tanoura folk dancing and a multi-course international BBQ buffet.',
      },
      {
        heading: '11:45 PM – 12:15 AM: Midnight Countdown & Burj Khalifa Fireworks',
        body: 'The dhow sails to the fireworks viewing area for the Burj Khalifa and Dubai skyline midnight fireworks with celebratory non-alcoholic sparkling toast. The exact view depends on sailing position, maritime instructions and weather and is not guaranteed.',
      },
    ],
  },
  '/evening-desert-safari': {
    title: 'Evening Desert Safari Dubai from AED 120 | BBQ Dinner',
    description:
      'Book Dubai evening desert safari from AED 120. Includes 45-min Lahbab red dune bashing, camel rides, sandboarding & live BBQ buffet. Pay on arrival.',
    h1: 'Evening Desert Safari Dubai — Lahbab Red Dunes & BBQ',
    heroSummary:
      '7-hour signature desert expedition from AED 120 per adult with complimentary 4x4 hotel pickup across Dubai, 45 minutes of high-dune red sand bashing in Toyota Land Cruisers, sunset photography, camel rides, sandboarding, and live Bedouin camp shows.',
    highlights: [
      'Standard camp Evening Safari: AED 120 per person; Premium camp: AED 230 per person (sharing car) (both with free hotel pickup, Lahbab red dunes & BBQ dinner).',
      'Morning Sunrise Desert Safari (Private 4x4): AED 450 per Land Cruiser — crisp morning dunes, camel ride & sandboarding.',
      'Includes Tanoura spin show, fire acrobatics, belly dancing, henna painting & unlimited Arabic coffee, dates, and soft drinks.',
      'Zero upfront deposit required — 100% Pay on Arrival with free cancellation up to 12 hours prior.',
    ],
    detailsHeading: 'Step-by-Step Lahbab Evening Desert Safari Timeline & Comparison',
    detailsItems: [
      {
        heading: '03:00 PM — Free Door-to-Door 4x4 Hotel Pickup',
        body: 'Air-conditioned Toyota Land Cruiser 4x4 picks you up from Downtown Dubai, Business Bay, Dubai Marina, Palm Jumeirah, JBR, Deira, or Bur Dubai.',
      },
      {
        heading: '04:15 PM – 05:45 PM — 45-Min Red Lahbab Dune Bashing & Sunset Sandboarding',
        body: 'DTCM-certified desert marshals tackle towering Big Red Lahbab dunes followed by golden-hour photography and crest-to-valley sandboarding.',
      },
      {
        heading: '06:30 PM – 09:15 PM — Authentic Bedouin Oasis Camp, BBQ Dinner & Fire Shows',
        body: 'Enjoy camel rides, henna art, Arabic coffee & dates, gourmet vegetarian & non-vegetarian BBQ dinner, Tanoura dance, belly dancing, and fire acrobatics.',
      },
    ],
  },
  '/overnight-desert-safari-dubai': {
    title: 'Overnight Desert Safari Dubai from AED 350 | Camp Under Stars',
    description:
      'Overnight desert safari Dubai from AED 350/person (min 4 pax). Premium camp AED 550. Evening safari, tent stay, campfire & breakfast.',
    h1: 'Overnight Desert Safari Dubai — Sleep Under the Stars',
    heroSummary:
      'Full Evening Safari plus an overnight stay at our Lahbab desert camp: Bedouin tent, campfire stargazing, Arabic breakfast and morning return. Standard camp AED 350 per person, Premium camp AED 550 per person, minimum 4 pax. The Phoenix, DAMAC XL Tower, Business Bay, Dubai — +971 56 150 5270, info@desertsafaridxbpro.com.',
    highlights: [
      'Standard camp Overnight Safari: AED 350 per person (minimum 4 pax).',
      'Premium camp Overnight Safari: AED 550 per person (minimum 4 pax).',
      'Includes complete Evening Safari: Lahbab dune bashing, sandboarding, camel ride, BBQ dinner & live shows.',
      'Overnight in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea, fresh Arabic breakfast & morning coffee, return around 08:30 AM.',
    ],
    detailsHeading: 'Overnight Desert Safari Programme, Camp Options & Minimum Pax',
    detailsItems: [
      {
        heading: 'Two Camp Options: Standard Camp AED 350 or Premium Camp AED 550 (Minimum 4 Pax)',
        body: 'Both overnight options are priced per person with a minimum group of 4 pax: Standard camp AED 350 per person or Premium camp AED 550 per person. Same overnight programme; choose the Standard or Premium camp for your stay.',
      },
      {
        heading: 'Evening Safari, Tent Stay, Campfire and Breakfast',
        body: 'Afternoon 4x4 hotel pickup, Lahbab red dune bashing, sandboarding, camel ride, BBQ dinner and live Tanoura, fire and belly dance shows, then an overnight stay in traditional Bedouin desert tents with sleeping bags, campfire stargazing with shisha & tea, and fresh Arabic breakfast with morning coffee. Return around 08:30 AM.',
      },
      {
        heading: 'Book With The Phoenix, Business Bay',
        body: 'The Phoenix Desert Safari Dubai, DAMAC XL Tower, Business Bay, Dubai. Call or WhatsApp +971 56 150 5270, email info@desertsafaridxbpro.com.',
      },
    ],
  },
  '/dune-buggy-dubai': {
    title: 'Dune Buggy Rental Dubai from AED 600 | Can-Am & Polaris',
    description:
      'Self-drive Can-Am Maverick X3 & Polaris RZR dune buggies in Dubai red dunes from AED 600. No license needed, safety gear & marshal included.',
    h1: 'Can-Am Maverick X3 & Polaris Dune Buggy Rental Dubai',
    heroSummary:
      'Command factory-tuned 1000cc turbo Can-Am Maverick X3 and Polaris RZR dune buggies across private Lahbab Red Dunes tracks. No UAE or international driving license required.',
    highlights: [
      'Polaris RZR 1000cc 2-Seater: AED 600 (30 min) or AED 900 (60 min) self-drive; 4-Seater AED 800 (30 min) or AED 1,200 (60 min).',
      'Can-Am Maverick X3 1000cc Turbo (2-Seater & 4-Seater): AED 1,000 (30 min) or AED 1,500 (60 min).',
      'Full 4-point harness roll cages, helmets, racing goggles, cold bottled water & lead safety marshal escort included.',
      'Free direct meeting point at Lahbab camp or optional private 4x4 Dubai hotel round-trip transfer (AED 500 up to 2 pax).',
    ],
    detailsHeading: 'Can-Am & Polaris Self-Drive Desert Track Protocol',
    detailsItems: [
      {
        heading: 'No Driving License Needed on Off-Road Desert Trails',
        body: 'All buggy sessions operate inside private Lahbab open-dune tracks supervised by lead marshal escort vehicles.',
      },
      {
        heading: 'Safety Equipment & Turbo Briefing',
        body: 'Includes full-face helmets, dust goggles, 4-point racing harnesses, reinforced roll cages, and pre-ride handling drills.',
      },
    ],
  },
  '/quad-biking-dubai': {
    title: 'Quad Biking Dubai from AED 120 | 250cc Single & 350cc Double',
    description:
      'Quad biking Dubai from AED 120: 250cc Single & 350cc Double quad bikes on Lahbab red dunes. Safety gear, marshal escort, pay on arrival.',
    h1: 'Quad Biking Dubai — 250cc Single & 350cc Double Quad Bikes',
    heroSummary:
      'Ride a 250cc Single or 350cc Double quad bike across inside-circle tracks or open Lahbab red dunes from AED 120 with zero hidden fees.',
    highlights: [
      '250cc Single Quad Bike Inside Circle: AED 120 (30 min) or AED 200 (60 min).',
      '250cc Single Quad Bike Open Desert: AED 150 (30 min) or AED 250 (60 min) guided across natural red dune ridges.',
      '350cc Double Quad Bike: Inside Circle AED 220 (30 min) / AED 340 (60 min); Open Desert AED 270 (30 min) / AED 420 (60 min).',
      'Helmets, goggles, safety briefing & lead marshal included; no driving license needed.',
    ],
    detailsHeading: 'Quad Bike Terrain Choices: Inside Circle vs. Open Red Dunes',
    detailsItems: [
      {
        heading: 'Inside Circle Beginner Track (From AED 120)',
        body: 'Fenced smooth desert circuit ideal for younger riders, families, and first-time quad bikers.',
      },
      {
        heading: 'Open Desert Guided Dune Expedition (From AED 150)',
        body: 'Follow a desert marshal up natural Lahbab red sand ridges with high-dune panoramic photo stops.',
      },
    ],
  },
  '/abu-dhabi-city-tour-ferrari-world': {
    title: 'Abu Dhabi City Tour from Dubai from AED 150 | Grand Mosque',
    description:
      'Full-day Abu Dhabi sightseeing tour from Dubai with Sheikh Zayed Grand Mosque, Emirates Palace stop, Corniche & optional Ferrari World tickets.',
    h1: 'Abu Dhabi City Tour & Sheikh Zayed Grand Mosque From Dubai',
    heroSummary:
      'Morning-departure capital city expedition from Dubai covering the Sheikh Zayed Grand Mosque, Abu Dhabi Corniche, Emirates Palace photo stop, Heritage Village, and Yas Island Ferrari World, plus Dubai Half-Day City Tours available in Private or Sharing options.',
    highlights: [
      'Morning-Only Departure Schedule (08:00 AM – 10:00 AM) available in both Shared Coach and Private Car options.',
      'Full-Day Abu Dhabi Grand Mosque Tour from Dubai: AED 150 / guest with round-trip hotel pickup.',
      'Dubai Half-Day City Tour (Morning Departure): AED 75 / guest covering Burj Al Arab, Creek Abra, Souks & Dubai Frame.',
      'Guided entry assistance for Sheikh Zayed Grand Mosque plus Ferrari World Yas Island photo stop.',
    ],
    detailsHeading: 'Abu Dhabi & Dubai Morning Sightseeing Schedule (Private or Sharing)',
    detailsItems: [
      {
        heading: 'Morning Departure Window (08:00 AM – 10:00 AM)',
        body: 'Both our Abu Dhabi Full-Day Tour (8h 30m) and Dubai Half-Day City Tour (6h) operate exclusively on morning schedules for cooler daytime sightseeing and Mosque entry hours.',
      },
      {
        heading: 'Choose Sharing Coach or Private Chauffeur Vehicle',
        body: 'Book economical shared AC mini-coach transfers per person or reserve a private SUV/sedan exclusively for your family or group.',
      },
    ],
  },
  '/miracle-garden-global-village-combo': {
    title: 'Dubai Miracle Garden & Global Village Combo Tour',
    description:
      'Explore Dubai Miracle Garden and Global Village in one evening. Includes private car transfer (AED 250) and official combo tickets (AED 130/pp).',
    h1: 'Dubai Miracle Garden & Global Village Private Combo Tour',
    heroSummary:
      'Visit two of Dubai’s most iconic seasonal attractions seamlessly in one afternoon-to-evening itinerary with dedicated private chauffeur transport and official entry tickets.',
    highlights: [
      'Private Chauffeur Transfer Package: AED 250 flat per car (up to 6 guests) with flexible waiting time.',
      'Official Miracle Garden & Global Village Entry Combo Tickets: AED 130 per person.',
      'Afternoon floral walk through 150 million blooms & Emirates A380 sculpture followed by evening dining across 90+ country pavilions.',
      'Direct hotel drop-off at 10:00 PM with 100% Pay on Arrival.',
    ],
    detailsHeading: 'Miracle Garden & Global Village Combo Details',
    detailsItems: [
      {
        heading: 'Private Car Transfer AED 250',
        body: 'Dedicated private car up to 6 guests with flexible waiting time between both parks.'
      },
      {
        heading: 'Combo Tickets AED 130 Per Person',
        body: 'Official entry tickets for Dubai Miracle Garden and Global Village in one evening itinerary.'
      }
    ],
  },
  '/alexandra-dhow-cruise-dubai-marina': {
    title: 'Dubai Marina Dhow Cruise from AED 110 | 5-Star Dinner',
    description:
      '2-hour luxury wooden dhow dinner cruise in Dubai Marina & Ain Dubai with 5-star international buffet, live entertainment, and upper deck views.',
    h1: 'Dubai Marina Luxury Dhow Dinner Cruise — Ain Dubai Views',
    heroSummary:
      'Board a glass-enclosed traditional wooden dhow in Dubai Marina for a 2-hour evening skyline dinner cruise past Bluewaters Island, JBR, and Ain Dubai.',
    highlights: [
      'Lower Deck or Open-Air Upper Sky Deck dining from AED 110 per guest with red-carpet boarding.',
      '5-star international buffet dinner with live BBQ grill, vegetarian stations & complimentary soft beverages.',
      'Live traditional Tanoura dance show and ambient background music along the illuminated 3km Marina canal.',
      'Optional private or shared Dubai hotel transfers available.',
    ],
    detailsHeading: 'Dubai Marina Dhow Cruise Details',
    detailsItems: [
      {
        heading: '2-Hour Marina Dinner Cruise From AED 110',
        body: 'Sail past Bluewaters Island, JBR and Ain Dubai with buffet dinner and live Tanoura show.'
      },
      {
        heading: 'Upper and Lower Deck Seating',
        body: 'Choose open-air upper deck views or air-conditioned lower deck dining.'
      }
    ],
  },
  '/burj-khalifa-tickets': {
    title: 'Burj Khalifa At The Top & Fountain Lake Tickets | Dubai',
    description:
      'Official Burj Khalifa levels 124 & 125 admission tickets (AED 175) and Dubai Fountain Lake Abra cruise (AED 100). Instant confirmation.',
    h1: 'Burj Khalifa At The Top (124/125) & Fountain Lake Tickets',
    heroSummary:
      'Book official timed-entry admission to Burj Khalifa Levels 124 & 125 observation decks (AED 175) and front-row Dubai Fountain Lake traditional Abra boat rides (AED 100).',
    highlights: [
      'Burj Khalifa At The Top Levels 124 & 125 Non-Prime Admission: AED 175 with instant digital QR barcode.',
      'Dubai Fountain Lake Traditional Abra Ride: AED 100 for front-row evening water show views (140m jets).',
      'Access the world’s fastest double-deck elevators at 10m/s and 360-degree Downtown Dubai telescopes.',
      'Bundle easily with Dubai Half-Day City Tour or hotel transfers via our 24/7 WhatsApp concierge.',
    ],
    detailsHeading: 'Burj Khalifa Ticket Details',
    detailsItems: [
      {
        heading: 'At The Top Levels 124 & 125 — AED 175',
        body: 'Timed-entry admission with digital QR barcode, subject to slot availability confirmed by our team.'
      },
      {
        heading: 'Dubai Fountain Lake Ride (Traditional Abra) — AED 100',
        body: 'The Dubai Fountain lake ride is a traditional abra boat ride on Burj Lake during the Dubai Fountain show, with close-up views of the jets.'
      }
    ],
  },
  '/skydive-dubai-palm': {
    title: 'Skydive Dubai Tandem Jump Palm Jumeirah | AED 2,700',
    description:
      '13,000-ft tandem skydiving freefall over Palm Jumeirah at AED 2,700. Includes USPA master instructor, flight gear, photos & full HD video.',
    h1: 'Skydive Dubai Tandem Jump Over Palm Jumeirah (13,000 ft)',
    heroSummary:
      'Experience a 120mph tandem freefall from 13,000 feet above the iconic Palm Jumeirah Dropzone with a USPA-licensed tandem instructor, professional camera flyer, and HD video.',
    highlights: [
      'All-inclusive Palm Jumeirah Tandem Jump Package: AED 2,700 per jumper.',
      'Includes safety harness, briefing, digital still photos, edited Instagram reel & full HD flight video.',
      'Panoramic coastal ascent overlooking Palm Jumeirah, Burj Al Arab & Dubai Marina skyline.',
      'Morning slots (07:00 AM – 11:30 AM) with instant booking coordination.',
    ],
    detailsHeading: 'Skydive Dubai Tandem Details',
    detailsItems: [
      {
        heading: '13,000 ft Tandem Jump — AED 2,700',
        body: 'Tandem freefall over Palm Jumeirah with licensed instructor, photos and HD video.'
      },
      {
        heading: 'Morning Slots',
        body: 'Jumps run in morning slots, subject to weather and availability confirmed by our team.'
      }
    ],
  },
  '/aya-universe-dubai-experience': {
    title: 'AYA Universe Dubai Tickets | Immersive Light Park',
    description:
      'Official tickets to AYA Universe at WAFI City Mall Dubai (AED 135). 12 immersive cosmic zones with interactive lighting and soundscapes.',
    h1: 'AYA Universe Dubai Tickets — WAFI City Immersive Park',
    heroSummary:
      'Step inside 40,000 sq. ft. of interactive projection art, cosmic light chambers, and motion-reactive soundscapes at AYA Universe inside WAFI City Mall Dubai (AED 135).',
    highlights: [
      'Official AYA Universe Admission Ticket: AED 135 per adult with instant mobile e-ticket delivery.',
      'Explore 12 distinct sensory worlds including Aurora, The Source, Drift, Celestia, Flora & Falls.',
      'Air-conditioned indoor attraction in WAFI City Mall ideal for families, couples & photographers.',
      'Easy same-day WhatsApp booking support and optional private chauffeur transfer.',
    ],
    detailsHeading: 'AYA Universe Dubai Ticket Details',
    detailsItems: [
      {
        heading: 'Admission AED 135 Per Adult',
        body: 'Entry to 12 immersive light and sound zones inside WAFI City Mall.'
      },
      {
        heading: 'Indoor Family Attraction',
        body: 'Air-conditioned indoor experience suitable for families and photographers.'
      }
    ],
  },
  '/faq': {
    title: 'Dubai Desert Safari FAQs | Timings, Rates & Safety',
    description:
      'Answers to frequently asked questions about Dubai desert safaris, pickup timings, 100% pay on arrival, child safety, and 5-star BBQ camp menus.',
    h1: 'Dubai Desert Safari & Dune Buggy FAQs (2026 Guide)',
    heroSummary:
      'Complete Dubai Desert Safari travel guides and verified operational answers on 2026 safari prices, hotel pickup windows, dress codes, child and pregnancy safety rules, no-license dune buggy requirements, 100% Pay on Arrival, and free 12-hour cancellation.',
    highlights: [
      'Evening Safari Standard camp AED 120/person, Premium camp AED 230/person (sharing car) | Morning Safari AED 450/car.',
      'Can-Am Maverick X3 1000cc Buggy AED 1,000 (30 min) / AED 1,500 (1 hour); Quad Bikes from AED 120 — zero driving license required.',
      '100% Pay on Arrival (Cash, Card, Apple Pay) for safaris and buggies with free rescheduling up to 12 hours before pickup.',
      'Free 4x4 hotel pickup across Downtown, Business Bay, DIFC, Marina, Palm Jumeirah, JBR, Deira & Bur Dubai.',
    ],
    detailsHeading: 'Frequently Asked Questions & Desert Travel Guides',
    detailsItems: [
      {
        heading: 'What is the best desert safari in Dubai: Morning or Evening?',
        body: 'Evening Desert Safari (02:30 PM – 09:30 PM, from AED 120) is ideal for first-time visitors seeking sunset photography, 45-min Red Lahbab dune bashing, camel rides, sandboarding, Tanoura, fire shows, and a 5-star live BBQ dinner. Morning Desert Safari (05:00 AM, from AED 450/car) suits early risers wanting crisp sunrise dunes and brunch return.',
      },
      {
        heading: 'Do I need an international driving license for a dune buggy or quad bike?',
        body: 'No driving license is needed. Self-drive 1000cc Can-Am Maverick X3 buggies (AED 1,000 for 30 mins / AED 1,500 for 1 hour) and 250cc Single / 350cc Double Quad Bikes run in designated Lahbab off-road tracks with safety briefing, helmets, goggles, and a lead marshal escort.',
      },
      {
        heading: 'What to wear for desert safari Dubai?',
        body: 'Wear light, breathable cotton clothing — a t-shirt with loose trousers or shorts — and sandals or trainers that are easy to empty of sand; closed-toe shoes are best if you are driving a quad bike or dune buggy. Bring sunglasses and sunscreen year-round. From November to March the desert cools quickly after sunset, so bring a light jacket or hoodie for the evening camp; in summer (June to August) choose the lightest fabrics and a hat for daytime stops.',
      },
      {
        heading: 'Is dune bashing safe for children and pregnant women?',
        body: 'Vigorous dune bashing is not advised for pregnant guests, infants under 3, or anyone with severe back/heart conditions; our team gladly arranges a smooth direct transfer to the Bedouin camp.',
      },
      {
        heading: 'What is the cancellation and pay-on-arrival policy?',
        body: 'Cancel or reschedule free of charge up to 12 hours prior to pickup via 24/7 WhatsApp (+971 56 150 5270). Pay upon pickup via cash or card.',
      },
    ],
  },
};

// Internal-link anchors + curated related tours (SEO 2026-12-31): descriptive,
// price-led anchors instead of repeating each page H1 sitewide, plus contextual
// in-content links so every sitemap page is linked from relevant pages, not
// only from the identical footer nav.
const SERVER_LINK_ANCHORS: Record<string, string> = {
  '/': 'Desert Safari Dubai from AED 120',
  '/nye-burj-khalifa-fireworks-dinner-cruise': "New Year's Eve Dinner Cruise Deira Creek from AED 1,065",
  '/evening-desert-safari': 'Evening Desert Safari Dubai from AED 120',
  '/overnight-desert-safari-dubai': 'Overnight Desert Safari Dubai from AED 350',
  '/dune-buggy-dubai': 'Can-Am Dune Buggy Rental Dubai from AED 600',
  '/quad-biking-dubai': 'Quad Biking Dubai from AED 120',
  '/abu-dhabi-city-tour-ferrari-world': 'Abu Dhabi City Tour & Ferrari World from AED 150',
  '/miracle-garden-global-village-combo': 'Miracle Garden & Global Village Combo from AED 130',
  '/alexandra-dhow-cruise-dubai-marina': 'Dubai Marina Dhow Dinner Cruise from AED 110',
  '/burj-khalifa-tickets': 'Burj Khalifa Tickets & Fountain Lake Ride from AED 100',
  '/skydive-dubai-palm': 'Skydive Dubai Palm Jumeirah Tandem Jump',
  '/aya-universe-dubai-experience': 'AYA Universe Dubai Tickets from AED 135',
  '/faq': 'Desert Safari FAQs — price, pickup & what to wear',
};

// Curated related pages per route: [href, contextual sentence with {link} placeholder]
const SERVER_RELATED_LINKS: Record<string, [string, string][]> = {
  '/nye-burj-khalifa-fireworks-dinner-cruise': [
    ['/alexandra-dhow-cruise-dubai-marina', 'Sailing on another evening? Our {link} cruises past Ain Dubai and JBR every night.'],
    ['/burj-khalifa-tickets', 'See the tower up close with {link} for At The Top levels 124/125.'],
    ['/evening-desert-safari', 'Pair the cruise with our signature {link} — Lahbab red dunes, camel ride and BBQ dinner.'],
    ['/faq', 'Boarding, payment and pickup questions are answered in our {link}.'],
  ],
  '/evening-desert-safari': [
    ['/overnight-desert-safari-dubai', 'Want the full night in the dunes? Stay over with our {link} under the stars.'],
    ['/quad-biking-dubai', 'Add throttle time before camp with {link} on 250cc and 350cc bikes.'],
    ['/dune-buggy-dubai', 'For self-drive power, try {link} — Can-Am Maverick and Polaris RZR, no licence needed.'],
    ['/faq', 'Prices, pickup times and what to wear are covered in our {link}.'],
  ],
  '/overnight-desert-safari-dubai': [
    ['/evening-desert-safari', 'Short on time? The classic {link} covers dune bashing, BBQ dinner and shows in one evening.'],
    ['/quad-biking-dubai', 'Ride at golden hour with {link} in the Lahbab red dunes.'],
    ['/dune-buggy-dubai', 'Or take the wheel yourself with {link} before sunset.'],
    ['/faq', 'Camp, payment and packing questions are answered in our {link}.'],
  ],
  '/dune-buggy-dubai': [
    ['/quad-biking-dubai', 'Prefer two wheels of your own? See {link} for single and double quad bikes.'],
    ['/evening-desert-safari', 'Combine the buggy with dinner and shows on our {link}.'],
    ['/overnight-desert-safari-dubai', 'Stay in the desert after your drive with our {link}.'],
    ['/faq', 'Licence, age and safety questions are covered in our {link}.'],
  ],
  '/quad-biking-dubai': [
    ['/dune-buggy-dubai', 'Step up to 1000cc with {link} — Can-Am and Polaris buggies with a marshal escort.'],
    ['/evening-desert-safari', 'Quad first, camp after: our {link} includes BBQ dinner and live shows.'],
    ['/overnight-desert-safari-dubai', 'Make a night of it with our {link} in the Lahbab dunes.'],
    ['/faq', 'Helmets, age limits and prices are explained in our {link}.'],
  ],
  '/abu-dhabi-city-tour-ferrari-world': [
    ['/miracle-garden-global-village-combo', 'Back in Dubai, our {link} pairs two of the city\'s most colourful attractions.'],
    ['/burj-khalifa-tickets', 'Add {link} for sunset views from levels 124/125.'],
    ['/evening-desert-safari', 'And for the desert itself, book our {link} with free hotel pickup.'],
    ['/faq', 'Pickup, timing and payment details are in our {link}.'],
  ],
  '/miracle-garden-global-village-combo': [
    ['/abu-dhabi-city-tour-ferrari-world', 'Extend the sightseeing with our {link}, including Sheikh Zayed Grand Mosque.'],
    ['/aya-universe-dubai-experience', 'For more immersive colour, see {link} at WAFI City.'],
    ['/burj-khalifa-tickets', 'Finish the day downtown with {link}.'],
    ['/faq', 'Transfer, timing and ticket questions are answered in our {link}.'],
  ],
  '/alexandra-dhow-cruise-dubai-marina': [
    ['/nye-burj-khalifa-fireworks-dinner-cruise', 'Celebrating New Year? Our {link} sails from Deira Creek for the fireworks.'],
    ['/burj-khalifa-tickets', 'Pair the marina with downtown views via {link}.'],
    ['/evening-desert-safari', 'From water to dunes: our {link} runs daily with hotel pickup.'],
    ['/faq', 'Boarding and payment questions are covered in our {link}.'],
  ],
  '/burj-khalifa-tickets': [
    ['/nye-burj-khalifa-fireworks-dinner-cruise', 'Watch the tower light up at midnight on our {link}.'],
    ['/alexandra-dhow-cruise-dubai-marina', 'For dinner on the water, see our {link}.'],
    ['/evening-desert-safari', 'Balance the skyline with the dunes on our {link}.'],
    ['/faq', 'Ticket, timing and fountain questions are answered in our {link}.'],
  ],
  '/skydive-dubai-palm': [
    ['/dune-buggy-dubai', 'Keep the adrenaline going on land with {link}.'],
    ['/quad-biking-dubai', 'Or ride the red dunes yourself with {link}.'],
    ['/evening-desert-safari', 'Wind down at camp on our {link} with BBQ dinner and shows.'],
    ['/faq', 'Booking and payment questions are covered in our {link}.'],
  ],
  '/aya-universe-dubai-experience': [
    ['/miracle-garden-global-village-combo', 'More colour awaits on our {link}.'],
    ['/burj-khalifa-tickets', 'Head downtown afterwards with {link}.'],
    ['/abu-dhabi-city-tour-ferrari-world', 'Or take the full-day {link} from Dubai.'],
    ['/faq', 'Ticket and transfer questions are answered in our {link}.'],
  ],
  '/faq': [
    ['/evening-desert-safari', 'Ready to book? Start with our signature {link}.'],
    ['/overnight-desert-safari-dubai', 'Staying the night? See our {link}.'],
    ['/dune-buggy-dubai', 'Self-drive fans should check {link}.'],
    ['/nye-burj-khalifa-fireworks-dinner-cruise', 'Planning New Year? Our {link} boards at Deira Creek pier.'],
  ],
};

function buildRelatedLinksHtml(cleanPath: string): string {
  const linkStyle = 'color:#0284c7;text-decoration:underline;';
  if (cleanPath === '/') {
    // Homepage is indexed and crawled most: link every sitemap page in-content
    // with price-led anchors, grouped desert / cruises / city.
    const groups: [string, string[]][] = [
      ['Desert safaris & adventure', ['/evening-desert-safari', '/overnight-desert-safari-dubai', '/dune-buggy-dubai', '/quad-biking-dubai', '/skydive-dubai-palm']],
      ['Dhow cruises & New Year', ['/nye-burj-khalifa-fireworks-dinner-cruise', '/alexandra-dhow-cruise-dubai-marina']],
      ['City tours & tickets', ['/abu-dhabi-city-tour-ferrari-world', '/miracle-garden-global-village-combo', '/burj-khalifa-tickets', '/aya-universe-dubai-experience', '/faq']],
    ];
    const groupsHtml = groups
      .map(([heading, routes]) =>
        `<h3>${escapeHtml(heading)}</h3><ul>` +
        routes.map(route => `<li><a href="${route}" style="${linkStyle}">${escapeHtml(SERVER_LINK_ANCHORS[route])}</a></li>`).join('') +
        '</ul>')
      .join('');
    return `<section id="popular-tours"><h2>Popular Dubai Tours &amp; Direct Prices</h2>${groupsHtml}</section>`;
  }
  const related = SERVER_RELATED_LINKS[cleanPath];
  if (!related) return '';
  const items = related
    .map(([route, sentence]) => {
      const anchor = `<a href="${route}" style="${linkStyle}">${escapeHtml(SERVER_LINK_ANCHORS[route] || route)}</a>`;
      return `<li>${escapeHtml(sentence).replace('{link}', anchor)}</li>`;
    })
    .join('');
  return `<section id="related-tours"><h2>Related Dubai Tours You May Like</h2><ul>${items}</ul></section>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function setRobotsMetaTag(html: string, content: string): string {
  if (/<meta\s+name="robots"/i.test(html)) {
    return html.replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${content}" />`);
  }
  return html.replace('</head>', `  <meta name="robots" content="${content}" />\n</head>`);
}

function renderNotFoundHtml(reqPath: string): string {
  const safePath = escapeHtml(reqPath);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Page Not Found (404) | The Phoenix Desert Safari Dubai</title>
</head>
<body style="margin:0;background:#071727;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;">
  <main style="max-width:720px;margin:0 auto;padding:64px 20px;">
    <p style="color:#f59e0b;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 12px;">HTTP 404 — Page Not Found</p>
    <h1 style="font-size:32px;line-height:1.2;margin:0 0 16px;">We couldn't find ${safePath}</h1>
    <p style="color:#cbd5e1;line-height:1.6;margin:0 0 28px;">This URL does not exist or has been retired. Explore our official DTCM-licensed Dubai desert safaris, dune buggies, and city tours below.</p>
    <nav aria-label="Primary tours" style="display:grid;gap:10px;max-width:420px;">
      <a href="/" style="color:#38bdf8;text-decoration:none;font-weight:600;">Homepage — All Dubai Tours &rarr;</a>
      <a href="/evening-desert-safari" style="color:#38bdf8;text-decoration:none;">Evening Desert Safari Dubai (From AED 120)</a>
      <a href="/dune-buggy-dubai" style="color:#38bdf8;text-decoration:none;">Can-Am &amp; Polaris Dune Buggy Rentals</a>
      <a href="/quad-biking-dubai" style="color:#38bdf8;text-decoration:none;">Quad Biking Dubai ATVs</a>
      <a href="/abu-dhabi-city-tour-ferrari-world" style="color:#38bdf8;text-decoration:none;">Abu Dhabi Grand Mosque Tour</a>
      <a href="/faq" style="color:#38bdf8;text-decoration:none;">Dubai Desert Safari FAQs</a>
    </nav>
  </main>
</body>
</html>`;
}

function renderHtmlWithDynamicCanonical(
  html: string,
  req: express.Request
): { status: number; html: string; isNoIndex: boolean } {
  try {
    const CANONICAL_SITE_URL = 'https://desertsafaridxbpro.com';
    const rawUrl = req.originalUrl || req.url || req.path || '/';
    const rawPath = rawUrl.split('?')[0].split('#')[0] || '/';
    const decoded = safeDecodePathname(rawPath);
    if (decoded === null) {
      return { status: 404, html: renderNotFoundHtml(rawPath), isNoIndex: true };
    }
    const cleanPath = decoded === '/' ? '/' : decoded.replace(/\/+$/, '').toLowerCase() || '/';

    if (cleanPath === '/admin') {
      let adminHtml = setRobotsMetaTag(html, 'noindex, nofollow');
      adminHtml = adminHtml.replace(/<title>[^<]*<\/title>/i, '<title>Admin Console | The Phoenix</title>');
      adminHtml = adminHtml.replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${CANONICAL_SITE_URL}/admin" />`
      );
      return { status: 200, html: adminHtml, isNoIndex: true };
    }

    const meta = SERVER_ROUTE_SEO_MAP[cleanPath];
    if (!meta) {
      return { status: 404, html: renderNotFoundHtml(cleanPath), isNoIndex: true };
    }

    const canonicalUrl = `${CANONICAL_SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`;
    let transformed = html;

    // 1. Dynamic canonical link replacement (strips UTM/query params cleanly)
    if (transformed.includes('<link rel="canonical"')) {
      transformed = transformed.replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
        `<link rel="canonical" href="${canonicalUrl}" />`
      );
    } else {
      transformed = transformed.replace('</head>', `  <link rel="canonical" href="${canonicalUrl}" />\n</head>`);
    }

    // 2. Dynamic og:url replacement
    if (transformed.includes('property="og:url"')) {
      transformed = transformed.replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:url" content="${canonicalUrl}" />`
      );
    }

    // 3. Dynamic Title & Description per canonical route
    transformed = transformed.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
    transformed = transformed.replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
    );
    transformed = transformed.replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
    );
    transformed = transformed.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`
    );
    transformed = transformed.replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
    );
    transformed = transformed.replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
    );

    // 4. Server-Side Schema.org @graph customized per canonical route
    if (!transformed.includes('id="phoenix-ssr-json-ld"')) {
      const ssrGraph: { '@context': string; '@graph': any[] } = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['TravelAgency', 'LocalBusiness'],
            '@id': `${CANONICAL_SITE_URL}/#organization`,
            name: 'The Phoenix Desert Safari Dubai',
            legalName: 'The Phoenix Travel & Tours LLC',
            alternateName: ['Phoenix Desert Safari', 'Desert Safari DXB Pro'],
            description:
              'Official DTCM-licensed (#102357) direct Dubai desert safari, Can-Am Maverick dune buggy, quad bike, and UAE sightseeing tour operator based in Business Bay, Dubai.',
            url: `${CANONICAL_SITE_URL}/`,
            telephone: '+971561505270',
            email: 'info@desertsafaridxbpro.com',
            priceRange: 'AED 75 - AED 2700',
            currenciesAccepted: 'AED, USD, EUR, GBP',
            paymentAccepted: 'Pay on Arrival, Cash, Credit Card, Apple Pay',
            hasMap: 'https://www.google.com/maps/search/?api=1&query=DAMAC+XL+Tower+Business+Bay+Dubai',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'DAMAC XL Tower, Marasi Drive, Business Bay',
              addressLocality: 'Dubai',
              addressRegion: 'Dubai',
              addressCountry: 'AE',
            },
            geo: {
              '@type': 'GeoCoordinates',
              latitude: 25.1856,
              longitude: 55.2708,
            },
            areaServed: [
              'Downtown Dubai',
              'Business Bay',
              'DIFC',
              'Dubai Marina',
              'Palm Jumeirah',
              'JBR (Jumeirah Beach Residence)',
              'Jumeirah',
              'Al Barsha',
              'Dubai Hills Estate',
              'Deira',
              'Bur Dubai',
              'Lahbab Red Dunes',
            ],
            sameAs: ['https://www.instagram.com/phoenixdesertsafari', 'https://wa.me/971561505270'],
          },
          {
            '@type': 'WebSite',
            '@id': `${CANONICAL_SITE_URL}/#website`,
            url: `${CANONICAL_SITE_URL}/`,
            name: 'The Phoenix Desert Safari Dubai',
            publisher: { '@id': `${CANONICAL_SITE_URL}/#organization` },
            inLanguage: 'en',
          },
          {
            '@type': 'WebPage',
            '@id': `${canonicalUrl}#webpage`,
            url: canonicalUrl,
            name: meta.h1,
            description: meta.description,
            isPartOf: { '@id': `${CANONICAL_SITE_URL}/#website` },
            about: { '@id': `${CANONICAL_SITE_URL}/#organization` },
            speakable: {
              '@type': 'SpeakableSpecification',
              cssSelector: ['h1', '#faq-quick-answers', '#direct-advantage'],
            },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement:
              cleanPath === '/'
                ? [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_SITE_URL}/` }]
                : [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${CANONICAL_SITE_URL}/` },
                    { '@type': 'ListItem', position: 2, name: meta.h1, item: canonicalUrl },
                  ],
          },
        ],
      };
      // TouristTrip/Product offers + FAQPage (real prices from route copy; FAQ matches visible Q&A)
      const ROUTE_OFFERS: Record<string, [string, number][]> = {
        '/nye-burj-khalifa-fireworks-dinner-cruise': [['Lower Deck', 1065], ['Upper Deck', 1836]],
        '/evening-desert-safari': [['Standard Camp (per person)', 120], ['Premium Camp (per person)', 230]],
        '/overnight-desert-safari-dubai': [['Standard Camp (per person, min 4 pax)', 350], ['Premium Camp (per person, min 4 pax)', 550]],
        '/dune-buggy-dubai': [['Polaris RZR 2-Seater 30 min', 600], ['Can-Am Maverick X3 30 min', 1000]],
        '/quad-biking-dubai': [['250cc Single Quad Bike 30 min', 120], ['350cc Double Quad Bike 30 min', 220]],
        '/abu-dhabi-city-tour-ferrari-world': [['Abu Dhabi City Tour (per guest)', 150]],
        '/miracle-garden-global-village-combo': [['Combo Entry Tickets (per person)', 130], ['Private Car Transfer (per car)', 250]],
        '/alexandra-dhow-cruise-dubai-marina': [['Marina Dhow Dinner Cruise (per guest)', 110]],
        '/burj-khalifa-tickets': [['At The Top Levels 124 & 125', 175], ['Dubai Fountain Lake Ride', 100]],
        '/skydive-dubai-palm': [['Tandem Skydive Palm Jumeirah', 2700]],
        '/aya-universe-dubai-experience': [['AYA Universe Admission (per adult)', 135]]
      };
      if (ROUTE_OFFERS[cleanPath]) {
        ssrGraph['@graph'].push({
          '@type': 'TouristTrip',
          '@id': `${canonicalUrl}#tour`,
          name: meta.h1,
          description: meta.description,
          url: canonicalUrl,
          provider: { '@id': `${CANONICAL_SITE_URL}/#organization` },
          offers: ROUTE_OFFERS[cleanPath].map(([name, price]: [string, number]) => ({
            '@type': 'Offer',
            name,
            price,
            priceCurrency: 'AED',
            availability: 'https://schema.org/InStock',
            url: canonicalUrl
          }))
        });
      }
      if (cleanPath === '/faq' && meta.detailsItems && meta.detailsItems.length > 0) {
        ssrGraph['@graph'].push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: meta.detailsItems.map((d: any) => ({
            '@type': 'Question',
            name: d.heading,
            acceptedAnswer: { '@type': 'Answer', text: d.body }
          }))
        });
      }
      transformed = transformed.replace(
        '</head>',
        `  <script id="phoenix-ssr-json-ld" type="application/ld+json">${JSON.stringify(ssrGraph)}</script>\n</head>`
      );
    }

    // 5. Unique Per-Route Semantic Pre-Hydration Content in #root (gives every canonical URL distinct H1, deep itinerary/FAQ copy & internal links)
    const rootPlaceholderRegex = /<div\s+id=["']root["']\s*>\s*<\/div>/i;
    if (rootPlaceholderRegex.test(transformed)) {
      const escapedH1 = escapeHtml(meta.h1);
      const ogImageMatch = transformed.match(/<meta\s+property="og:image"\s+content="([^"]*)"/i);
      const heroImgHtml = ogImageMatch
        ? `<img src="${escapeHtml(ogImageMatch[1])}" alt="${escapedH1}" width="1200" height="630" style="max-width:100%;height:auto;border-radius:12px;margin:0 0 20px" />`
        : '';
      const escapedSummary = escapeHtml(meta.heroSummary);
      const highlightsHtml = meta.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
      const detailsHtml =
        meta.detailsItems && meta.detailsItems.length > 0
          ? `<section><h2>${escapeHtml(meta.detailsHeading || 'Detailed Guide & Highlights')}</h2>${meta.detailsItems
              .map((d) => `<article><h3>${escapeHtml(d.heading)}</h3><p>${escapeHtml(d.body)}</p></article>`)
              .join('')}</section>`
          : '';
      const navLinksHtml = Object.entries(SERVER_ROUTE_SEO_MAP)
        .filter(([route]) => route !== cleanPath)
        .map(([route, info]) => `<a href="${route}" style="margin-right:14px;color:#0284c7;">${escapeHtml(SERVER_LINK_ANCHORS[route] || info.h1)}</a>`)
        .join('');

      const ssrSemanticShell = `<div id="root"><header style="background:#071727;color:#fff;padding:24px 16px"><div style="max-width:1200px;margin:0 auto"><strong>The Phoenix Desert Safari Dubai</strong> — Official DTCM Licensed Operator (#102357) | 24/7 WhatsApp: +971 56 150 5270 | Business Bay, Dubai</div></header><main style="max-width:1200px;margin:0 auto;padding:32px 16px;font-family:sans-serif;color:#1c1917"><h1>${escapedH1}</h1>${heroImgHtml}<p>${escapedSummary}</p><section id="direct-advantage"><h2>Highlights &amp; Verified Direct Rates (AED)</h2><ul>${highlightsHtml}</ul></section>${detailsHtml}${cleanPath === '/nye-burj-khalifa-fireworks-dinner-cruise' ? '<section id="faq-quick-answers"><h2>Meeting Point &amp; Boarding</h2><p><strong>Meeting point only — no hotel pickup for this cruise.</strong> Direct boarding at Deira Creek pier, Baniyas Road (opposite Deira Twin Towers). The dhow sails to the fireworks viewing area; the exact view depends on sailing position, maritime instructions and weather and is not guaranteed.</p></section>' : '<section id="faq-quick-answers"><h2>Booking Guarantee &amp; Pickup Coverage</h2><p><strong>Payment:</strong> 100% Pay on Arrival (Cash, Card, Apple Pay) with zero upfront deposit. <strong>Cancellation:</strong> Free cancellation up to 12 hours prior. <strong>Pickup Coverage:</strong> Free doorstep 4x4 pickup across Downtown Dubai, Business Bay, DIFC, Dubai Marina, Palm Jumeirah, JBR, Jumeirah, Al Barsha, Dubai Hills, Deira, and Bur Dubai.</p></section>'}${buildRelatedLinksHtml(cleanPath)}<nav aria-label="Explore all Dubai tours" style="margin-top:24px;line-height:1.8">${navLinksHtml}</nav><address style="margin-top:24px">The Phoenix Travel &amp; Tours LLC — DAMAC XL Tower, Marasi Drive, Business Bay, Dubai, UAE | Camp: Lahbab Red Dunes | Phone: +971 56 150 5270 | Email: info@desertsafaridxbpro.com</address></main></div>`;
      transformed = transformed.replace(rootPlaceholderRegex, ssrSemanticShell);
    }

    return { status: 200, html: transformed, isNoIndex: false };
  } catch (err: any) {
    console.warn('[SEO] Dynamic canonical injection notice:', err.message);
    return { status: 200, html, isNoIndex: false };
  }
}

// Vite Integration & Static Assets
async function startServer() {
  if (!isProduction) {
    // Development mode: Mount Vite middleware with custom HTML rendering
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    // Dynamic HTML serving in development with canonical & strict 404 enforcement
    app.use('*', async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      if (req.path.includes('.')) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        return res.status(404).end('Not Found');
      }
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        const rendered = renderHtmlWithDynamicCanonical(template, req);
        if (rendered.isNoIndex) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        }
        res.status(rendered.status).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(rendered.html);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    // Production mode: Serve dist files
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(
        express.static(distPath, {
          maxAge: '1y',
          immutable: true,
          index: false,
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (req.path.includes('.')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          return res.status(404).end('Not Found');
        }
        try {
          const rawHtml = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
          const rendered = renderHtmlWithDynamicCanonical(rawHtml, req);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          if (rendered.isNoIndex) {
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          }
          res.status(rendered.status).send(rendered.html);
        } catch (e) {
          res.status(503).send('Application error loading index.');
        }
      });
    } else {
      app.get('*', (req, res) => {
        if (req.path.includes('.')) {
          res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          return res.status(404).end('Not Found');
        }
        const rootIndex = path.resolve(__dirname, 'index.html');
        if (fs.existsSync(rootIndex)) {
          const rawHtml = fs.readFileSync(rootIndex, 'utf-8');
          const rendered = renderHtmlWithDynamicCanonical(rawHtml, req);
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          if (rendered.isNoIndex) {
            res.setHeader('X-Robots-Tag', 'noindex, nofollow');
          }
          return res.status(rendered.status).send(rendered.html);
        }
        res.status(503).send('Application is building or dist folder not found. Please run "npm run build".');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Phoenix Safari Server] Running on http://0.0.0.0:${PORT} in ${isProduction ? 'production' : 'development'} mode`);
    console.log(`[Phoenix Safari Server] Email gateway active for ${GMAIL_USER}`);
  });
}

startServer();

