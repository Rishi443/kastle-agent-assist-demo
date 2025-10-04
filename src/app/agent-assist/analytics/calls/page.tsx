"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import dayjs from "dayjs";

// Use dayjs methods without plugins to avoid import issues
const isToday = (date: string) => dayjs(date).format('YYYY-MM-DD') === dayjs().format('YYYY-MM-DD');
const isAfter = (date: string, compareDate: dayjs.Dayjs) => dayjs(date).isAfter(compareDate);

export default function CallsAnalyticsPage() {
  const { calls } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="animate-pulse">Loading...</div>;
  }

  const callsByDay = calls.reduce((acc, call) => {
    const day = dayjs(call.startedAtIso).format('YYYY-MM-DD');
    if (!acc[day]) acc[day] = [];
    acc[day].push(call);
    return acc;
  }, {} as Record<string, typeof calls>);

  const avgDurationByDay = Object.entries(callsByDay).map(([day, dayCalls]) => ({
    day,
    count: dayCalls.length,
    avgDuration: dayCalls.reduce((sum, c) => sum + (c.durationSeconds || 0), 0) / dayCalls.length,
    totalDuration: dayCalls.reduce((sum, c) => sum + (c.durationSeconds || 0), 0)
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist/analytics" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Call Volume Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-purple-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Total Call Volume</h3>
          <div className="text-4xl font-bold text-purple-600 mb-2">{calls.length}</div>
          <div className="text-sm text-gray-500">All time calls</div>
          
          <div className="mt-6 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Today</span>
              <span className="font-medium">{calls.filter(c => isToday(c.startedAtIso)).length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">This Week</span>
              <span className="font-medium">{calls.filter(c => isAfter(c.startedAtIso, dayjs().subtract(7, 'day'))).length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">This Month</span>
              <span className="font-medium">{calls.filter(c => isAfter(c.startedAtIso, dayjs().subtract(30, 'day'))).length}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-purple-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Peak Hours</h3>
          <div className="space-y-3">
            {[9, 10, 11, 14, 15, 16].map(hour => {
              const hourCalls = calls.filter(c => dayjs(c.startedAtIso).hour() === hour);
              const percentage = calls.length > 0 ? (hourCalls.length / calls.length) * 100 : 0;
              return (
                <div key={hour} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>{hour}:00 - {hour + 1}:00</span>
                    <span className="font-medium">{hourCalls.length} calls</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-purple-400 to-purple-500 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-purple-100 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Call Distribution</h3>
          <div className="space-y-4">
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#f3f4f6"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="3"
                    strokeDasharray={`${(calls.length / 10) * 100}, 100`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">{calls.length}</div>
                    <div className="text-xs text-gray-500">calls</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Daily Call Breakdown</h3>
        <div className="space-y-4">
          {avgDurationByDay.map(({ day, count, avgDuration, totalDuration }) => (
            <div key={day} className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <div className="font-medium text-gray-900">
                  {dayjs(day).format('MMMM D, YYYY')}
                </div>
                <div className="text-sm text-gray-500">
                  {count} call{count !== 1 ? 's' : ''}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Avg Duration:</span>
                  <span className="ml-2 font-medium">{Math.floor(avgDuration/60)}:{String(Math.floor(avgDuration%60)).padStart(2, '0')}</span>
                </div>
                <div>
                  <span className="text-gray-600">Total Time:</span>
                  <span className="ml-2 font-medium">{Math.floor(totalDuration/60)} minutes</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
