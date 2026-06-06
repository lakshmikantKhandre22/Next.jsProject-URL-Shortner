import dbConnect from './db';
import RateLimit from '../models/RateLimit';

/**
 * Checks if a given IP has exceeded the allowed rate limit.
 * Defaults to 15 requests per minute.
 * 
 * @param {string} ip - Client IP address
 * @param {number} limit - Maximum allowed requests in 60 seconds
 * @returns {Promise<boolean>} - True if rate-limited, false otherwise
 */
export async function isRateLimited(ip, limit = 15) {
  try {
    await dbConnect();
    
    // Count existing requests for this IP.
    // MongoDB's TTL index will automatically prune requests older than 60s.
    const requestCount = await RateLimit.countDocuments({ ip });
    
    if (requestCount >= limit) {
      return true;
    }
    
    // Register the current request
    await RateLimit.create({ ip });
    return false;
  } catch (error) {
    console.error('Rate limiter error:', error);
    // Fail-open in case of DB issues so users aren't locked out, or fail-closed based on security preference.
    // We will fail-open here.
    return false;
  }
}
