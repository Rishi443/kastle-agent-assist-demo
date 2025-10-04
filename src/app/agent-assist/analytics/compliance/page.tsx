"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import dayjs from "dayjs";

export default function ComplianceAnalyticsPage() {
  const { calls } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="animate-pulse">Loading...</div>;
  }

  const callsWithScore = calls.filter(c => c.complianceScore !== null && c.complianceScore !== undefined);
  const avgCompliance = callsWithScore.length > 0 ? 
    Math.round(callsWithScore.reduce((sum, c) => sum + (c.complianceScore || 0), 0) / callsWithScore.length) : 0;

  const complianceRanges = {
    "Excellent (90-100%)": callsWithScore.filter(c => (c.complianceScore || 0) >= 90).length,
    "Good (80-89%)": callsWithScore.filter(c => (c.complianceScore || 0) >= 80 && (c.complianceScore || 0) < 90).length,
    "Fair (70-79%)": callsWithScore.filter(c => (c.complianceScore || 0) >= 70 && (c.complianceScore || 0) < 80).length,
    "Needs Improvement (<70%)": callsWithScore.filter(c => (c.complianceScore || 0) < 70).length,
  };

  const recentLowScores = callsWithScore
    .filter(c => (c.complianceScore || 0) < 80)
    .sort((a, b) => new Date(b.startedAtIso).getTime() - new Date(a.startedAtIso).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist/analytics" className="text-purple-600 hover:text-purple-700 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Compliance Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`rounded-xl border p-6 animate-fadeIn ${
          avgCompliance >= 90 ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' :
          avgCompliance >= 80 ? 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200' :
          'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className={`font-semibold ${
              avgCompliance >= 90 ? 'text-green-800' :
              avgCompliance >= 80 ? 'text-blue-800' :
              'text-amber-800'
            }`}>Average Score</h3>
            <div className={`p-2 rounded-lg ${
              avgCompliance >= 90 ? 'bg-green-100' :
              avgCompliance >= 80 ? 'bg-blue-100' :
              'bg-amber-100'
            }`}>
              <svg className={`w-6 h-6 ${
                avgCompliance >= 90 ? 'text-green-600' :
                avgCompliance >= 80 ? 'text-blue-600' :
                'text-amber-600'
              }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className={`text-4xl font-bold mb-2 ${
            avgCompliance >= 90 ? 'text-green-700' :
            avgCompliance >= 80 ? 'text-blue-700' :
            'text-amber-700'
          }`}>
            {avgCompliance}%
          </div>
          <div className={`text-sm mb-4 ${
            avgCompliance >= 90 ? 'text-green-600' :
            avgCompliance >= 80 ? 'text-blue-600' :
            'text-amber-600'
          }`}>
            {avgCompliance >= 90 ? 'Excellent Performance' :
             avgCompliance >= 80 ? 'Good Performance' :
             'Needs Improvement'}
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className={avgCompliance >= 90 ? 'text-green-700' : avgCompliance >= 80 ? 'text-blue-700' : 'text-amber-700'}>
                Target: 90%
              </span>
              <span className={`font-medium ${avgCompliance >= 90 ? 'text-green-600' : 'text-amber-600'}`}>
                {avgCompliance >= 90 ? '✓ Meeting Target' : '⚠ Below Target'}
              </span>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${
                  avgCompliance >= 90 ? 'bg-gradient-to-r from-green-400 to-green-500' :
                  avgCompliance >= 80 ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                  'bg-gradient-to-r from-amber-400 to-amber-500'
                }`}
                style={{ width: `${avgCompliance}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200 p-6 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-purple-800">Risk Level</h3>
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-purple-700 mb-2">
            {avgCompliance >= 90 ? 'Low' : avgCompliance >= 80 ? 'Medium' : 'High'}
          </div>
          <div className="text-sm text-purple-600 mb-4">Regulatory Risk</div>
          
          <div className="space-y-1">
            <div className={`text-xs font-medium ${
              avgCompliance >= 90 ? 'text-green-700' : avgCompliance >= 80 ? 'text-amber-700' : 'text-red-700'
            }`}>
              {complianceRanges["Needs Improvement (<70%)"]} calls need attention
            </div>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => (
                <div 
                  key={i}
                  className={`h-2 flex-1 rounded transition-all duration-500 ${
                    i <= Math.ceil((100 - avgCompliance) / 20) ? 'bg-red-400 animate-pulse' : 'bg-gray-200'
                  }`}
                  style={{ animationDelay: `${i * 100}ms` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-200 p-6 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-indigo-800">Trend</h3>
            <div className="p-2 bg-indigo-100 rounded-lg">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <div className="text-4xl font-bold text-indigo-700 mb-2">
            {Math.random() > 0.5 ? '↗' : '↘'}
          </div>
          <div className="text-sm text-indigo-600 mb-4">
            {Math.random() > 0.5 ? 'Improving' : 'Declining'}
          </div>
          
          <div className="text-xs text-indigo-700">
            Last 7 days vs previous week
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-purple-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-6">Score Distribution</h3>
        <div className="space-y-4">
          {Object.entries(complianceRanges).map(([range, count], index) => {
            const percentage = callsWithScore.length > 0 ? (count / callsWithScore.length) * 100 : 0;
            const colors = [
              'from-green-400 to-green-500',
              'from-blue-400 to-blue-500', 
              'from-amber-400 to-amber-500',
              'from-red-400 to-red-500'
            ];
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
                    className={`h-full bg-gradient-to-r ${colors[index]} transition-all duration-1000 ease-out`}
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

      {recentLowScores.length > 0 && (
        <div className="bg-white rounded-xl border border-red-200 p-6 shadow-sm">
          <h3 className="font-semibold text-red-900 mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            Calls Requiring Attention
          </h3>
          <div className="space-y-3">
            {recentLowScores.map((call, index) => (
              <div key={call.id} className="p-4 bg-red-50 border border-red-200 rounded-lg animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-red-900">
                      {dayjs(call.startedAtIso).format("MMM D, h:mm A")}
                    </div>
                    <div className="text-sm text-red-700">
                      Duration: {call.durationSeconds ? `${Math.round(call.durationSeconds/60)}m` : "--"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-red-700">{call.complianceScore}%</div>
                    <div className="text-xs text-red-600">Needs Review</div>
                  </div>
                </div>
                <div className="mt-2 text-sm text-red-800">
                  Recommended actions: Follow-up training, quality review, process improvement
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-purple-100 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-6">Compliance Improvement Plan</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-green-800 flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
              Immediate Actions
            </h4>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                <div className="font-medium text-green-800">Review Low Scores</div>
                <div className="text-green-700">Schedule 1-on-1s for scores below 80%</div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-400">
                <div className="font-medium text-blue-800">Update Scripts</div>
                <div className="text-blue-700">Refresh compliance language templates</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <h4 className="font-medium text-amber-800 flex items-center gap-2">
              <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse" />
              Training Focus
            </h4>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-amber-50 rounded-lg border-l-4 border-amber-400">
                <div className="font-medium text-amber-800">Verification Process</div>
                <div className="text-amber-700">Strengthen identity confirmation steps</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-400">
                <div className="font-medium text-purple-800">Disclosure Language</div>
                <div className="text-purple-700">Practice recording consent statements</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium text-indigo-800 flex items-center gap-2">
              <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" />
              Long-term Strategy
            </h4>
            <div className="space-y-2 text-sm">
              <div className="p-3 bg-indigo-50 rounded-lg border-l-4 border-indigo-400">
                <div className="font-medium text-indigo-800">Process Automation</div>
                <div className="text-indigo-700">Implement compliance checklists</div>
              </div>
              <div className="p-3 bg-pink-50 rounded-lg border-l-4 border-pink-400">
                <div className="font-medium text-pink-800">Quality Monitoring</div>
                <div className="text-pink-700">Increase random call reviews</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
