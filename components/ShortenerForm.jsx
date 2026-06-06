'use client';

import React, { useState } from 'react';
import { useToast } from './Toast';
import { Copy, Check, ArrowRight, Settings, Calendar, RefreshCw, BarChart2, Download, ExternalLink } from 'lucide-react';
import QRCode from 'qrcode';
import Link from 'next/link';

export default function ShortenerForm() {
  const { addToast } = useToast();
  const [originalUrl, setOriginalUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  
  // Results
  const [result, setResult] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!originalUrl) {
      addToast('Please enter a URL', 'error');
      return;
    }

    setLoading(true);

    try {
      // Validate schema format client-side briefly
      if (!originalUrl.startsWith('http://') && !originalUrl.startsWith('https://')) {
        throw new Error('Please include the protocol (http:// or https://) in the URL.');
      }

      // Format expiresAt if provided
      let expiryISO = null;
      if (expiresAt) {
        const expiryDate = new Date(expiresAt);
        if (expiryDate <= new Date()) {
          throw new Error('Expiration date must be in the future.');
        }
        expiryISO = expiryDate.toISOString();
      }

      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          originalUrl,
          customCode: customCode || null,
          expiresAt: expiryISO,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      const domain = window.location.origin;
      const fullShortUrl = `${domain}/${data.data.shortCode}`;
      
      setResult({
        ...data.data,
        fullShortUrl,
      });

      // Generate QR Code with emerald-500 color
      const qrDataUrl = await QRCode.toDataURL(fullShortUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#10b981', // emerald-555
          light: '#000000', // black background for QR code card in dark mode
        },
      });
      setQrCodeUrl(qrDataUrl);

      addToast('Link shortened successfully!', 'success');
      // Reset input form
      setOriginalUrl('');
      setCustomCode('');
      setExpiresAt('');
      setShowOptions(false);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.fullShortUrl);
      setCopied(true);
      addToast('Copied link to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      addToast('Failed to copy to clipboard', 'error');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Shortening Form Card */}
      <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* Glow Effects (Green) */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Paste your long link here... (e.g. https://example.com/very-long-path)"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                disabled={loading}
                className="w-full pl-4 pr-4 py-3.5 rounded-xl border border-zinc-800 bg-black/50 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-555 transition-all text-base disabled:opacity-70"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-semibold shadow-lg shadow-emerald-550/20 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-70 disabled:pointer-events-none cursor-pointer text-base"
            >
              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  Shortening...
                </>
              ) : (
                <>
                  Trim Link
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>

          {/* Advanced Settings Toggle */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setShowOptions(!showOptions)}
              className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-zinc-200 transition-colors duration-200 cursor-pointer"
            >
              <Settings size={16} className={`transition-transform duration-300 ${showOptions ? 'rotate-90' : ''}`} />
              Advanced Customization
            </button>
          </div>

          {/* Expandable Advanced Options */}
          {showOptions && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-800/60 animate-in fade-in slide-in-from-top-3 duration-300">
              
              {/* Custom Alias */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Custom Code (Alias)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-sm font-semibold text-zinc-650 select-none">
                    /
                  </span>
                  <input
                    type="text"
                    placeholder="my-custom-slug"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                    maxLength={12}
                    disabled={loading}
                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-zinc-800 bg-black/50 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-555 transition-all text-sm"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">
                  Optional. Alphanumeric, hyphens, and underscores only.
                </p>
              </div>

              {/* Expiration date */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Expiration Date (Optional)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-zinc-650">
                    <Calendar size={16} />
                  </span>
                  <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    disabled={loading}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-zinc-800 bg-black/50 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-555 transition-all text-sm [color-scheme:dark]"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">
                  Link will auto-expire and reject clicks after this timestamp.
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Result Card */}
      {result && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-teal-555/5 to-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 shadow-2xl relative overflow-hidden transition-all duration-300 animate-in zoom-in-95 duration-300">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            
            {/* Shortened Details */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-450 bg-emerald-500/10 px-2 py-1 rounded-md">
                  Short URL Created
                </span>
                <h3 className="text-xl font-bold mt-2 text-zinc-100 flex items-center gap-2 select-all break-all">
                  {result.fullShortUrl}
                </h3>
              </div>

              <div>
                <span className="text-xs text-zinc-500 block">Original URL</span>
                <p className="text-sm font-medium text-zinc-400 break-all line-clamp-2">
                  {result.originalUrl}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <a
                  href={result.fullShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-zinc-800"
                >
                  <ExternalLink size={16} />
                  Visit
                </a>
                <Link
                  href={`/analytics/${result.shortCode}`}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-900 text-zinc-300 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BarChart2 size={16} />
                  Analytics
                </Link>
              </div>
            </div>

            {/* QR Code Section */}
            {qrCodeUrl && (
              <div className="flex flex-col items-center justify-center bg-black p-4 rounded-xl border border-zinc-800 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCodeUrl}
                  alt="Short URL QR Code"
                  className="w-36 h-36 border border-zinc-900 rounded-lg bg-black"
                />
                <a
                  href={qrCodeUrl}
                  download={`qrcode-${result.shortCode}.png`}
                  className="mt-3 text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Download size={14} />
                  Download QR Code
                </a>
              </div>
            )}

          </div>

        </div>
      )}
    </div>
  );
}
