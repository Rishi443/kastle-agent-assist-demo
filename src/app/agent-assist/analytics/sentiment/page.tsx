"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import dayjs from "dayjs";

export default function SentimentAnalyticsPage() {
  const { calls } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="animate-pulse">Loading...</div>;
  }

  const sentimentCounts = {
    Positive: calls.filter(c => c.sentimentLabel === "Positive").length,
    Neutral: calls.filter(c => c.sentimentLabel === "Neutral").length,
    Negative: calls.filter(c => c.sentimentLabel === "Negative").length,
  };

  const recentSentimentTrend = calls
    .sort((a, b) => new Date(b.startedAtIso).getTime() - new Date(a.startedAtIso).getTime())
    .slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist/analytics" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Sentiment Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-green-800">Positive Sentiment</h3>
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-green-700 mb-2">{sentimentCounts.Positive}</div>
          <div className="text-sm text-green-600">
            {calls.length > 0 ? Math.round((sentimentCounts.Positive / calls.length) * 100) : 0}% of all calls
          </div>
          
          <div className="mt-6">
            <div className="text-sm font-medium text-green-800 mb-2">Key Indicators</div>
            <div className="space-y-2 text-xs text-green-700">
              <div>• Customer expressed satisfaction</div>
              <div>• Problem resolved quickly</div>
              <div>• Positive language used</div>
              <div>• Appreciation shown</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Neutral Sentiment</h3>
            <div className="p-2 bg-gray-100 rounded-lg">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-gray-700 mb-2">{sentimentCounts.Neutral}</div>
          <div className="text-sm text-gray-600">
            {calls.length > 0 ? Math.round((sentimentCounts.Neutral / calls.length) * 100) : 0}% of all calls
          </div>
          
          <div className="mt-6">
            <div className="text-sm font-medium text-gray-800 mb-2">Key Indicators</div>
            <div className="space-y-2 text-xs text-gray-700">
              <div>• Business-like interaction</div>
              <div>• Information exchange</div>
              <div>• Professional tone</div>
              <div>• Standard procedures followed</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl border border-red-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-red-800">Negative Sentiment</h3>
            <div className="p-2 bg-red-100 rounded-lg">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h.01m5.99 0H15m-3 6a9 9 0 110-18 9 9 0 010 18z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-red-700 mb-2">{sentimentCounts.Negative}</div>
          <div className="text-sm text-red-600">
            {calls.length > 0 ? Math.round((sentimentCounts.Negative / calls.length) * 100) : 0}% of all calls
          </div>
          
          <div className="mt-6">
            <div className="text-sm font-medium text-red-800 mb-2">Action Items</div>
            <div className="space-y-2 text-xs text-red-700">
              <div>• Follow up required</div>
              <div>• Escalation may be needed</div>
              <div>• Additional training opportunity</div>
              <div>• Process improvement needed</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Sentiment Trend</h3>
        <div className="space-y-3">
          {recentSentimentTrend.map((call, index) => (
            <div key={call.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="text-sm font-medium text-gray-500">#{recentSentimentTrend.length - index}</div>
                <div className={`w-3 h-3 rounded-full ${
                  call.sentimentLabel === "Positive" ? "bg-green-500" :
                  call.sentimentLabel === "Negative" ? "bg-red-500" :
                  "bg-gray-400"
                }`} />
                <div>
                  <div className="font-medium text-sm text-gray-900">
                    {dayjs(call.startedAtIso).format("MMM D, h:mm A")}
                  </div>
                  <div className="text-xs text-gray-500">
                    {call.durationSeconds ? `${Math.round(call.durationSeconds/60)}m` : "--"} duration
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  call.sentimentLabel === "Positive" ? "bg-green-100 text-green-700" :
                  call.sentimentLabel === "Negative" ? "bg-red-100 text-red-700" :
                  "bg-gray-100 text-gray-700"
                }`}>
                  {call.sentimentLabel || "Neutral"}
                </span>
                <div className="text-sm font-medium text-gray-600">
                  {call.complianceScore ?? "--"}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Sentiment Improvement Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-green-800">What&apos;s Working Well</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                <span>Quick problem resolution leads to positive sentiment</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                <span>Empathetic language improves customer experience</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 flex-shrink-0" />
                <span>Proactive communication prevents frustration</span>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-medium text-amber-800">Areas for Improvement</h4>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                <span>Reduce wait times to improve initial sentiment</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                <span>Follow up on negative interactions within 24 hours</span>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 flex-shrink-0" />
                <span>Provide additional training on de-escalation techniques</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
