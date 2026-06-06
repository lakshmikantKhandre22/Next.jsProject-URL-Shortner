import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getToken } from 'next-auth/jwt';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';
import { isRateLimited } from '@/lib/rate-limiter';
import { revalidatePath } from 'next/cache';

// Reserved paths that cannot be used as short codes
const RESERVED_CODES = new Set([
  'api',
  'dashboard',
  'analytics',
  'error',
  'components',
  'lib',
  'models',
  'actions',
  'hooks',
  'public',
  'favicon.ico'
]);

// URL validation schema
const shortenSchema = z.object({
  originalUrl: z.string().url('Invalid URL format. Make sure to include http:// or https://'),
  customCode: z
    .string()
    .min(3, 'Custom code must be at least 3 characters long')
    .max(12, 'Custom code must be at most 12 characters long')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Custom code must contain only letters, numbers, hyphens, and underscores')
    .nullable()
    .optional()
    .or(z.literal('')),
  expiresAt: z
    .string()
    .datetime({ message: 'Invalid expiration date format' })
    .nullable()
    .optional()
    .or(z.literal(null))
    .or(z.literal('')),
});

function generateRandomCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function POST(request) {
  try {
    // 1. Rate Limiting check
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
    
    // Allow 15 URL shortening requests per minute per IP
    const limited = await isRateLimited(ip, 15);
    if (limited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again after a minute.' },
        { status: 429 }
      );
    }



    // 2. Parse and Validate body
    const body = await request.json();
    const validation = shortenSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues?.[0]?.message || 'Invalid input data' },
        { status: 400 }
      );
    }

    let { originalUrl, customCode, expiresAt } = validation.data;

    // Connect to database
    await dbConnect();

    let shortCode = '';

    // Handle Custom Code
    if (customCode) {
      const lowerCode = customCode.trim();
      
      // Check if it's a reserved path
      if (RESERVED_CODES.has(lowerCode.toLowerCase())) {
        return NextResponse.json(
          { error: 'This custom code is reserved. Please use another name.' },
          { status: 400 }
        );
      }

      // Check if the custom code is already taken
      const existingUrl = await Url.findOne({ shortCode: lowerCode });
      if (existingUrl) {
        return NextResponse.json(
          { error: 'This custom code is already in use.' },
          { status: 400 }
        );
      }

      shortCode = lowerCode;
    } else {
      // Generate unique random short code
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 10) {
        shortCode = generateRandomCode(6);
        // Ensure not in reserved codes
        if (RESERVED_CODES.has(shortCode.toLowerCase())) {
          attempts++;
          continue;
        }
        const existing = await Url.findOne({ shortCode });
        if (!existing) {
          isUnique = true;
        }
        attempts++;
      }

      if (!isUnique) {
        return NextResponse.json(
          { error: 'Failed to generate a unique short code. Please try again.' },
          { status: 500 }
        );
      }
    }

    // Prepare expiration date
    let expiryDate = null;
    if (expiresAt) {
      expiryDate = new Date(expiresAt);
      if (expiryDate <= new Date()) {
        return NextResponse.json(
          { error: 'Expiration date must be in the future.' },
          { status: 400 }
        );
      }
    }

    // Check if there is an active user session to link the URL to
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    const userId = token?.id || null;

    // Save url mapping
    const newUrl = await Url.create({
      userId,
      originalUrl,
      shortCode,
      expiresAt: expiryDate,
      clickCount: 0
    });

    revalidatePath('/dashboard');

    return NextResponse.json(
      {
        success: true,
        data: {
          id: newUrl._id,
          originalUrl: newUrl.originalUrl,
          shortCode: newUrl.shortCode,
          clickCount: newUrl.clickCount,
          createdAt: newUrl.createdAt,
          expiresAt: newUrl.expiresAt
        }
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error in URL shortening api:', error);
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    );
  }
}
