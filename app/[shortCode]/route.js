import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';

function parseUserAgent(uaString) {
  if (!uaString) {
    return { browser: 'Unknown', os: 'Unknown', device: 'Desktop' };
  }
  
  let browser = 'Unknown';
  let os = 'Unknown';
  let device = 'Desktop';

  const ua = uaString.toLowerCase();

  // Device detection
  if (/ipad|tablet|playbook|silk/i.test(ua)) {
    device = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    device = 'Mobile';
  }

  // OS detection
  if (ua.includes('windows')) {
    os = 'Windows';
  } else if (ua.includes('macintosh') || ua.includes('mac os x') || ua.includes('mac_powerpc')) {
    os = 'macOS';
  } else if (ua.includes('android')) {
    os = 'Android';
    if (device === 'Desktop') device = 'Mobile'; // fallback
  } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
    os = 'iOS';
    if (device === 'Desktop') device = 'Mobile'; // fallback
  } else if (ua.includes('linux')) {
    os = 'Linux';
  }

  // Browser detection
  if (ua.includes('edg/') || ua.includes('edge')) {
    browser = 'Edge';
  } else if (ua.includes('opr/') || ua.includes('opera')) {
    browser = 'Opera';
  } else if (ua.includes('firefox') || ua.includes('fxios')) {
    browser = 'Firefox';
  } else if (ua.includes('chrome') || ua.includes('crios')) {
    browser = 'Chrome';
  } else if (ua.includes('safari') && !ua.includes('chrome') && !ua.includes('android')) {
    browser = 'Safari';
  }

  return { browser, os, device };
}

export async function GET(request, context) {
  try {
    const { shortCode } = await context.params;

    if (!shortCode) {
      return NextResponse.json({ error: 'Short code is missing' }, { status: 400 });
    }

    await dbConnect();

    // Find the URL document
    const urlMapping = await Url.findOne({ shortCode });

    if (!urlMapping) {
      // Redirect to a friendly custom error page
      return NextResponse.redirect(new URL(`/error?type=notfound&code=${shortCode}`, request.url));
    }

    // Check if expired
    if (urlMapping.expiresAt && new Date(urlMapping.expiresAt) <= new Date()) {
      return NextResponse.redirect(new URL(`/error?type=expired&code=${shortCode}`, request.url));
    }

    // Gather statistics
    const userAgent = request.headers.get('user-agent') || '';
    const referrerHeader = request.headers.get('referer') || '';
    
    // Parse referrer to get a readable domain name
    let referrer = 'Direct';
    if (referrerHeader) {
      try {
        const urlObj = new URL(referrerHeader);
        referrer = urlObj.hostname || 'Unknown';
      } catch (e) {
        referrer = 'Referral';
      }
    }

    // Client IP (obfuscated/hashed for privacy if needed, but since it's local we save a masked IP)
    const forwarded = request.headers.get('x-forwarded-for');
    let rawIp = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
    
    // Mask IP for basic privacy (e.g. 192.168.1.150 -> 192.168.1.xxx)
    const ipParts = rawIp.split('.');
    const ip = ipParts.length === 4 ? `${ipParts[0]}.${ipParts[1]}.${ipParts[2]}.xxx` : rawIp;

    const { browser, os, device } = parseUserAgent(userAgent);

    const analyticsLog = {
      timestamp: new Date(),
      ip,
      referrer,
      userAgent: userAgent.substring(0, 150), // Truncate user-agent to keep DB clean
      browser,
      os,
      device
    };

    // Increment click count and store the analytics log
    await Url.updateOne(
      { _id: urlMapping._id },
      {
        $inc: { clickCount: 1 },
        $push: { analytics: analyticsLog }
      }
    );

    // Redirect to original URL
    return NextResponse.redirect(new URL(urlMapping.originalUrl));

  } catch (error) {
    console.error('Error in URL redirect handler:', error);
    // Standard server error fallback
    return NextResponse.redirect(new URL('/error?type=servererror', request.url));
  }
}
