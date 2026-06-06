'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { useTheme } from './ThemeProvider';
import { MousePointerClick, Globe, Laptop, HardDrive, Share2 } from 'lucide-react';

const CHART_COLORS = ['#10b981', '#059669', '#34d399', '#047857', '#6ee7b7', '#065f46'];

export default function AnalyticsCharts({ summary = {}, clickCount = 0 }) {
  const { theme } = useTheme();
  
  const timelineData = summary.timeline || [];
  const browserData = summary.browsers || [];
  const osData = summary.os || [];
  const deviceData = summary.devices || [];
  const referrerData = summary.referrers || [];

  const textColor = '#a1a1aa';
  const gridColor = 'rgba(39, 39, 42, 0.4)';
  const tooltipBg = '#0a0a0a';
  const tooltipBorder = '#27272a';

  if (clickCount === 0) {
    return (
      <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-12 text-center backdrop-blur-md shadow-xl">
        <div className="w-16 h-16 bg-zinc-800 text-zinc-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <MousePointerClick size={28} />
        </div>
        <h3 className="text-lg font-bold text-zinc-50">No Data Available Yet</h3>
        <p className="text-zinc-400 text-sm mt-1 max-w-sm mx-auto">
          Share this link with others! Once people start clicking on your short URL, detailed analytics charts will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Timeline Chart (Area) */}
      <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-450 mb-4 flex items-center gap-2">
          <MousePointerClick size={16} className="text-emerald-400" />
          Click Activity Over Time
        </h3>
        <div className="h-72 w-full">
          {timelineData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-zinc-500">No date-wise click logs.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke={textColor}
                  fontSize={11}
                  tickLine={false}
                  dy={10}
                  tickFormatter={(tick) => {
                    const date = new Date(tick);
                    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                  }}
                />
                <YAxis stroke={textColor} fontSize={11} tickLine={false} allowDecimals={false} dx={-5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '12px',
                    color: '#f4f4f5',
                    fontSize: '13px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)'
                  }}
                  labelFormatter={(label) => new Date(label).toLocaleDateString(undefined, { dateStyle: 'long' })}
                />
                <Area type="monotone" dataKey="clicks" name="Clicks" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorClicks)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. Grid for Browser, OS, Devices, Referrers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Browser Stats */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-450 mb-4 flex items-center gap-2">
              <Globe size={16} className="text-emerald-400" />
              Top Browsers
            </h3>
            <div className="h-64 w-full">
              {browserData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-zinc-500">No browser data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={browserData} layout="vertical" margin={{ left: -10, right: 10, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} vertical={true} />
                    <XAxis type="number" stroke={textColor} fontSize={11} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" stroke={textColor} fontSize={11} tickLine={false} width={80} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '10px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="value" name="Clicks" radius={[0, 6, 6, 0]}>
                      {browserData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* OS Stats */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-450 mb-4 flex items-center gap-2">
              <HardDrive size={16} className="text-emerald-400" />
              Operating Systems
            </h3>
            <div className="h-64 w-full">
              {osData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-zinc-500">No OS data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={osData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={true} vertical={false} />
                    <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} />
                    <YAxis stroke={textColor} fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '10px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="value" name="Clicks" radius={[6, 6, 0, 0]}>
                      {osData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 2) % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Device Stats */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-455 mb-4 flex items-center gap-2">
              <Laptop size={16} className="text-emerald-400" />
              Device Distribution
            </h3>
            <div className="h-64 w-full">
              {deviceData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-zinc-500">No device data.</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deviceData} layout="vertical" margin={{ left: -10, right: 10, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} vertical={true} />
                    <XAxis type="number" stroke={textColor} fontSize={11} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" stroke={textColor} fontSize={11} tickLine={false} width={80} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        borderColor: tooltipBorder,
                        borderRadius: '10px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="value" name="Clicks" radius={[0, 6, 6, 0]}>
                      {deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 4) % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Referrer Traffic List */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-455 mb-4 flex items-center gap-2">
              <Share2 size={16} className="text-emerald-400" />
              Traffic Referrers
            </h3>
            <div className="h-64 overflow-y-auto pr-1">
              {referrerData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-zinc-500">No referrer data.</div>
              ) : (
                <div className="space-y-3.5 pt-1">
                  {referrerData
                    .sort((a, b) => b.value - a.value)
                    .map((item) => {
                      const percentage = Math.round((item.value / clickCount) * 100);
                      return (
                        <div key={item.name} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm font-semibold">
                            <span className="text-zinc-200 truncate pr-4">{item.name}</span>
                            <span className="text-zinc-400 flex-shrink-0">
                              {item.value} click{item.value !== 1 ? 's' : ''} ({percentage}%)
                            </span>
                          </div>
                          {/* Progress bar */}
                          <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
