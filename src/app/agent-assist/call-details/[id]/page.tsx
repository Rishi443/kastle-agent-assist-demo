"use client";
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeftIcon,
  PhoneIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlayIcon,
  PauseIcon,
  DownloadIcon,
  EditIcon,
  SaveIcon,
  BarChart2Icon,
  ClipboardListIcon,
  PhoneCallIcon,
  SettingsIcon,
  MenuIcon
} from 'lucide-react';
import dayjs from 'dayjs';
import { useAppStore } from '../../../../lib/store';

export default function CallDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const callId = params.id as string;
  
  const [isEditing, setIsEditing] = useState(false);
  const [editedSummary, setEditedSummary] = useState('');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Customer mapping for variety (same as call logs)
  const customers = [
    { name: 'Sarah Johnson', loanNumber: '12345678', phone: '(555) 234-5678', email: 'sarah.johnson@email.com' },
    { name: 'Michael Rodriguez', loanNumber: '23456789', phone: '(555) 345-6789', email: 'm.rodriguez@gmail.com' },
    { name: 'Jessica Chen', loanNumber: '34567890', phone: '(555) 456-7890', email: 'jessica.chen@outlook.com' },
    { name: 'David Thompson', loanNumber: '45678901', phone: '(555) 567-8901', email: 'd.thompson@yahoo.com' },
    { name: 'Emily Parker', loanNumber: '56789012', phone: '(555) 678-9012', email: 'emily.parker@gmail.com' },
  ];

  const getCustomerForCall = (callId: string) => {
    const hash = callId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return customers[hash % customers.length];
  };

  const storeCall = useAppStore.getState().calls.find(c => c.id === callId);
  const customer = storeCall?.borrowerNameSnapshot ? {
    name: storeCall.borrowerNameSnapshot,
    loanNumber: storeCall.loanNumberSnapshot || '—',
    phone: storeCall.borrowerPhoneSnapshot || '—',
    email: storeCall.borrowerEmailSnapshot || '—'
  } : getCustomerForCall(callId);

  // Mock call data - in real app this would come from API
  const callData = {
    id: callId,
    customerName: customer.name,
    loanNumber: customer.loanNumber,
    date: dayjs().subtract(2, 'day').format('MMM D, YYYY'),
    time: '2:34 PM',
    duration: '4:23',
    qaScore: 94,
    sentiment: 'Positive',
    status: 'Completed',
    outcome: 'Payment Arranged',
    agentName: 'David Rodriguez',
    phoneNumber: customer.phone,
    summary: 'Customer called to set up autopay for monthly mortgage payments. Verified account information, collected bank details, and successfully enrolled customer in automatic payment system. Customer was satisfied with the service and confirmed understanding of autopay terms.',
    transcript: [
      { time: '0:00', speaker: 'Agent', text: 'Thank you for calling Kastle Servicing, this is David. How can I help you today?' },
      { time: '0:05', speaker: 'Customer', text: `Hi David, I wanted to set up autopay for my mortgage payments.` },
      { time: '0:12', speaker: 'Agent', text: 'I\'d be happy to help you set that up. Let me verify your account first. Can you provide your loan number?' },
      { time: '0:20', speaker: 'Customer', text: `Sure, it\'s ${customer.loanNumber}.` },
      { time: '0:25', speaker: 'Agent', text: `Perfect, I can see your account here, ${customer.name.split(' ')[0]}. Your next payment of $1,250 is due on March 15th. To set up autopay, I\'ll need your bank routing and account numbers.` },
      { time: '0:40', speaker: 'Customer', text: 'Okay, let me get that information...' },
    ],
    tags: ['Autopay', 'Payment Setup', 'Account Verification'],
    followUpRequired: false,
    escalated: false
  };

  const navigateToPage = (page: string) => {
    switch (page) {
      case 'home':
        router.push('/agent-assist');
        break;
      case 'analytics':
        router.push('/agent-assist/analytics');
        break;
      case 'call-logs':
        router.push('/agent-assist/history');
        break;
      case 'live-call':
        router.push('/agent-assist');
        break;
      default:
        break;
    }
  };

  const handleSaveSummary = () => {
    // In real app, this would save to API
    setIsEditing(false);
    console.log('Saved summary:', editedSummary);
  };

  const handleDownloadTranscript = () => {
    // In real app, this would download the transcript
    console.log('Downloading transcript...');
  };

  return (
    <div className="bg-gray-50 min-h-screen flex">
      {/* Sidebar */}
      <div className={`bg-white border-r border-gray-200 transition-all duration-300 ${sidebarExpanded ? 'w-64' : 'w-16'} flex-shrink-0`}>
        <div className="p-3 border-b border-gray-200 flex items-center justify-between">
          <button
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <MenuIcon size={20} className="text-gray-600" />
          </button>
        </div>

        <div className="flex flex-col h-full">
          <div className="flex-1 py-6">
            <div className="px-3 mb-6">
              {sidebarExpanded ? (
                <div className="text-center">
                  <img src="/KastleLogoFull.png" alt="Kastle" className="h-8 mx-auto mb-2" />
                  <h2 className="text-sm font-semibold text-gray-800">AGENT ASSIST</h2>
                </div>
              ) : (
                <div className="text-center">
                  <img src="/KastleAIlogo.png" alt="Kastle" className="h-8 mx-auto" />
                </div>
              )}
            </div>

            <div className="space-y-2 px-3">
              <button
                className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100 w-full`}
                onClick={() => navigateToPage('analytics')}
              >
                <BarChart2Icon className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`} size={20} />
                {sidebarExpanded && <span className="font-medium text-gray-700">Analytics</span>}
              </button>
              
              <button
                className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 bg-indigo-100 w-full`}
                onClick={() => navigateToPage('call-logs')}
              >
                <ClipboardListIcon className={`text-indigo-600 ${sidebarExpanded ? '' : 'mx-auto'}`} size={20} />
                {sidebarExpanded && <span className="font-medium text-indigo-700">Call Logs</span>}
              </button>
              
              <button
                className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100 w-full`}
                onClick={() => navigateToPage('live-call')}
              >
                <PhoneCallIcon className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`} size={20} />
                {sidebarExpanded && <span className="font-medium text-gray-700">Live Call</span>}
              </button>
            </div>
          </div>

          <div className="mt-auto mb-4 px-3">
            <button className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100 w-full`}>
              <SettingsIcon className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`} size={20} />
              {sidebarExpanded && <span className="font-medium text-gray-700">Settings</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="p-6">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => router.back()}
              className="flex items-center text-gray-600 hover:text-indigo-600 mb-4 transition-colors hover:bg-gray-100 px-3 py-2 rounded-lg cursor-pointer"
            >
              <ArrowLeftIcon size={20} className="mr-2" />
              Back to Call Logs
            </button>
            
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Call Details</h1>
                <p className="text-gray-600">Comprehensive call information and transcript</p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownloadTranscript}
                  className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <DownloadIcon size={16} className="mr-2" />
                  Download
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Call Overview */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Call Overview</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center">
                    <UserIcon size={20} className="text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">{callData.customerName}</div>
                      <div className="text-sm text-gray-500">Loan #{callData.loanNumber}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <PhoneIcon size={20} className="text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">{callData.phoneNumber}</div>
                      <div className="text-sm text-gray-500">Primary Contact</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <ClockIcon size={20} className="text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">{callData.date} at {callData.time}</div>
                      <div className="text-sm text-gray-500">Duration: {callData.duration}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scores */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Scores</h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">QA Score</span>
                    <div className="flex items-center">
                      <span className="text-2xl font-bold text-green-600 mr-2">{callData.qaScore}%</span>
                      <CheckCircleIcon size={20} className="text-green-600" />
                    </div>
                  </div>
                  
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Sentiment</span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      {callData.sentiment}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {callData.tags.map((tag) => (
                    <span key={tag} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Transcript and Summary */}
            <div className="lg:col-span-2 space-y-6">
              {/* Call Summary */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Call Summary</h3>
                  <button
                    onClick={() => {
                      setIsEditing(!isEditing);
                      if (!isEditing) {
                        setEditedSummary(callData.summary);
                      }
                    }}
                    className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    {isEditing ? (
                      <>
                        <XCircleIcon size={16} className="mr-2" />
                        Cancel
                      </>
                    ) : (
                      <>
                        <EditIcon size={16} className="mr-2" />
                        Edit
                      </>
                    )}
                  </button>
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <textarea
                      value={editedSummary}
                      onChange={(e) => setEditedSummary(e.target.value)}
                      className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                    />
                    <button
                      onClick={handleSaveSummary}
                      className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <SaveIcon size={16} className="mr-2" />
                      Save Changes
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-700 leading-relaxed">{callData.summary}</p>
                )}
              </div>

              {/* Transcript */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Call Transcript</h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="flex items-center px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      {isPlaying ? (
                        <>
                          <PauseIcon size={16} className="mr-2" />
                          Pause
                        </>
                      ) : (
                        <>
                          <PlayIcon size={16} className="mr-2" />
                          Play Audio
                        </>
                      )}
                    </button>
                  </div>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {callData.transcript.map((entry, index) => (
                    <div key={index} className="flex gap-4 p-3 rounded-lg hover:bg-gray-50">
                      <div className="flex-shrink-0 text-sm text-gray-500 font-mono w-12">
                        {entry.time}
                      </div>
                      <div className="flex-shrink-0">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          entry.speaker === 'Agent' 
                            ? 'bg-indigo-100 text-indigo-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {entry.speaker}
                        </span>
                      </div>
                      <div className="flex-1 text-gray-700">
                        {entry.text}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
