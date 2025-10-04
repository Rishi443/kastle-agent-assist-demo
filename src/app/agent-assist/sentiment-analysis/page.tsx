"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import dayjs from "dayjs";

export default function SentimentAnalysisPage() {
  const { calls } = useAppStore();

  // Always get the most recent call with actual data
  const currentCall = calls.find(call => call.sentimentScore !== undefined && call.summary) || calls[0] || null;
  const callDurationMins = currentCall ? Math.floor((currentCall.durationSeconds || 240) / 60) : 4;
  
  const sentimentTimeline = currentCall ? (() => {
    const points = [];
    const totalDuration = callDurationMins;
    const sentiment = currentCall.sentimentLabel;
    const sentimentScore = currentCall.sentimentScore || 0;
    
    // Create realistic sentiment progression
    const intervals = Math.max(4, Math.min(8, totalDuration));
    for (let i = 0; i <= intervals; i++) {
      const progress = i / intervals;
      const timeInMins = Math.floor(progress * totalDuration);
      const timeInSecs = Math.floor((progress * totalDuration - timeInMins) * 60);
      
      let score = 0;
      let event = "Call in progress";
      
      if (sentiment === 'Positive') {
        score = Math.min(0.9, 0.1 + progress * 0.8);
        event = i === 0 ? "Call started" : i === intervals ? "Customer satisfied" : "Positive interaction";
      } else if (sentiment === 'Negative') {
        if (progress < 0.3) { score = -0.6; event = "Customer frustrated"; }
        else if (progress < 0.7) { score = -0.2 + (progress - 0.3) * 1.5; event = "Issue being resolved"; }
        else { score = Math.min(0.4, sentimentScore); event = "Resolution achieved"; }
      } else {
        score = 0.1 + Math.sin(progress * Math.PI) * 0.2;
        event = i === 0 ? "Call started" : i === intervals ? "Information provided" : "Professional exchange";
      }
      
      points.push({
        time: `${timeInMins.toString().padStart(2, '0')}:${timeInSecs.toString().padStart(2, '0')}`,
        sentiment: score > 0.4 ? "Positive" : score < -0.2 ? "Negative" : "Neutral",
        score: Math.round(score * 10) / 10,
        event
      });
    }
    return points;
  })() : [
    { time: "00:00", sentiment: "Neutral", score: 0.0, event: "Call started" },
    { time: "00:30", sentiment: "Positive", score: 0.3, event: "Greeting exchange" },
    { time: "01:15", sentiment: "Neutral", score: 0.1, event: "Identity verification" },
    { time: "02:00", sentiment: "Positive", score: 0.6, event: "Issue understood" },
    { time: "03:30", sentiment: "Positive", score: 0.8, event: "Solution provided" },
    { time: "04:45", sentiment: "Positive", score: 0.9, event: "Customer satisfied" },
  ];

  return (
    <div className="space-y-6" key={currentCall?.id || 'no-call'}>
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-bold text-purple-700">Live Sentiment Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-purple-800 mb-4">Sentiment Timeline</h2>
          <div className="space-y-3">
            {sentimentTimeline.map((point, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="font-mono font-bold text-sm text-gray-600">{point.time}</div>
                  <div className={`w-3 h-3 rounded-full ${
                    point.sentiment === 'Positive' ? 'bg-green-500' :
                    point.sentiment === 'Negative' ? 'bg-red-500' : 'bg-gray-400'
                  }`}></div>
                  <div className="text-sm font-medium text-gray-700">{point.event}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    point.sentiment === 'Positive' ? 'bg-green-100 text-green-700' :
                    point.sentiment === 'Negative' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {point.sentiment}
                  </span>
                  <span className="text-sm font-bold text-gray-600">{point.score.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-green-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-green-800 mb-4">Sentiment Insights</h2>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 rounded-xl">
              <div className="text-sm font-bold text-green-700 mb-2">Peak Positive Moment</div>
              <div className="text-lg font-black text-green-800">04:45 - Customer Satisfaction</div>
              <div className="text-sm text-green-600">Score: 0.9/1.0</div>
            </div>
            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="text-sm font-bold text-blue-700 mb-2">Sentiment Trend</div>
              <div className="text-lg font-black text-blue-800">Improving Throughout Call</div>
              <div className="text-sm text-blue-600">+0.9 net improvement</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-xl">
              <div className="text-sm font-bold text-purple-700 mb-2">Key Success Factor</div>
              <div className="text-lg font-black text-purple-800">Quick Problem Resolution</div>
              <div className="text-sm text-purple-600">Resolved in under 5 minutes</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
        <h2 className="text-xl font-black text-purple-800 mb-4">Sentiment Graph</h2>
        <div className="relative h-64 bg-gray-50 rounded-lg p-4">
          <svg className="w-full h-full" viewBox="0 0 400 200">
            <defs>
              <linearGradient id="sentimentGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#6b7280" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            
            {/* Grid lines */}
            {[0, 50, 100, 150, 200].map(y => (
              <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#e5e7eb" strokeWidth="1" />
            ))}
            
            {/* Sentiment line */}
            <polyline
              fill="none"
              stroke="url(#sentimentGradient)"
              strokeWidth="3"
              points={sentimentTimeline.map((point, i) => 
                `${(i / (sentimentTimeline.length - 1)) * 380 + 10},${200 - ((point.score + 1) / 2) * 180 - 10}`
              ).join(' ')}
            />
            
            {/* Data points */}
            {sentimentTimeline.map((point, i) => (
              <circle
                key={i}
                cx={(i / (sentimentTimeline.length - 1)) * 380 + 10}
                cy={200 - ((point.score + 1) / 2) * 180 - 10}
                r="4"
                fill={point.sentiment === 'Positive' ? '#10b981' : point.sentiment === 'Negative' ? '#ef4444' : '#6b7280'}
                className="animate-pulse"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
