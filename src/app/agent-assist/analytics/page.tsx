"use client";
import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { analyticsFromCalls, getAnalyticsData } from "@/lib/fixtures";
import { 
  ChevronDownIcon,
  MenuIcon,
  BarChart2Icon,
  ClipboardListIcon,
  PhoneCallIcon,
  SettingsIcon
} from "lucide-react";

export default function AnalyticsPage() {
  const { calls } = useAppStore();
  const analytics = analyticsFromCalls(calls);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('analytics');
  const [selectedPeriod, setSelectedPeriod] = useState("Today");
  const [hoveredReason, setHoveredReason] = useState<string | null>(null);
  
  // Get consistent analytics data based on selected period
  const analyticsData = getAnalyticsData(selectedPeriod);

  const navigateToPage = (page: string) => {
    if (page === 'call-logs') {
      window.location.href = '/agent-assist/history';
    } else if (page === 'live-call') {
      window.location.href = '/agent-assist';
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full flex overflow-x-hidden">
      {/* Collapsible Sidebar */}
      <div className={`${sidebarExpanded ? 'w-64' : 'w-16'} bg-white h-screen flex flex-col border-r border-gray-200 fixed left-0 top-0 z-10 shadow-sm transition-all duration-300`}>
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
            >
              <BarChart2Icon
                className={`${activeNavItem === 'analytics' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Analytics</span>}
            </button>
            
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 hover:bg-gray-100`}
              onClick={() => navigateToPage('call-logs')}
            >
              <ClipboardListIcon
                className={`text-gray-500 ${sidebarExpanded ? '' : 'mx-auto'}`}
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
      <div className={`flex-1 ${sidebarExpanded ? 'ml-64' : 'ml-16'} transition-all duration-300`}>
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
            <p className="text-gray-600">Comprehensive view of call center performance and mortgage lending metrics</p>
          </div>

          {/* Top Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <select 
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option>Today</option>
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                  <option>Last 90 Days</option>
                </select>
                <ChevronDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              </div>
              
            </div>

            <button 
              onClick={() => {
                const csvData = `Date,Period,Total Calls,Avg Handle Time,QA Score,Number of Payments,Total Collected
${new Date().toLocaleDateString()},${selectedPeriod},${analyticsData.totalCalls},${analyticsData.avgHandleTime},${analyticsData.qaScore},${analyticsData.numberOfPayments},${analyticsData.totalCollected}`;
                const blob = new Blob([csvData], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `analytics-${selectedPeriod.toLowerCase().replace(' ', '-')}-${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Export
            </button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.totalCalls}</div>
              <div className="text-sm text-gray-600 mt-1">Calls {selectedPeriod}</div>
              <div className="text-xs text-green-600 mt-1">+8% vs previous</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.avgHandleTime}</div>
              <div className="text-sm text-gray-600 mt-1">Avg Handle Time</div>
              <div className="text-xs text-green-600 mt-1">-12s vs target</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.qaScore}</div>
              <div className="text-sm text-gray-600 mt-1">QA Score</div>
              <div className="text-xs text-green-600 mt-1">Above target</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.avgPayment}</div>
              <div className="text-sm text-gray-600 mt-1">Avg Payment</div>
              <div className="text-xs text-blue-600 mt-1">Per call</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.numberOfPayments}</div>
              <div className="text-sm text-gray-600 mt-1">Number of Payments</div>
              <div className="text-xs text-green-600 mt-1">{selectedPeriod}</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="text-2xl font-bold text-gray-900">{analyticsData.totalCollected}</div>
              <div className="text-sm text-gray-600 mt-1">Total Collected</div>
              <div className="text-xs text-green-600 mt-1">{selectedPeriod}</div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            {/* Call Volume Trends - FIXED */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Call Volume Trends - {selectedPeriod}</h3>
              <div className="h-64 relative">
                <svg className="w-full h-full" viewBox="0 0 400 200">
                  {/* Grid lines */}
                  {[0, 50, 100, 150, 200].map(y => (
                    <line key={y} x1="40" y1={y} x2="380" y2={y} stroke="#f3f4f6" strokeWidth="1" />
                  ))}
                  
                  {/* Y-axis labels - proper scaling */}
                  <text x="30" y="25" className="text-xs fill-gray-500" textAnchor="end">{Math.max(...analyticsData.callVolumeData.map(d => d.calls))}</text>
                  <text x="30" y="75" className="text-xs fill-gray-500" textAnchor="end">{Math.round(Math.max(...analyticsData.callVolumeData.map(d => d.calls)) * 0.75)}</text>
                  <text x="30" y="125" className="text-xs fill-gray-500" textAnchor="end">{Math.round(Math.max(...analyticsData.callVolumeData.map(d => d.calls)) * 0.5)}</text>
                  <text x="30" y="175" className="text-xs fill-gray-500" textAnchor="end">{Math.round(Math.max(...analyticsData.callVolumeData.map(d => d.calls)) * 0.25)}</text>
                  <text x="30" y="200" className="text-xs fill-gray-500" textAnchor="end">0</text>
                  
                  {/* Y-axis title */}
                  <text x="15" y="115" className="text-xs fill-gray-700 font-medium" textAnchor="middle" transform="rotate(-90, 15, 115)">Daily Calls</text>
                  
                  {/* Line chart with proper scaling */}
                  <polyline
                    points={analyticsData.callVolumeData.map(d => `${d.x},${d.y}`).join(' ')}
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3"
                    className="drop-shadow-sm"
                  />
                  
                  {/* Interactive data points */}
                  {analyticsData.callVolumeData.map((point, i) => (
                    <g key={i}>
                      <circle 
                        cx={point.x} 
                        cy={point.y} 
                        r="5" 
                        fill="#4f46e5" 
                        stroke="white"
                        strokeWidth="2"
                        className="drop-shadow-sm cursor-pointer hover:fill-indigo-700 transition-all"
                      />
                      <title>{`${point.date}: ${point.calls} calls`}</title>
                      
                      {/* Hover area for better interaction */}
                      <circle 
                        cx={point.x} 
                        cy={point.y} 
                        r="15" 
                        fill="transparent" 
                        className="cursor-pointer"
                      />
                    </g>
                  ))}
                  
                  {/* X-axis labels - prevent overlap */}
                  {analyticsData.callVolumeData.map((point, i) => {
                    // Smart spacing to prevent overlap
                    let shouldShow = true;
                    if (selectedPeriod === "Last 90 Days") shouldShow = i % 3 === 0;
                    else if (selectedPeriod === "Last 30 Days") shouldShow = i % 2 === 0;
                    
                    return shouldShow ? (
                      <text key={i} x={point.x} y="190" className="text-xs fill-gray-500" textAnchor="middle">
                        {point.date}
                      </text>
                    ) : null;
                  })}
                  
                  {/* X-axis title */}
                  <text x="210" y="215" className="text-xs fill-gray-700 font-medium" textAnchor="middle">
                    {selectedPeriod === "Today" ? "Hour" : "Date"}
                  </text>
                </svg>
              </div>
            </div>

            {/* Top Call Reasons - Interactive */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Call Reasons - {selectedPeriod}</h3>
              <div className="space-y-3">
                {analyticsData.callReasons.map((item, index) => {
                  const maxCalls = Math.max(...analyticsData.callReasons.map(r => r.calls));
                  const widthPercent = (item.calls / maxCalls) * 100;
                  const isHovered = hoveredReason === item.reason;
                  return (
                    <div 
                      key={item.reason}
                      className={`flex items-center justify-between p-2 rounded-lg transition-all cursor-pointer ${
                        isHovered ? 'bg-indigo-50 transform scale-105' : 'hover:bg-gray-50'
                      }`}
                      onMouseEnter={() => setHoveredReason(item.reason)}
                      onMouseLeave={() => setHoveredReason(null)}
                    >
                      <span className={`text-sm font-medium ${
                        isHovered ? 'text-indigo-700' : 'text-gray-600'
                      }`}>
                        {item.reason}
                      </span>
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-gray-200 rounded-full h-3 relative overflow-hidden">
                          <div 
                            className={`h-3 rounded-full transition-all duration-500 ${
                              isHovered ? 'bg-indigo-700' : 'bg-indigo-600'
                            }`} 
                            style={{ width: `${widthPercent}%` }}
                          ></div>
                        </div>
                        <span className={`text-sm font-bold w-8 text-right ${
                          isHovered ? 'text-indigo-700' : 'text-gray-900'
                        }`}>
                          {item.calls}
                        </span>
                        <span className="text-xs text-gray-500 w-8">
                          {item.qaScore}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Total Calls: {analyticsData.callReasons.reduce((sum, item) => sum + item.calls, 0)}</span>
                  <span>Avg QA: {Math.round(analyticsData.callReasons.reduce((sum, item) => sum + item.qaScore * item.calls, 0) / analyticsData.callReasons.reduce((sum, item) => sum + item.calls, 0))}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Chart - Interactive Bar Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Call Reasons Analysis - {selectedPeriod}</h3>
            <p className="text-sm text-gray-600 mb-6">Interactive visualization of call volume and QA scores by reason</p>
            <div className="h-[32rem] relative">
              <svg className="w-full h-full" viewBox="0 0 850 400">
                {/* Grid lines - EXTENDED ABOVE MAX CALLS FOR QA SPACE */}
                {[80, 120, 160, 200, 240, 280].map(y => (
                  <line key={y} x1="60" y1={y} x2="760" y2={y} stroke="#f3f4f6" strokeWidth="1" />
                ))}
                
                {/* Y-axis labels (left - call volume) - EXTENDED ABOVE 18 */}
                <text x="50" y="85" className="text-[10px] fill-gray-500" textAnchor="end">24</text>
                <text x="50" y="125" className="text-[10px] fill-gray-500" textAnchor="end">20</text>
                <text x="50" y="165" className="text-[10px] fill-gray-500" textAnchor="end">15</text>
                <text x="50" y="205" className="text-[10px] fill-gray-500" textAnchor="end">10</text>
                <text x="50" y="245" className="text-[10px] fill-gray-500" textAnchor="end">5</text>
                <text x="50" y="285" className="text-[10px] fill-gray-500" textAnchor="end">0</text>
                
                {/* Y-axis label (left) - CENTERED */}
                <text x="20" y="180" className="text-xs fill-gray-700 font-medium" textAnchor="middle" transform="rotate(-90, 20, 180)">Number of Calls</text>
                
                {/* Y-axis labels (right - QA score) - ALIGNED WITH LEFT */}
                <text x="780" y="85" className="text-[10px] fill-gray-500">100%</text>
                <text x="780" y="125" className="text-[10px] fill-gray-500">83%</text>
                <text x="780" y="165" className="text-[10px] fill-gray-500">63%</text>
                <text x="780" y="205" className="text-[10px] fill-gray-500">42%</text>
                <text x="780" y="245" className="text-[10px] fill-gray-500">21%</text>
                <text x="780" y="285" className="text-[10px] fill-gray-500">0%</text>
                
                {/* Y-axis label (right) - CENTERED */}
                <text x="810" y="180" className="text-xs fill-gray-700 font-medium" textAnchor="middle" transform="rotate(90, 810, 180)">QA Score (%)</text>
                
                {/* QA Score trend line - POSITIONED IN UPPER SPACE */}
                <polyline
                  points={analyticsData.callReasons.map((item, i) => {
                    const x = 120 + (i * 150);
                    const qaY = 285 - ((item.qaScore / 100) * 200); // QA in upper space (y=85 to y=285)
                    return `${x},${qaY}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#ec4899"
                  strokeWidth="3"
                  strokeDasharray="5,5"
                  className="opacity-70"
                />
                
                {/* Interactive Bar chart data - PROPER SCALING TO MAX CALLS */}
                {analyticsData.callReasons.map((item, i) => {
                  const maxCalls = Math.max(...analyticsData.callReasons.map(r => r.calls));
                  const barHeight = (item.calls / 24) * 200; // Scale to new max (24) with 200px range
                  const x = 120 + (i * 150);
                  // QA score positioning in upper space
                  const qaY = 285 - ((item.qaScore / 100) * 200); // Match trend line positioning
                  const isHovered = hoveredReason === item.reason;
                  
                  return (
                    <g key={i}>
                      {/* Interactive Bar with better hover area - CORRECT BASELINE */}
                      <rect
                        x={x - 25}
                        y={285 - barHeight}
                        width="50"
                        height={barHeight}
                        fill={isHovered ? "#4338ca" : "#6366f1"}
                        className="opacity-80 cursor-pointer transition-all"
                        onMouseEnter={() => setHoveredReason(item.reason)}
                        onMouseLeave={() => setHoveredReason(null)}
                      />
                      {/* Call count label on bar - better positioned */}
                      <text
                        x={x}
                        y={285 - barHeight - 8}
                        className={`text-[10px] font-bold transition-all ${
                          isHovered ? 'fill-indigo-700' : 'fill-gray-700'
                        }`}
                        textAnchor="middle"
                      >
                        {item.calls}
                      </text>
                      {/* QA Score point - positioned above trend line */}
                      <circle
                        cx={x}
                        cy={qaY}
                        r={isHovered ? "6" : "4"}
                        fill={isHovered ? "#be185d" : "#ec4899"}
                        stroke="white"
                        strokeWidth="2"
                        className="cursor-pointer transition-all drop-shadow-sm"
                        style={{ zIndex: 10 }}
                        onMouseEnter={() => setHoveredReason(item.reason)}
                        onMouseLeave={() => setHoveredReason(null)}
                      />
                      {/* QA Score label - positioned clearly above point */}
                      <text
                        x={x}
                        y={qaY - 12}
                        className={`text-[10px] font-bold transition-all ${
                          isHovered ? 'fill-pink-700' : 'fill-pink-600'
                        }`}
                        textAnchor="middle"
                      >
                        {item.qaScore}%
                      </text>
                      {/* X-axis label - POSITIONED BELOW BARS */}
                      <text
                        x={x}
                        y="305"
                        className={`text-[9px] transition-all ${
                          isHovered ? 'fill-indigo-700 font-bold' : 'fill-gray-500'
                        }`}
                        textAnchor="middle"
                      >
                        {item.reason.split(' ')[0]}
                      </text>
                      <text
                        x={x}
                        y="317"
                        className={`text-[8px] transition-all ${
                          isHovered ? 'fill-indigo-700 font-bold' : 'fill-gray-500'
                        }`}
                        textAnchor="middle"
                      >
                        {item.reason.split(' ').slice(1).join(' ')}
                      </text>
                      {/* Enhanced tooltip on hover - IMPROVED WRAPPING */}
                      {isHovered && (
                        <g>
                          <rect
                            x={x - 60}
                            y={Math.min(qaY, 285 - barHeight) - 55}
                            width="120"
                            height="50"
                            fill="rgba(15, 23, 42, 0.95)"
                            rx="8"
                            className="drop-shadow-lg"
                          />
                          {/* Split reason text into multiple lines if needed */}
                          {item.reason.split(' ').map((word, wordIndex) => (
                            <text
                              key={wordIndex}
                              x={x}
                              y={Math.min(qaY, 285 - barHeight) - 38 + (wordIndex * 10)}
                              className="text-[10px] fill-white font-bold"
                              textAnchor="middle"
                            >
                              {word}
                            </text>
                          ))}
                          <text
                            x={x}
                            y={Math.min(qaY, 285 - barHeight) - 15}
                            className="text-[10px] fill-blue-200"
                            textAnchor="middle"
                          >
                            {item.calls} calls • {item.qaScore}% QA
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
                
                {/* X-axis title - POSITIONED CORRECTLY */}
                <text x="425" y="335" className="text-xs fill-gray-700 font-medium" textAnchor="middle">Call Reasons (Hover for details)</text>
                
                {/* Legend - MOVED INTO BOTTOM PADDING */}
                <g transform="translate(200, 355)">
                  <rect x="0" y="0" width="20" height="12" fill="#6366f1" rx="2" />
                  <text x="30" y="9" className="text-xs fill-gray-700 font-medium">Call Volume</text>
                  
                  <line x1="120" y1="6" x2="150" y2="6" stroke="#ec4899" strokeWidth="3" strokeDasharray="3,3" />
                  <text x="160" y="9" className="text-xs fill-gray-700 font-medium">QA Score Trend</text>
                  
                  <circle cx="270" cy="6" r="4" fill="#ec4899" stroke="white" strokeWidth="1" />
                  <text x="285" y="9" className="text-xs fill-gray-700 font-medium">Individual QA Score</text>
                </g>
              </svg>
              
              {/* Removed external legend - now integrated into SVG */}
              <div className="hidden">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-indigo-600 rounded shadow-sm"></div>
                  <span className="text-sm text-gray-600 font-medium">Call Volume</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-1 bg-pink-500 rounded shadow-sm"></div>
                  <span className="text-sm text-gray-600 font-medium">QA Score Trend</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-pink-500 rounded-full shadow-sm"></div>
                  <span className="text-sm text-gray-600 font-medium">Individual QA Score</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}