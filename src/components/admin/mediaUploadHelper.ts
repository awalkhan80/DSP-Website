import { CMSConfig, Experience, OffRoadPricingConfig } from '../../types';
import { getStoredAdminSession } from '../../utils/adminAuth';

const ALLOWED_CLIENT_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function optimizeImageDataUrl(dataUrl: string, mimeType: string, maxDimension = 1920): Promise<{ dataUrl: string; mimeType: string }> {
  return new Promise((resolve) => {
    if (mimeType === 'image/gif') {
      resolve({ dataUrl, mimeType });
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width <= maxDimension && height <= maxDimension && dataUrl.length < 1_800_000) {
          resolve({ dataUrl, mimeType });
          return;
        }
        const scale = Math.min(1, maxDimension / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, mimeType });
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outputMime = mimeType === 'image/png' ? 'image/png' : 'image/jpeg';
        const optimized = canvas.toDataURL(outputMime, 0.86);
        resolve({ dataUrl: optimized, mimeType: outputMime });
      } catch {
        resolve({ dataUrl, mimeType });
      }
    };
    img.onerror = () => resolve({ dataUrl, mimeType });
    img.src = dataUrl;
  });
}

export async function uploadAdminImage(file: File): Promise<string> {
  if (!ALLOWED_CLIENT_MIMES.includes(file.type.toLowerCase())) {
    throw new Error('Please choose a JPG, PNG, WebP, or GIF image file.');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image file must be under 15 MB.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const { dataUrl, mimeType } = await optimizeImageDataUrl(rawDataUrl, file.type.toLowerCase(), 1920);

  const session = getStoredAdminSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (session?.token) {
    headers['Authorization'] = `Bearer ${session.token}`;
  }

  const res = await fetch('/api/admin/upload-image', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      filename: file.name,
      mimeType,
      dataBase64: dataUrl,
    }),
  });

  if (res.ok) {
    const json = await res.json();
    if (json?.ok && typeof json.url === 'string') {
      return json.url;
    }
  }

  // Fallback for static/offline preview if backend upload route is unavailable
  if (res.status === 401) {
    throw new Error('Admin session expired. Please sign out and sign in again.');
  }
  const compact = await optimizeImageDataUrl(rawDataUrl, 'image/jpeg', 1200);
  return compact.dataUrl;
}

export async function persistCmsStateToServer(payload: {
  cmsConfig?: CMSConfig;
  experiences?: Experience[];
  offRoadPricing?: OffRoadPricingConfig;
}): Promise<boolean> {
  try {
    const session = getStoredAdminSession();
    if (!session?.token) return false;
    const res = await fetch('/api/admin/cms-state', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}
