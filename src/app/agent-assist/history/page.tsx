"use client";
import { useState } from "react";
import { useAppStore } from "@/lib/store";
import dayjs from "dayjs";
import { 
  SearchIcon, 
  ChevronDownIcon, 
  ExternalLinkIcon,
  MenuIcon,
  BarChart2Icon,
  ClipboardListIcon,
  PhoneCallIcon,
  SettingsIcon
} from "lucide-react";

export default function CallLogsPage() {
  const { calls } = useAppStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("Today");
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('call-logs');

  // Customer mapping for variety in call logs
  const customers = [
    { name: 'Sarah Johnson', loanNumber: '12345678', phone: '(555) 234-5678' },
    { name: 'Michael Rodriguez', loanNumber: '23456789', phone: '(555) 345-6789' },
    { name: 'Jessica Chen', loanNumber: '34567890', phone: '(555) 456-7890' },
    { name: 'David Thompson', loanNumber: '45678901', phone: '(555) 567-8901' },
    { name: 'Emily Parker', loanNumber: '56789012', phone: '(555) 678-9012' },
    { name: 'Lisa and Mark Williams', loanNumber: '33445566', phone: '(555) 789-0123' },
  ];

  const getCustomerForCall = (callId: string) => {
    // Use call ID to consistently assign customers
    const hash = callId.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    return customers[hash % customers.length];
  };

  // Generate realistic dummy calls for different periods - Enhanced for demo
  const generateDummyCalls = () => {
    const calls = [];
    
    // Use same call reasons as analytics for consistency
    const reasonDistribution = [
      { reason: 'Payment Inquiry', weight: 0.43 }, // 18/42 ≈ 43%
      { reason: 'Insurance Questions', weight: 0.29 }, // 12/42 ≈ 29%  
      { reason: 'Escrow Inquiry', weight: 0.19 }, // 8/42 ≈ 19%
      { reason: 'Account Information', weight: 0.09 }, // 4/42 ≈ 9%
    ];
    
    const additionalReasons = ['Payment Setup', 'Late Payment', 'Refinancing Question', 'Payoff Request'];
    const statuses = ['Complete', 'Transferred', 'Callback Scheduled', 'Voicemail', 'No Answer'];
    const agents = ['Sarah Johnson', 'Michael Chen', 'Emily Rodriguez', 'David Kim', 'Alex Thompson'];
    
    // Function to get reason based on distribution
    const getRealisticReason = () => {
      const rand = Math.random();
      let cumulative = 0;
      for (const item of reasonDistribution) {
        cumulative += item.weight;
        if (rand < cumulative) return item.reason;
      }
      // Fallback to additional reasons for variety
      return additionalReasons[Math.floor(Math.random() * additionalReasons.length)];
    };
    
    // Helper function to get realistic call distribution per day
    const getCallsPerDay = (dayType: string) => {
      if (dayType === 'weekend') return Math.floor(Math.random() * 3) + 1; // 1-3 calls
      if (dayType === 'recent') return Math.floor(Math.random() * 8) + 8; // 8-15 calls  
      return Math.floor(Math.random() * 6) + 4; // 4-9 calls for older days
    };

    // Helper function to get realistic status distribution
    const getRealisticStatus = () => {
      const rand = Math.random();
      if (rand < 0.75) return 'Complete';
      if (rand < 0.85) return 'Transferred';
      if (rand < 0.92) return 'Callback Scheduled';
      if (rand < 0.97) return 'Voicemail';
      return 'No Answer';
    };

    // Today - 15-18 calls (current business hours)
    const todayCalls = 15 + Math.floor(Math.random() * 4);
    for (let i = 0; i < todayCalls; i++) {
      const hourOffset = Math.floor(i / 2); // 2 calls per hour
      const callDateTime = dayjs().subtract(hourOffset, 'hour').subtract((i % 2) * 30, 'minute');
      calls.push({
        id: `today-${i}`,
        date: callDateTime.format('YYYY-MM-DD'),
        time: callDateTime.format('HH:mm'),
        startedAtIso: callDateTime.toISOString(),
        reason: getRealisticReason(),
        duration: `${Math.floor(Math.random() * 8) + 2}m ${Math.floor(Math.random() * 60)}s`,
        qaScore: Math.floor(Math.random() * 15) + 85, // Higher scores for recent calls
        status: getRealisticStatus(),
        agent: agents[Math.floor(Math.random() * agents.length)]
      });
    }

    // Last 7 days - ~70-80 calls total (10-12 per day average)
    for (let day = 1; day <= 7; day++) {
      const isWeekend = dayjs().subtract(day, 'day').day() === 0 || dayjs().subtract(day, 'day').day() === 6;
      const dailyCalls = getCallsPerDay(isWeekend ? 'weekend' : 'recent');
      
      for (let i = 0; i < dailyCalls; i++) {
        const businessHour = 9 + Math.floor(Math.random() * 8); // 9 AM to 5 PM
        const minute = Math.floor(Math.random() * 60);
        const callDateTime = dayjs().subtract(day, 'day').hour(businessHour).minute(minute);
        calls.push({
          id: `week-${day}-${i}`,
          date: callDateTime.format('YYYY-MM-DD'),
          time: callDateTime.format('HH:mm'),
          startedAtIso: callDateTime.toISOString(),
          reason: getRealisticReason(),
          duration: `${Math.floor(Math.random() * 10) + 2}m ${Math.floor(Math.random() * 60)}s`,
          qaScore: Math.floor(Math.random() * 20) + 80,
          status: getRealisticStatus(),
          agent: agents[Math.floor(Math.random() * agents.length)]
        });
      }
    }

    // Last 30 days - ~80-100 more calls (focusing on business days)
    for (let day = 8; day <= 30; day++) {
      const dayOfWeek = dayjs().subtract(day, 'day').day();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const dailyCalls = getCallsPerDay(isWeekend ? 'weekend' : 'normal');
      
      for (let i = 0; i < dailyCalls; i++) {
        const businessHour = 9 + Math.floor(Math.random() * 8);
        const minute = Math.floor(Math.random() * 60);
        const callDateTime = dayjs().subtract(day, 'day').hour(businessHour).minute(minute);
        calls.push({
          id: `month-${day}-${i}`,
          date: callDateTime.format('YYYY-MM-DD'),
          time: callDateTime.format('HH:mm'),
          startedAtIso: callDateTime.toISOString(),
          reason: getRealisticReason(),
          duration: `${Math.floor(Math.random() * 12) + 1}m ${Math.floor(Math.random() * 60)}s`,
          qaScore: Math.floor(Math.random() * 25) + 75,
          status: getRealisticStatus(),
          agent: agents[Math.floor(Math.random() * agents.length)]
        });
      }
    }

    // Last 90 days - Historical data for remaining 60 days
    for (let day = 31; day <= 90; day++) {
      const dayOfWeek = dayjs().subtract(day, 'day').day();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const dailyCalls = isWeekend ? Math.floor(Math.random() * 2) + 1 : Math.floor(Math.random() * 5) + 3;
      
      for (let i = 0; i < dailyCalls; i++) {
        const businessHour = 9 + Math.floor(Math.random() * 8);
        const minute = Math.floor(Math.random() * 60);
        const callDateTime = dayjs().subtract(day, 'day').hour(businessHour).minute(minute);
        calls.push({
          id: `quarter-${day}-${i}`,
          date: callDateTime.format('YYYY-MM-DD'),
          time: callDateTime.format('HH:mm'),
          startedAtIso: callDateTime.toISOString(),
          reason: getRealisticReason(),
          duration: `${Math.floor(Math.random() * 15) + 1}m ${Math.floor(Math.random() * 60)}s`,
          qaScore: Math.floor(Math.random() * 30) + 70,
          status: getRealisticStatus(),
          agent: agents[Math.floor(Math.random() * agents.length)]
        });
      }
    }

    return calls;
  };

  const dummyCalls = generateDummyCalls();

  // Map real calls first; prefer snapshots for identity
  type TableCall = {
    id: string;
    date: string;
    time: string;
    agent: string;
    customerName?: string;
    loanNumber?: string;
    reason: string;
    duration: string;
    qaScore: number;
    status: string;
    startedAtIso?: string;
  };

  const realCalls: TableCall[] = calls.map(call => ({
    id: call.id,
    date: dayjs(call.startedAtIso).format('YYYY-MM-DD'),
    time: dayjs(call.startedAtIso).format('HH:mm'),
    agent: 'Current Agent',
    customerName: call.borrowerNameSnapshot || getCustomerForCall(call.id).name,
    loanNumber: call.loanNumberSnapshot || getCustomerForCall(call.id).loanNumber,
    reason: call.summary?.includes('payment') ? 'Payment Inquiry' : 
            call.summary?.includes('insurance') ? 'Insurance Questions' :
            call.summary?.includes('escrow') ? 'Escrow Inquiry' : 
            (call.transcript?.length ? 'General Inquiry' : 'In Progress'),
    duration: call.durationSeconds ? `${Math.floor(call.durationSeconds / 60)}m ${call.durationSeconds % 60}s` : 
              (call.endedAtIso ? '--' : 'Ongoing'),
    qaScore: call.complianceScore || (call.endedAtIso ? Math.floor(Math.random() * 20) + 80 : 0),
    status: call.endedAtIso ? 'Complete' : 'In Progress',
    startedAtIso: call.startedAtIso
  }));

  // Only include dummy calls after real calls for sorting ties; ensure real recent calls are on top
  const allCalls: TableCall[] = [...realCalls, ...dummyCalls]
    .sort((a, b) => dayjs(b.startedAtIso || b.date + ' ' + b.time).valueOf() - dayjs(a.startedAtIso || a.date + ' ' + a.time).valueOf());

  // Filter by period first
  const periodFilteredCalls = allCalls.filter(call => {
    const callDate = dayjs(call.date);
    const today = dayjs();
    
    switch(selectedPeriod) {
      case 'Today':
        return callDate.isSame(today, 'day');
      case 'Last 7 Days':
        return callDate.isAfter(today.subtract(7, 'day')) || callDate.isSame(today, 'day');
      case 'Last 30 Days':
        return callDate.isAfter(today.subtract(30, 'day')) || callDate.isSame(today, 'day');
      case 'Last 90 Days':
        return callDate.isAfter(today.subtract(90, 'day')) || callDate.isSame(today, 'day');
      default:
        return true;
    }
  });

  // Then filter by search term
  const filteredCalls = periodFilteredCalls.filter(call => {
    if (!searchTerm) return true;
    
    const customer = getCustomerForCall(call.id);
    return call.reason.toLowerCase().includes(searchTerm.toLowerCase()) ||
           customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           customer.loanNumber.includes(searchTerm) ||
           call.status.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const navigateToPage = (page: string) => {
    if (page === 'analytics') {
      window.location.href = '/agent-assist/analytics';
    } else if (page === 'live-call') {
      window.location.href = '/agent-assist';
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full flex overflow-x-hidden">
      {/* Collapsible Sidebar */}
      <div className={`${sidebarExpanded ? 'lg:w-64 w-16' : 'w-16'} bg-white h-screen flex flex-col border-r border-gray-200 fixed left-0 top-0 z-10 shadow-sm transition-all duration-300`}>
        {/* Logo and Toggle */}
        <div className="py-6 border-b border-gray-200 w-full flex items-center justify-center relative min-h-[100px]">
          {sidebarExpanded ? (
            <div className="flex flex-col items-center px-6 w-full">
              <button
                onClick={() => setSidebarExpanded(!sidebarExpanded)}
                className="absolute left-3 top-3 p-1.5 rounded hover:bg-gray-100 transition-colors"
              >
                <MenuIcon size={20} className="text-gray-600" />
              </button>
              <img src="/KastleLogoFull.png" alt="Kastle" className="h-8 w-auto mb-3 mt-2" />
              <div className="text-center">
                <div className="text-lg font-bold text-indigo-600">KASTLE</div>
                <div className="text-xs text-gray-500 uppercase tracking-wider">AGENT ASSIST</div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 rounded-lg transition-colors"
            >
              <img src="/KastleAIlogo.png" alt="K" className="h-8 w-8" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <div className="flex flex-col flex-grow">
          <div className="flex flex-col gap-2 pt-4 px-3">
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 ${activeNavItem === 'analytics' ? 'bg-indigo-100' : 'hover:bg-gray-100'}`}
              onClick={() => navigateToPage('analytics')}
            >
              <BarChart2Icon
                className={`${activeNavItem === 'analytics' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Analytics</span>}
            </button>
            
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 ${activeNavItem === 'call-logs' ? 'bg-indigo-100' : 'hover:bg-gray-100'}`}
            >
              <ClipboardListIcon
                className={`${activeNavItem === 'call-logs' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Call Logs</span>}
            </button>
            
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100`}
              onClick={() => navigateToPage('live-call')}
            >
              <PhoneCallIcon
                className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Live Call</span>}
            </button>
          </div>

          <div className="mt-auto mb-4 px-3">
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100 w-full`}
            >
              <SettingsIcon
                className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Settings</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 ${sidebarExpanded ? 'ml-64' : 'ml-16'} transition-all duration-300 min-w-0`}>
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Call Level Logs</h1>
            <p className="text-gray-600">Comprehensive view of call center performance and mortgage lending metrics</p>
          </div>

          {/* Search and Filters */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search calls..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="relative">
                  <select 
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-auto"
                  >
                    <option>Today</option>
                    <option>Last 7 Days</option>
                    <option>Last 30 Days</option>
                    <option>Last 90 Days</option>
                  </select>
                  <ChevronDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                </div>

              </div>
            </div>
          </div>

          {/* Call Logs Table */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Date & Time</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Customer</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Call Reason</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 hidden lg:table-cell">Duration</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 hidden md:table-cell">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCalls.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-gray-500">
                        No calls found. Start a call to see records here.
                      </td>
                    </tr>
                  ) : (
                    filteredCalls.map((call) => {
                      const customer = call.customerName ? { name: call.customerName, loanNumber: call.loanNumber } : getCustomerForCall(call.id);
                      return (
                        <tr key={call.id} className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => window.location.href = `/agent-assist/call-details/${call.id}`}>
                          <td className="py-3 px-4">
                            <div className="text-sm font-medium text-gray-900">{call.date}</div>
                            <div className="text-sm text-gray-500">{call.time}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                            <div className="text-sm text-gray-500">#{customer.loanNumber}</div>
                          </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {call.reason}
                          </span>
                        </td>
                        <td className="py-3 px-4 hidden lg:table-cell">
                          <div className="text-sm text-gray-900">{call.duration}</div>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            call.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                          }`}>
                            {call.status}
                          </span>
                        </td>
                      </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}