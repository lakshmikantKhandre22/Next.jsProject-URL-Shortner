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

    return NextResponse.json({
      success: true,
      data: {
        id: urlMapping._id,
        originalUrl: urlMapping.originalUrl,
        shortCode: urlMapping.shortCode,
        clickCount: urlMapping.clickCount,
        createdAt: urlMapping.createdAt,
        expiresAt: urlMapping.expiresAt,
        analyticsCount: urlMapping.analytics.length
      }
    });
  } catch (error) {
    console.error('Error fetching short URL metadata:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
