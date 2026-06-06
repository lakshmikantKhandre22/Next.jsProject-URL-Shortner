'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useToast } from './Toast';
import { Search, Trash2, BarChart2, Copy, Check, ExternalLink, Calendar, MousePointerClick, AlertTriangle } from 'lucide-react';

export default function DashboardTable({ initialUrls = [] }) {
  const { addToast } = useToast();
  const [urls, setUrls] = useState(initialUrls);
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const handleDelete = async (id, shortCode) => {
    if (!confirm(`Are you sure you want to delete /${shortCode}?`)) {
      return;
    }
    
    setDeletingId(id);
    try {
      const res = await fetch(`/api/url/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete URL');
      }

      setUrls((prev) => prev.filter((url) => url._id !== id));
      addToast('URL deleted successfully', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const copyToClipboard = async (shortCode) => {
    const domain = window.location.origin;
    const fullShortUrl = `${domain}/${shortCode}`;
    try {
      await navigator.clipboard.writeText(fullShortUrl);
      setCopiedCode(shortCode);
      addToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      addToast('Failed to copy', 'error');
    }
  };

  // Filter URLs based on search query
  const filteredUrls = urls.filter((url) => {
    const query = searchQuery.toLowerCase().trim();
    return (
      url.shortCode.toLowerCase().includes(query) ||
      url.originalUrl.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Search and Metadata Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative max-w-md w-full">
          <span className="absolute left-3.5 top-3 text-zinc-500">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Search URLs by custom slug or original link..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-950/50 text-zinc-100 placeholder-zinc-650 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all text-sm shadow-sm"
          />
        </div>
        
        <div className="text-sm text-zinc-400 font-medium">
          Showing <span className="text-emerald-400 font-bold">{filteredUrls.length}</span> of{' '}
          <span className="font-bold">{urls.length}</span> links
        </div>
      </div>

      {filteredUrls.length === 0 ? (
        /* Empty State */
        <div className="bg-zinc-900/50 border border-zinc-800/60 rounded-2xl p-12 text-center shadow-lg backdrop-blur-md">
          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search size={28} />
          </div>
          <h3 className="text-lg font-bold text-zinc-50">No Links Found</h3>
          <p className="text-zinc-400 text-sm mt-1 max-w-sm mx-auto">
            {searchQuery
              ? "We couldn't find any URLs matching your search query. Try typing something else!"
              : "You haven't shortened any links yet. Head back home and shorten your first link!"}
          </p>
          {!searchQuery && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 mt-6 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-sm transition-colors cursor-pointer"
            >
              Shorten a Link
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-hidden bg-zinc-900/60 border border-zinc-800/80 rounded-2xl shadow-xl backdrop-blur-md">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/60 bg-zinc-950/40 text-xs font-semibold uppercase tracking-wider text-zinc-550">
                  <th className="px-6 py-4">Short Link</th>
                  <th className="px-6 py-4">Original Link</th>
                  <th className="px-6 py-4">Clicks</th>
                  <th className="px-6 py-4">Created Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-sm text-zinc-350">
                {filteredUrls.map((url) => {
                  const isExpired = url.expiresAt && new Date(url.expiresAt) <= new Date();
                  
                  return (
                    <tr key={url._id} className="hover:bg-zinc-900/20 transition-colors">
                      {/* Short Link */}
                      <td className="px-6 py-4 font-semibold text-zinc-50">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyToClipboard(url.shortCode)}
                            className="hover:text-emerald-450 flex items-center gap-1.5 focus:outline-none transition-colors cursor-pointer text-left"
                            title="Copy Short Link"
                          >
                            <span>/{url.shortCode}</span>
                            {copiedCode === url.shortCode ? (
                              <Check size={14} className="text-emerald-450" />
                            ) : (
                              <Copy size={14} className="text-zinc-500 hover:text-zinc-300" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Original URL */}
                      <td className="px-6 py-4 max-w-[280px]">
                        <div className="truncate font-medium text-zinc-450" title={url.originalUrl}>
                          {url.originalUrl}
                        </div>
                      </td>

                      {/* Click Count */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 font-bold text-zinc-50">
                          <MousePointerClick size={15} className="text-emerald-400" />
                          {url.clickCount || 0}
                        </div>
                      </td>

                      {/* Created date */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-zinc-450">
                          <Calendar size={14} />
                          {new Date(url.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                      </td>

                      {/* Expiry / Status */}
                      <td className="px-6 py-4">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/10">
                            <AlertTriangle size={10} /> Expired
                          </span>
                        ) : url.expiresAt ? (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full"
                            title={`Expires on ${new Date(url.expiresAt).toLocaleString()}`}
                          >
                            <Calendar size={10} /> Temporary
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            Permanent
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <a
                            href={`${window.location.origin}/${url.shortCode}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-zinc-500 hover:text-zinc-200 transition-colors"
                            title="Visit URL"
                          >
                            <ExternalLink size={16} />
                          </a>
                          <Link
                            href={`/analytics/${url.shortCode}`}
                            className="p-1.5 text-emerald-400 hover:text-emerald-355 transition-colors"
                            title="View Detailed Analytics"
                          >
                            <BarChart2 size={16} />
                          </Link>
                          <button
                            onClick={() => handleDelete(url._id, url.shortCode)}
                            disabled={deletingId === url._id}
                            className="p-1.5 text-rose-500 hover:text-rose-400 disabled:opacity-50 transition-colors cursor-pointer"
                            title="Delete Short Link"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="lg:hidden grid grid-cols-1 gap-4">
            {filteredUrls.map((url) => {
              const isExpired = url.expiresAt && new Date(url.expiresAt) <= new Date();
              
              return (
                <div
                  key={url._id}
                  className="bg-zinc-900/60 border border-zinc-800/60 rounded-2xl p-5 shadow-lg space-y-4 backdrop-blur-md"
                >
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => copyToClipboard(url.shortCode)}
                      className="text-base font-bold text-zinc-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>/{url.shortCode}</span>
                      {copiedCode === url.shortCode ? (
                        <Check size={14} className="text-emerald-450" />
                      ) : (
                        <Copy size={14} className="text-zinc-500" />
                      )}
                    </button>
                    
                    <div>
                      {isExpired ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/10">
                          Expired
                        </span>
                      ) : url.expiresAt ? (
                        <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                          Temporary
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          Permanent
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-zinc-550 uppercase tracking-wider block font-bold">
                      Original URL
                    </span>
                    <p className="text-sm text-zinc-400 break-all line-clamp-2">
                      {url.originalUrl}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-zinc-800/60 py-3 text-xs">
                    <div>
                      <span className="text-zinc-500 block mb-0.5">Clicks</span>
                      <div className="flex items-center gap-1 font-bold text-zinc-55">
                        <MousePointerClick size={14} className="text-emerald-400" />
                        {url.clickCount || 0}
                      </div>
                    </div>
                    
                    <div>
                      <span className="text-zinc-500 block mb-0.5">Created</span>
                      <div className="flex items-center gap-1 text-zinc-400 font-medium">
                        <Calendar size={13} />
                        {new Date(url.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-zinc-500">
                      {url.expiresAt && `Expires: ${new Date(url.expiresAt).toLocaleDateString()}`}
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={`${window.location.origin}/${url.shortCode}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <ExternalLink size={12} />
                        Visit
                      </a>
                      <Link
                        href={`/analytics/${url.shortCode}`}
                        className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors"
                      >
                        <BarChart2 size={12} />
                        Analytics
                      </Link>
                      <button
                        onClick={() => handleDelete(url._id, url.shortCode)}
                        disabled={deletingId === url._id}
                        className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 disabled:opacity-50 transition-colors cursor-pointer rounded-lg"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
