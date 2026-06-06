import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';

export async function GET(request, context) {
  try {
    const { shortCode } = await context.params;

    if (!shortCode) {
      return NextResponse.json({ error: 'Short code is missing' }, { status: 400 });
    }

    await dbConnect();

    const urlMapping = await Url.findOne({ shortCode });

    if (!urlMapping) {
      return NextResponse.json({ error: 'Short URL not found' }, { status: 404 });
    }

    // Prepare aggregated analytics statistics
    const analytics = urlMapping.analytics || [];
    
    // 1. Browsers
    const browsers = {};
    // 2. OS
    const os = {};
    // 3. Devices
    const devices = {};
    // 4. Referrers
    const referrers = {};
    // 5. Clicks by date (Timeline)
    const timeline = {};

    analytics.forEach((item) => {
      // Browser
      const browserName = item.browser || 'Unknown';
      browsers[browserName] = (browsers[browserName] || 0) + 1;
      // OS
      const osName = item.os || 'Unknown';
      os[osName] = (os[osName] || 0) + 1;
      // Device
      const deviceName = item.device || 'Desktop';
      devices[deviceName] = (devices[deviceName] || 0) + 1;
      // Referrer
      const refName = item.referrer || 'Direct';
      referrers[refName] = (referrers[refName] || 0) + 1;
      
      // Timeline (format: YYYY-MM-DD)
      if (item.timestamp) {
        const dateStr = new Date(item.timestamp).toISOString().split('T')[0];
        timeline[dateStr] = (timeline[dateStr] || 0) + 1;
      }
    });

    // Format for charts
    const formatData = (obj) => Object.entries(obj).map(([name, value]) => ({ name, value }));

    return NextResponse.json({
      success: true,
      data: {
        originalUrl: urlMapping.originalUrl,
        shortCode: urlMapping.shortCode,
        clickCount: urlMapping.clickCount,
        createdAt: urlMapping.createdAt,
        expiresAt: urlMapping.expiresAt,
        summary: {
          browsers: formatData(browsers),
          os: formatData(os),
          devices: formatData(devices),
          referrers: formatData(referrers),
          timeline: Object.entries(timeline).map(([date, clicks]) => ({ date, clicks })).sort((a, b) => a.date.localeCompare(b.date))
        },
        rawLogs: analytics.slice(-100).reverse() // limit to latest 100 raw entries, newest first
      }
    });

  } catch (error) {
    console.error('Error fetching analytics details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
