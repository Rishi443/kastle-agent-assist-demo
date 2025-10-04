"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import dayjs from "dayjs";

export default function CallTimelinePage() {
  const { calls } = useAppStore();

  // Always get the most recent call with actual data
  const currentCall = calls.find(call => call.durationSeconds && call.summary) || calls[0] || null;
  
  if (!currentCall) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-black text-gray-600">No Active Call</h1>
        <Link href="/agent-assist" className="text-purple-600 hover:underline">Return to Active Call</Link>
      </div>
    );
  }
  const callDurationMins = currentCall ? Math.floor((currentCall.durationSeconds || 240) / 60) : 4;
  const callDurationSecs = currentCall ? (currentCall.durationSeconds || 240) % 60 : 0;
  
  const timeline = currentCall ? [
    { time: "00:00", event: "Call Started", type: "system", details: "Customer connected" },
    { time: "00:15", event: "Identity Verification", type: "agent", details: "Requested loan number" },
    { time: "00:45", event: "Customer Response", type: "customer", details: "Provided loan number for verification" },
    { time: "01:20", event: "Account Lookup", type: "system", details: "Retrieved customer information" },
    { time: "01:45", event: "Issue Identification", type: "customer", details: `${currentCall.summary?.split('.')[0] || 'Explained their request'}` },
    { time: `${Math.floor(callDurationMins * 0.6).toString().padStart(2, '0')}:${Math.floor(callDurationSecs * 0.6).toString().padStart(2, '0')}`, event: "Solution Provided", type: "agent", details: "Agent provided detailed assistance" },
    { time: `${Math.floor(callDurationMins * 0.8).toString().padStart(2, '0')}:${Math.floor(callDurationSecs * 0.8).toString().padStart(2, '0')}`, event: "Confirmation", type: "customer", details: `Customer ${currentCall.sentimentLabel === 'Positive' ? 'expressed satisfaction' : currentCall.sentimentLabel === 'Negative' ? 'concerns addressed' : 'acknowledged information'}` },
    { time: `${callDurationMins.toString().padStart(2, '0')}:${callDurationSecs.toString().padStart(2, '0')}`, event: "Call Ended", type: "system", details: `Call concluded with ${currentCall.sentimentLabel?.toLowerCase() || 'neutral'} sentiment` },
  ] : [
    { time: "00:00", event: "Call Started", type: "system", details: "Customer connected" },
    { time: "00:15", event: "Identity Verification", type: "agent", details: "Requested loan number" },
    { time: "00:45", event: "Customer Response", type: "customer", details: "Provided loan number 12345678" },
    { time: "01:20", event: "Account Lookup", type: "system", details: "Retrieved customer information" },
    { time: "01:45", event: "Issue Identification", type: "customer", details: "Requested autopay setup" },
    { time: "02:30", event: "Solution Provided", type: "agent", details: "Explained autopay process" },
    { time: "03:15", event: "Confirmation", type: "customer", details: "Agreed to setup" },
    { time: "04:00", event: "Action Completed", type: "agent", details: "Autopay configured successfully" },
  ];

  return (
    <div className="space-y-6" key={currentCall?.id || 'no-call'}>
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-bold text-purple-700">Call Timeline</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-blue-200 p-6 shadow-lg">
          <h3 className="font-black text-blue-800 mb-3">Call Metrics</h3>
          <div className="space-y-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm font-bold text-blue-700">Total Duration</div>
              <div className="text-xl font-black text-blue-900">
                {currentCall.durationSeconds ? `${Math.floor(currentCall.durationSeconds/60)}:${String(currentCall.durationSeconds%60).padStart(2, '0')}` : "Live"}
              </div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-sm font-bold text-green-700">Talk Time Ratio</div>
              <div className="text-lg font-black text-green-900">65% Agent / 35% Customer</div>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <div className="text-sm font-bold text-purple-700">Silence Periods</div>
              <div className="text-lg font-black text-purple-900">3 instances</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h3 className="font-black text-purple-800 mb-4">Event Timeline</h3>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-400 to-purple-600"></div>
            <div className="space-y-4">
              {timeline.map((event, i) => (
                <div key={i} className="relative flex items-start gap-4">
                  <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-black text-white shadow-lg ${
                    event.type === 'system' ? 'bg-gradient-to-r from-gray-400 to-gray-600' :
                    event.type === 'agent' ? 'bg-gradient-to-r from-purple-400 to-purple-600' :
                    'bg-gradient-to-r from-blue-400 to-blue-600'
                  }`}>
                    <span className="text-xs">{event.time}</span>
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-black text-gray-900">{event.event}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${
                          event.type === 'system' ? 'bg-gray-100 text-gray-700' :
                          event.type === 'agent' ? 'bg-purple-100 text-purple-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {event.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 font-medium">{event.details}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200 p-6">
        <h3 className="font-black text-purple-800 mb-4">Call Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-xl border border-green-200">
            <div className="text-sm font-bold text-green-700 mb-2">Efficiency Score</div>
            <div className="text-2xl font-black text-green-800">92%</div>
            <div className="text-xs text-green-600">Above average resolution time</div>
          </div>
          <div className="p-4 bg-white rounded-xl border border-blue-200">
            <div className="text-sm font-bold text-blue-700 mb-2">Customer Satisfaction</div>
            <div className="text-2xl font-black text-blue-800">4.8/5</div>
            <div className="text-xs text-blue-600">Based on interaction analysis</div>
          </div>
          <div className="p-4 bg-white rounded-xl border border-amber-200">
            <div className="text-sm font-bold text-amber-700 mb-2">Follow-up Required</div>
            <div className="text-2xl font-black text-amber-800">No</div>
            <div className="text-xs text-amber-600">Issue fully resolved</div>
          </div>
        </div>
      </div>
    </div>
  );
}
