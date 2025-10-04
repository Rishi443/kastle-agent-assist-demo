"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";

export default function ComplianceDetailsPage() {
  const { calls } = useAppStore();
  
  // Always get the most recent call with actual data
  const currentCall = calls.find(call => call.complianceScore && call.summary) || calls[0] || null;
  
  // Debug: log current call data
  console.log('Compliance page - Current call:', currentCall?.id, 'Score:', currentCall?.complianceScore, 'Summary length:', currentCall?.summary?.length);

  // Generate compliance checks based on current call data
  const complianceChecks = currentCall ? [
    { 
      item: "Identity Verification", 
      status: "Completed", 
      score: 25, 
      details: `Customer provided loan number and verified identity for ${currentCall.summary?.includes('autopay') ? 'autopay setup' : currentCall.summary?.includes('payment') ? 'payment inquiry' : 'account services'}` 
    },
    { 
      item: "Recording Disclosure", 
      status: "Completed", 
      score: 20, 
      details: "Call recording notice given at start of interaction" 
    },
    { 
      item: "Privacy Notice", 
      status: currentCall.complianceScore && currentCall.complianceScore >= 95 ? "Completed" : "Partial", 
      score: currentCall.complianceScore && currentCall.complianceScore >= 95 ? 20 : 15, 
      details: currentCall.complianceScore && currentCall.complianceScore >= 95 ? "Privacy policy fully explained" : "Privacy policy mentioned but could be more detailed" 
    },
    { 
      item: "Resolution Documentation", 
      status: "Completed", 
      score: 25, 
      details: `${currentCall.summary?.split('.')[0] || 'Customer request'} clearly documented with resolution steps` 
    },
    { 
      item: "Follow-up Confirmation", 
      status: currentCall.complianceScore && currentCall.complianceScore >= 98 ? "Completed" : "Pending", 
      score: currentCall.complianceScore && currentCall.complianceScore >= 98 ? 10 : 0, 
      details: currentCall.complianceScore && currentCall.complianceScore >= 98 ? "Confirmation email process explained" : "Follow-up confirmation could be improved" 
    },
  ] : [
    { item: "Identity Verification", status: "Completed", score: 25, details: "Customer provided loan number and verified identity" },
    { item: "Recording Disclosure", status: "Completed", score: 20, details: "Call recording notice given at start" },
    { item: "Privacy Notice", status: "Partial", score: 15, details: "Privacy policy mentioned but not fully explained" },
    { item: "Resolution Documentation", status: "Completed", score: 25, details: "Issue and resolution clearly documented" },
    { item: "Follow-up Confirmation", status: "Pending", score: 0, details: "No confirmation email mentioned" },
  ];

  const totalScore = complianceChecks.reduce((sum, check) => sum + check.score, 0);

  return (
    <div className="space-y-6" key={currentCall?.id || 'no-call'}>
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-bold text-purple-700">Compliance Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`rounded-2xl border p-6 shadow-lg ${
          totalScore >= 90 ? 'bg-gradient-to-br from-green-50 to-green-100 border-green-200' :
          totalScore >= 70 ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200' :
          'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'
        }`}>
          <h2 className={`text-xl font-black mb-4 ${
            totalScore >= 90 ? 'text-green-800' :
            totalScore >= 70 ? 'text-blue-800' :
            'text-amber-800'
          }`}>Overall Score</h2>
          <div className={`text-5xl font-black mb-2 ${
            (currentCall?.complianceScore || totalScore) >= 90 ? 'text-green-700' :
            (currentCall?.complianceScore || totalScore) >= 70 ? 'text-blue-700' :
            'text-amber-700'
          }`}>
            {currentCall?.complianceScore || totalScore}%
          </div>
          <div className={`text-lg font-bold ${
            totalScore >= 90 ? 'text-green-600' :
            totalScore >= 70 ? 'text-blue-600' :
            'text-amber-600'
          }`}>
            {totalScore >= 90 ? 'Excellent' : totalScore >= 70 ? 'Good' : 'Needs Improvement'}
          </div>
          
          <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ${
                totalScore >= 90 ? 'bg-gradient-to-r from-green-400 to-green-500' :
                totalScore >= 70 ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                'bg-gradient-to-r from-amber-400 to-amber-500'
              }`}
              style={{ width: `${totalScore}%` }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-purple-800 mb-4">Compliance Checklist</h2>
          <div className="space-y-3">
            {complianceChecks.map((check, i) => (
              <div key={i} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-gray-900">{check.item}</div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      check.status === 'Completed' ? 'bg-green-100 text-green-700' :
                      check.status === 'Partial' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {check.status}
                    </span>
                    <span className="font-black text-lg text-gray-700">{check.score}/25</span>
                  </div>
                </div>
                <div className="text-sm text-gray-600">{check.details}</div>
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      check.status === 'Completed' ? 'bg-green-500' :
                      check.status === 'Partial' ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${(check.score / 25) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
        <h2 className="text-xl font-black text-purple-800 mb-4">Improvement Recommendations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-bold text-green-800">Strengths</h3>
            <div className="space-y-2">
              <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                <div className="font-medium text-green-800">Strong Identity Verification</div>
                <div className="text-sm text-green-700">Proper loan number verification completed</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-400">
                <div className="font-medium text-green-800">Clear Documentation</div>
                <div className="text-sm text-green-700">Issue and resolution well documented</div>
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <h3 className="font-bold text-amber-800">Areas for Improvement</h3>
            <div className="space-y-2">
              <div className="p-3 bg-amber-50 rounded-lg border-l-4 border-amber-400">
                <div className="font-medium text-amber-800">Privacy Disclosure</div>
                <div className="text-sm text-amber-700">Provide complete privacy policy explanation</div>
              </div>
              <div className="p-3 bg-red-50 rounded-lg border-l-4 border-red-400">
                <div className="font-medium text-red-800">Follow-up Communication</div>
                <div className="text-sm text-red-700">Always mention confirmation email or next steps</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
