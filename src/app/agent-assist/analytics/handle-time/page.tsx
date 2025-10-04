"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import dayjs from "dayjs";

export default function HandleTimeAnalyticsPage() {
  const { calls } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="animate-pulse">Loading...</div>;
  }

  const callsWithDuration = calls.filter(c => c.durationSeconds && c.durationSeconds > 0);
  const avgDuration = callsWithDuration.length > 0 ? 
    callsWithDuration.reduce((sum, c) => sum + (c.durationSeconds || 0), 0) / callsWithDuration.length : 0;

  const durationRanges = {
    "0-2 min": callsWithDuration.filter(c => (c.durationSeconds || 0) <= 120).length,
    "2-5 min": callsWithDuration.filter(c => (c.durationSeconds || 0) > 120 && (c.durationSeconds || 0) <= 300).length,
    "5-10 min": callsWithDuration.filter(c => (c.durationSeconds || 0) > 300 && (c.durationSeconds || 0) <= 600).length,
    "10+ min": callsWithDuration.filter(c => (c.durationSeconds || 0) > 600).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist/analytics" className="text-purple-600 hover:text-purple-700 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Handle Time Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200 p-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-green-800">Average Handle Time</h3>
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-green-700 mb-2">
            {Math.floor(avgDuration/60)}:{String(Math.floor(avgDuration%60)).padStart(2, '0')}
          </div>
          <div className="text-sm text-green-600 mb-4">Minutes:Seconds</div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-green-700">Target: 10:00</span>
              <span className={`font-medium ${avgDuration <= 600 ? 'text-green-600' : 'text-amber-600'}`}>
                {avgDuration <= 600 ? '✓ On Target' : '⚠ Above Target'}
              </span>
            </div>
            <div className="h-2 bg-green-100 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${
                  avgDuration <= 600 ? 'bg-green-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(100, (avgDuration / 600) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200 p-6 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-blue-800">Efficiency Score</h3>
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-blue-700 mb-2">
            {avgDuration > 0 ? Math.round(Math.max(0, 100 - ((avgDuration - 300) / 300) * 50)) : 0}%
          </div>
          <div className="text-sm text-blue-600 mb-4">Based on 5min optimal</div>
          
          <div className="grid grid-cols-5 gap-1">
            {[1,2,3,4,5].map(i => (
              <div 
                key={i}
                className={`h-6 rounded transition-all duration-500 ${
                  i <= Math.ceil((avgDuration > 0 ? Math.round(Math.max(0, 100 - ((avgDuration - 300) / 300) * 50)) : 0) / 20)
                    ? 'bg-blue-500 animate-pulse' : 'bg-blue-100'
                }`}
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200 p-6 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-purple-800">Total Talk Time</h3>
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-purple-700 mb-2">
            {Math.floor(callsWithDuration.reduce((sum, c) => sum + (c.durationSeconds || 0), 0) / 60)}m
          </div>
          <div className="text-sm text-purple-600 mb-4">Across {callsWithDuration.length} calls</div>
          
          <div className="text-xs text-purple-700">
            Avg per day: {Math.round(callsWithDuration.reduce((sum, c) => sum + (c.durationSeconds || 0), 0) / 60 / 7)}m
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-6">Duration Distribution</h3>
        <div className="space-y-4">
          {Object.entries(durationRanges).map(([range, count], index) => {
            const percentage = callsWithDuration.length > 0 ? (count / callsWithDuration.length) * 100 : 0;
            return (
              <div key={range} className="animate-slideIn" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">{range}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{count} calls</span>
                    <span className="font-bold text-purple-600">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-8 bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-400 to-purple-500 transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${percentage}%`,
                      animationDelay: `${index * 0.2}s`
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-6">Performance Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-green-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              Efficiency Drivers
            </h4>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                <div className="font-medium text-green-800">Quick Issue Resolution</div>
                <div className="text-green-700">Calls under 5 minutes show higher satisfaction</div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                <div className="font-medium text-blue-800">Prepared Agents</div>
                <div className="text-blue-700">Having customer info ready reduces handle time by 30%</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-medium text-amber-800 flex items-center gap-2">
              <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              Optimization Opportunities
            </h4>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="p-3 bg-amber-50 rounded-lg border-l-4 border-amber-400">
                <div className="font-medium text-amber-800">Knowledge Base Updates</div>
                <div className="text-amber-700">Common questions taking longer than expected</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-400">
                <div className="font-medium text-purple-800">Training Focus</div>
                <div className="text-purple-700">Technical issues averaging 12+ minutes</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
