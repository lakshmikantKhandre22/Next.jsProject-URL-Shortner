import React from 'react';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import Url from '@/models/Url';
import AnalyticsCharts from '@/components/AnalyticsCharts';
import { ArrowLeft, BarChart2, Calendar, Link2, MousePointerClick, Clock, ExternalLink } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { shortCode } = await params;
  return {
    title: `Analytics for /${shortCode} | SnipURL`,
    description: `Track link clicks, user agents, operating systems, and referral traffic for short URL /${shortCode}.`,
  };
}

export default async function AnalyticsPage({ params }) {
  const { shortCode } = await params;

  // Check user session
  const session = await getServerSession(authOptions);

  let urlMapping;
  try {
    await dbConnect();
    urlMapping = await Url.findOne({ shortCode });
  } catch (error) {
    console.error('Database query error in analytics:', error);
  }

  if (!urlMapping) {
    notFound();
  }

  // Authorization check: If link is owned, restrict to link owner
  if (urlMapping.userId) {
    if (!session || !session.user || urlMapping.userId.toString() !== session.user.id) {
      redirect(`/login?callbackUrl=/analytics/${shortCode}`);
    }
  }

  const analytics = urlMapping.analytics || [];
  
  // Aggregate data on the server
  const browsers = {};
  const os = {};
  const devices = {};
  const referrers = {};
  const timeline = {};

  analytics.forEach((item) => {
    const browserName = item.browser || 'Unknown';
    browsers[browserName] = (browsers[browserName] || 0) + 1;
    
    const osName = item.os || 'Unknown';
    os[osName] = (os[osName] || 0) + 1;
    
    const deviceName = item.device || 'Desktop';
    devices[deviceName] = (devices[deviceName] || 0) + 1;
    
    const refName = item.referrer || 'Direct';
    referrers[refName] = (referrers[refName] || 0) + 1;
    
    if (item.timestamp) {
      const dateStr = new Date(item.timestamp).toISOString().split('T')[0];
      timeline[dateStr] = (timeline[dateStr] || 0) + 1;
    }
  });

  const formatData = (obj) => Object.entries(obj).map(([name, value]) => ({ name, value }));

  const summary = {
    browsers: formatData(browsers),
    os: formatData(os),
    devices: formatData(devices),
    referrers: formatData(referrers),
    timeline: Object.entries(timeline)
      .map(([date, clicks]) => ({ date, clicks }))
      .sort((a, b) => a.date.localeCompare(b.date))
  };

  // Convert raw logs to client-compliant plain objects (latest 20 logs)
  const rawLogs = analytics.slice(-20).map((log) => ({
    id: log._id.toString(),
    timestamp: log.timestamp.toISOString(),
    ip: log.ip || 'Anonymous',
    referrer: log.referrer || 'Direct',
    browser: log.browser || 'Unknown',
    os: log.os || 'Unknown',
    device: log.device || 'Desktop',
  })).reverse();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-grow w-full">
      {/* Navigation and Title Header */}
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-400 hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 text-emerald-450 rounded-2xl w-fit">
              <BarChart2 size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-50">
                Link Analytics
              </h1>
              <p className="text-sm text-zinc-400 mt-1 select-all break-all">
                Tracking detailed visitor reports for <span className="font-semibold text-emerald-400">/{shortCode}</span>
              </p>
            </div>
          </div>
          <a
            href={urlMapping.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-205 rounded-lg text-sm font-semibold transition-colors w-fit"
          >
            Visit Target Link
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Grid summarizing core metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Clicks */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-md backdrop-blur-md flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <MousePointerClick size={22} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Total Clicks</span>
            <p className="text-2xl font-black text-zinc-50 mt-0.5">{urlMapping.clickCount || 0}</p>
          </div>
        </div>

        {/* Created date */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-md backdrop-blur-md flex items-center gap-4">
          <div className="p-3 bg-teal-500/10 text-teal-400 rounded-xl">
            <Calendar size={22} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Created On</span>
            <p className="text-base font-bold text-zinc-200 mt-1">
              {new Date(urlMapping.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Target URL Info */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-md backdrop-blur-md flex items-center gap-4 sm:col-span-2">
          <div className="p-3 bg-emerald-500/10 text-emerald-450 rounded-xl">
            <Link2 size={22} />
          </div>
          <div className="min-w-0 flex-grow">
            <span className="text-[10px] uppercase font-bold text-zinc-550 tracking-wider block">Target URL</span>
            <p className="text-sm font-semibold text-zinc-200 truncate mt-1" title={urlMapping.originalUrl}>
              {urlMapping.originalUrl}
            </p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <AnalyticsCharts summary={summary} clickCount={urlMapping.clickCount || 0} />

      {/* Recent Clicks log (last 20) */}
      {urlMapping.clickCount > 0 && (
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-4 flex items-center gap-2">
            <Clock size={16} className="text-emerald-400" />
            Recent Access Logs
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 font-semibold uppercase tracking-wider">
                  <th className="py-2.5">Time</th>
                  <th className="py-2.5">IP (Masked)</th>
                  <th className="py-2.5">Referrer</th>
                  <th className="py-2.5">Browser</th>
                  <th className="py-2.5">OS</th>
                  <th className="py-2.5">Device</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50 text-zinc-400">
                {rawLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 font-medium text-zinc-300">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 select-all">{log.ip}</td>
                    <td className="py-3 font-semibold text-zinc-400">{log.referrer}</td>
                    <td className="py-3">{log.browser}</td>
                    <td className="py-3">{log.os}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 bg-zinc-950 rounded font-medium text-[10px]">
                        {log.device}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
