import ShortenerForm from '@/components/ShortenerForm';
import { Link2, Shield, BarChart3, QrCode } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex-grow flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative gradient blur in background (emerald/teal) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-500/10 to-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-4xl space-y-12 text-center z-10">
        
        {/* Hero Header */}
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
            Shorten. Share.{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-400 bg-clip-text text-transparent">
              Analyze.
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-zinc-400 font-medium">
            SnipURL is a premium URL shortener that gives you total control over your links. 
            Customize slugs, set expiration dates, download dynamic QR codes, and monitor detailed click analytics instantly.
          </p>
        </div>

        {/* Shortener Form */}
        <div className="animate-in fade-in slide-in-from-bottom-5 duration-500 delay-150">
          <ShortenerForm />
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-12 animate-in fade-in slide-in-from-bottom-6 duration-500 delay-300">
          
          {/* Feature 1 */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 text-left shadow-md backdrop-blur-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit mb-3.5">
              <Link2 size={20} />
            </div>
            <h3 className="text-base font-bold text-zinc-100">Custom Aliases</h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              Create memorable brand links by picking your own custom back half slugs instead of random strings.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 text-left shadow-md backdrop-blur-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 w-fit mb-3.5">
              <BarChart3 size={20} />
            </div>
            <h3 className="text-base font-bold text-zinc-100">Detailed Analytics</h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              Track click volume, identify top referrers, and break down visitor browsers, devices, and operating systems.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 text-left shadow-md backdrop-blur-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit mb-3.5">
              <QrCode size={20} />
            </div>
            <h3 className="text-base font-bold text-zinc-100">Dynamic QR Codes</h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              Instantly generate high-quality QR codes for every shortened URL to bridge the gap between offline and online.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 text-left shadow-md backdrop-blur-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 w-fit mb-3.5">
              <Shield size={20} />
            </div>
            <h3 className="text-base font-bold text-zinc-100">Auto Expiry & Security</h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              Limit access by setting auto-expiration timestamps, and protect resources via rate limiting.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
