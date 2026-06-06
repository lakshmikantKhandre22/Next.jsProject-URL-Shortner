import React from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';
import DashboardTable from '@/components/DashboardTable';
import { BarChart3 } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Link Dashboard | SnipURL',
  description: 'Manage your shortened URLs, track total click counts, search for custom aliases, or view detailed link analytics.',
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login?callbackUrl=/dashboard');
  }

  let urls = [];
  
  try {
    await dbConnect();
    
    // Fetch URLs from DB for this user, sorted newest first
    const rawUrls = await Url.find({ userId: session.user.id }).sort({ createdAt: -1 });

    // Serialize Mongoose docs to plain JSON objects for client component compliance
    urls = rawUrls.map((doc) => {
      const obj = doc.toObject();
      return {
        _id: obj._id.toString(),
        originalUrl: obj.originalUrl,
        shortCode: obj.shortCode,
        clickCount: obj.clickCount || 0,
        createdAt: obj.createdAt ? obj.createdAt.toISOString() : new Date().toISOString(),
        expiresAt: obj.expiresAt ? obj.expiresAt.toISOString() : null,
      };
    });
  } catch (error) {
    console.error('Failed to load dashboard URLs:', error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-grow w-full">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit">
          <BarChart3 size={24} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-50">
            Link Dashboard
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage your shortened links, monitor traffic overview, and analyze results.
          </p>
        </div>
      </div>

      <DashboardTable initialUrls={urls} />
    </div>
  );
}
