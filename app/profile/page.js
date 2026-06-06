import React from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Url from '@/models/Url';
import { User as UserIcon, Mail, Calendar, Link2, MousePointerClick, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'My Profile | SnipURL',
  description: 'View your account details and link metrics overview.',
};

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    redirect('/login?callbackUrl=/profile');
  }

  let userDetails = null;
  let urlStats = {
    totalCount: 0,
    totalClicks: 0
  };

  try {
    await dbConnect();
    
    // Fetch user details
    const user = await User.findById(session.user.id);
    if (!user) {
      redirect('/login');
    }

    userDetails = {
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString()
    };

    // Calculate Url stats
    const totalUrlsCount = await Url.countDocuments({ userId: user._id });
    const userUrls = await Url.find({ userId: user._id }, { clickCount: 1 });
    const totalClicks = userUrls.reduce((sum, item) => sum + (item.clickCount || 0), 0);

    urlStats = {
      totalCount: totalUrlsCount,
      totalClicks
    };
  } catch (error) {
    console.error('Failed to load profile data:', error);
    redirect('/error?type=servererror');
  }

  const initialLetter = userDetails.name.charAt(0).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-grow w-full">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit">
          <UserIcon size={24} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-50">
            Account Profile
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            View your account information and total link metrics.
          </p>
        </div>
      </div>

      <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        {/* Colorful Glow backing (Green/Teal) */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start z-10 relative">
          
          {/* Avatar box */}
          <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white text-4xl font-black shadow-lg shadow-emerald-500/20 select-none">
            {initialLetter}
          </div>

          <div className="flex-grow space-y-6 text-center md:text-left w-full">
            <div>
              <h2 className="text-xl font-bold text-zinc-100 flex items-center justify-center md:justify-start gap-1.5">
                {userDetails.name}
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/10">
                  <ShieldCheck size={10} /> Verified
                </span>
              </h2>
              <p className="text-sm text-zinc-500 mt-0.5">Account ID: {session.user.id}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-medium">
              <div className="flex items-center justify-center md:justify-start gap-2.5 p-3 rounded-xl border border-zinc-800 bg-zinc-950/20">
                <span className="text-zinc-500">
                  <Mail size={16} />
                </span>
                <span className="text-zinc-300">{userDetails.email}</span>
              </div>

              <div className="flex items-center justify-center md:justify-start gap-2.5 p-3 rounded-xl border border-zinc-800 bg-zinc-950/20">
                <span className="text-zinc-500">
                  <Calendar size={16} />
                </span>
                <span className="text-zinc-300">
                  Member since:{' '}
                  {new Date(userDetails.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    year: 'numeric'
                  })}
                </span>
              </div>
            </div>

            {/* Metrics cards grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-6">
              
              {/* Shortened URL count */}
              <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-805">
                <div className="flex items-center gap-2 text-emerald-400 mb-1 justify-center md:justify-start">
                  <Link2 size={16} />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Shortened Links</span>
                </div>
                <p className="text-2xl font-black text-zinc-100">{urlStats.totalCount}</p>
              </div>

              {/* Total Click count */}
              <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-805">
                <div className="flex items-center gap-2 text-teal-400 mb-1 justify-center md:justify-start">
                  <MousePointerClick size={16} />
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Cumulative Clicks</span>
                </div>
                <p className="text-2xl font-black text-zinc-100">{urlStats.totalClicks}</p>
              </div>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
