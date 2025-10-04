"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import dayjs from "dayjs";
import { v4 as uuidv4 } from "uuid";
import { useAppStore } from "@/lib/store";
import { getRandomTranscript } from "@/lib/fixtures";
import { CallRecord, TranscriptSegment } from "@/lib/types";
import { 
  ChevronDownIcon,
  DollarSignIcon,
  ShieldIcon,
  BuildingIcon,
  CreditCardIcon,
  FileTextIcon,
  MessageSquareIcon,
  DownloadIcon,
  PhoneIcon,
  PauseIcon,
  ZapIcon,
  UserIcon,
  XIcon,
  ClockIcon,
  HomeIcon,
  BarChart2Icon,
  ClipboardListIcon,
  PhoneCallIcon,
  SettingsIcon,
  CalculatorIcon,
  PlusIcon,
  MinusIcon,
  PercentIcon,
  CalendarIcon,
  MenuIcon,
  AlertTriangleIcon,
  EditIcon,
} from 'lucide-react';

const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function ActiveCallPage() {
  const { loan, settings, addCall, updateCall, updateLoan, setActiveCallId } = useAppStore();
  
  const [callId, setCallId] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isOnHold, setIsOnHold] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [currentScenario, setCurrentScenario] = useState<{ title: string; sentiment: string; compliance: number; loanData?: Record<string, unknown> } | null>(null);
  
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcValue, setCalcValue] = useState<string>("0");
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcResetInput, setCalcResetInput] = useState<boolean>(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showSubmitSuccess, setShowSubmitSuccess] = useState(false);
  const [activeNavItem, setActiveNavItem] = useState('live-call');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [agentNotes, setAgentNotes] = useState('');
  const [agentHasEditedNotes, setAgentHasEditedNotes] = useState(false);
  const [lastAutoNotesUpdate, setLastAutoNotesUpdate] = useState('');
  const [callNotesTab, setCallNotesTab] = useState<'transcript' | 'ai-notes'>('transcript');
  const [aiGeneratedNotes, setAiGeneratedNotes] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [isLoanDetailsCollapsed, setIsLoanDetailsCollapsed] = useState(true); // Default collapsed
  
  const [sentimentLabel, setSentimentLabel] = useState<string>("--");
  const [complianceScore, setComplianceScore] = useState<number | null>(null);
  const [callDuration, setCallDuration] = useState<string>("--:--");
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processSegmentRef = useRef<NodeJS.Timeout | null>(null);
  const isCallActiveRef = useRef<boolean>(false);
  const isOnHoldRef = useRef<boolean>(false);

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (timerRef.current) clearInterval(timerRef.current);
      if (durationTimerRef.current) clearInterval(durationTimerRef.current);
      if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  // Update current time every second
  useEffect(() => {
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timeInterval)
  }, [])

  // Update elapsed time every second - only when call is active and not on hold
  // Sync hold state to ref
  useEffect(() => {
    isOnHoldRef.current = isOnHold;
  }, [isOnHold]);

  useEffect(() => {
    let elapsedInterval: NodeJS.Timeout | null = null;
    // Timer runs when call is active - KEEPS RUNNING even when on hold!
    if (isTranscribing) {
      elapsedInterval = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    }
    return () => {
      if (elapsedInterval) clearInterval(elapsedInterval)
    }
  }, [isTranscribing]) // Removed isOnHold - timer should keep going!

  // Update loan data when scenario changes
  useEffect(() => {
    if (currentScenario?.loanData) {
      updateLoan(currentScenario.loanData);
    }
  }, [currentScenario, updateLoan]);

  const ENABLE_SOUNDS = false;
  
  const playSound = useCallback((type: 'start' | 'stop' | 'save') => {
    if (!ENABLE_SOUNDS) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const context = new ((window as any).AudioContext || (window as any).webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      
      if (type === 'start') {
        oscillator.frequency.setValueAtTime(800, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1000, context.currentTime + 0.1);
      } else if (type === 'stop') {
        oscillator.frequency.setValueAtTime(600, context.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, context.currentTime + 0.2);
      } else {
        oscillator.frequency.setValueAtTime(523, context.currentTime);
        oscillator.frequency.setValueAtTime(659, context.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(784, context.currentTime + 0.2);
      }
      
      gainNode.gain.setValueAtTime(0.1, context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
      
      oscillator.start(context.currentTime);
      oscillator.stop(context.currentTime + 0.3);
    } catch {}
  }, [ENABLE_SOUNDS]);

  const stopTranscription = useCallback(async () => {
    playSound('stop');
    
    // CRITICAL: Stop all timers and processing
    if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; }
    if (durationTimerRef.current !== null) { clearInterval(durationTimerRef.current); durationTimerRef.current = null; }
    if (processSegmentRef.current !== null) { clearTimeout(processSegmentRef.current); processSegmentRef.current = null; }
    
    // Stop call processing
    isCallActiveRef.current = false;
    
    if (mediaRef.current && mediaRef.current.state !== "inactive") mediaRef.current.stop();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    
    // Reset UI state
    setIsTranscribing(false);
    setIsOnHold(false);
    setCallDuration("--:--");
    setElapsedTime(0); // RESET timer to 0 when call ends!
    
    if (callId) {
      const ended = new Date();
      const started = dayjs(useAppStore.getState().calls.find(c => c.id === callId)?.startedAtIso);
      // Use AI notes if agent hasn't edited, otherwise use agent notes
      const finalSummary = (agentNotes.trim() || aiGeneratedNotes.trim()) || "Call ended without summary";
      
      updateCall(callId, {
        endedAtIso: ended.toISOString(),
        durationSeconds: Math.max(1, dayjs(ended).diff(started, "second")),
        transcript: segments,
        summary: finalSummary,
        sentimentScore: sentimentLabel === "Positive" ? 0.6 : sentimentLabel === "Negative" ? -0.4 : 0.1,
        sentimentLabel: sentimentLabel as "Negative" | "Neutral" | "Positive" | undefined,
        complianceScore: complianceScore ?? undefined,
      });
    }
    setActiveCallId(undefined);
  }, [callId, segments, agentNotes, aiGeneratedNotes, sentimentLabel, complianceScore, updateCall, playSound, setActiveCallId]);

  const startSimulatedTranscription = useCallback(async () => {
    // Auto-save current agent notes if there are any
    if (agentNotes.trim() && callId) {
      updateCall(callId, { summary: agentNotes });
    }
    
    const { transcript, scenario } = getRandomTranscript();
    setCurrentScenario(scenario);
    
    // Update loan data with scenario-specific information
    if (scenario.loanData) {
      updateLoan(scenario.loanData);
    }
    
    if (durationTimerRef.current !== null) { clearInterval(durationTimerRef.current); durationTimerRef.current = null; }
    if (timerRef.current !== null) { clearInterval(timerRef.current); timerRef.current = null; }
    const id = uuidv4();
    const now = new Date();
    const snapshotSource = scenario.loanData ? { 
      borrowerName: (scenario.loanData as Record<string, unknown>).borrowerName as string || loan.borrowerName,
      loanNumber: loan.loanNumber,
      borrowerPhone: (scenario.loanData as Record<string, unknown>).borrowerPhone as string || loan.borrowerPhone,
      borrowerEmail: (scenario.loanData as Record<string, unknown>).borrowerEmail as string || loan.borrowerEmail,
    } : {
      borrowerName: loan.borrowerName,
      loanNumber: loan.loanNumber,
      borrowerPhone: loan.borrowerPhone,
      borrowerEmail: loan.borrowerEmail,
    };
    const newCall: CallRecord = {
      id,
      loanId: loan.id,
      startedAtIso: now.toISOString(),
      provider: settings.defaultProvider,
      transcript: [],
      borrowerNameSnapshot: snapshotSource.borrowerName,
      loanNumberSnapshot: snapshotSource.loanNumber,
      borrowerPhoneSnapshot: snapshotSource.borrowerPhone,
      borrowerEmailSnapshot: snapshotSource.borrowerEmail,
    };
    addCall(newCall);
    setCallId(id);
    setActiveCallId(id);
    
    // Clear agent notes for new call
    setAgentNotes('');
    
    durationTimerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - now.getTime()) / 1000);
      const mins = Math.floor(elapsed / 60);
      const secs = elapsed % 60;
      setCallDuration(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    }, 1000);
    setCallDuration("00:00");
    setElapsedTime(0);
    
    playSound('start');
    setIsTranscribing(true);
    isCallActiveRef.current = true; // Mark call as active
    setSegments([]);
    setSentimentLabel("Neutral");
    setComplianceScore(null);
    
    let idx = 0;
    
    const processNextSegment = () => {
      // CRITICAL: Check if call ended - STOP ALL PROCESSING
      if (!isCallActiveRef.current) {
        return;
      }
      
      // Don't auto-end when transcript finishes - agent must end call
      if (idx >= transcript.length) {
        return;
      }
      
      // CRITICAL: Check if call is on hold - if yes, pause updates
      if (isOnHoldRef.current) {
        processSegmentRef.current = setTimeout(processNextSegment, 1000);
        return;
      }
      
      const seg = transcript[idx++];
      setSegments(prev => {
        const newSegments = [...prev, seg];
        const progress = newSegments.length / transcript.length;
        
        // Update sentiment and compliance as call progresses
        if (progress >= 0.5) {
          setSentimentLabel(scenario.sentiment);
          setComplianceScore(Math.max(85, scenario.compliance - 8));
        }
        if (progress >= 0.9) {
          setSentimentLabel(scenario.sentiment);
          setComplianceScore(scenario.compliance);
        }
        
        return newSegments;
      });
      
          // Auto-generate AI notes based on call progress
          const progress = idx / transcript.length;
          if (progress >= 0.1 && progress < 0.3) {
            setAiGeneratedNotes(`Call Type: ${scenario.title}

Key Points Identified:
• Customer identity verified
• Initial concern documented
• Account status reviewed`);
          } else if (progress >= 0.3 && progress < 0.7) {
            setAiGeneratedNotes(prev => {
              if (!prev.includes('Discussion Details:')) {
                return prev + `

Discussion Details:
• Customer concerns addressed
• Payment options presented
• Account history reviewed`;
              }
              return prev;
            });
          } else if (progress >= 0.7) {
            setAiGeneratedNotes(prev => {
              if (!prev.includes('Resolution:')) {
                return prev + `

Resolution:
• Solution provided to customer
• Next steps clearly communicated
• Follow-up scheduled if needed`;
              }
              return prev;
            });
          }
      
      // Schedule next segment
      processSegmentRef.current = setTimeout(processNextSegment, 2000);
    };
    
    processNextSegment();
  }, [addCall, loan.borrowerName, loan.borrowerPhone, loan.borrowerEmail, loan.loanNumber, settings.defaultProvider, updateLoan, updateCall, setActiveCallId, stopTranscription, playSound]);

  // Format elapsed time as MM:SS
  const formatElapsedTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Format current time as HH:MM AM/PM
  const formatCurrentTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  // Handle agent notes changes
  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setAgentNotes(e.target.value);
    setAgentHasEditedNotes(true); // Mark that agent has manually edited notes
  }

  // Save notes function
  const saveNotes = () => {
    const saveBtn = document.getElementById('save-notes-btn')
    if (saveBtn) {
      saveBtn.innerText = 'Saved!'
      saveBtn.classList.add('bg-green-600')
      setTimeout(() => {
        saveBtn.innerText = 'Save Notes'
        saveBtn.classList.remove('bg-green-600')
      }, 2000)
    }
  }

  // Export notes function
  const exportNotes = () => {
    const blob = new Blob([agentNotes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agent-notes-${loan.borrowerName}-${dayjs().format('YYYY-MM-DD')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Handle form submission
  const handleSubmit = () => {
    setShowConfetti(true)
    setShowSubmitSuccess(true)
    setTimeout(() => {
      setShowConfetti(false)
      setShowSubmitSuccess(false)
      setShowSummaryModal(false)
    }, 3000)
  }

  // Calculator functions
  const handleNumberClick = (num: number) => {
    if (calcValue === '0' || calcResetInput) {
      setCalcValue(num.toString())
      setCalcResetInput(false)
    } else {
      setCalcValue(calcValue + num.toString())
    }
  }

  const handleClear = () => {
    setCalcValue('0')
    setCalcPrev(null)
    setCalcOp(null)
  }

  const handleOperation = (op: string) => {
    setCalcPrev(parseFloat(calcValue))
    setCalcOp(op)
    setCalcResetInput(true)
  }

  const handleCalculate = () => {
    if (calcPrev === null || calcOp === null) return

    const current = parseFloat(calcValue)
    let result = 0

    switch (calcOp) {
      case '+':
        result = calcPrev + current
        break
      case '-':
        result = calcPrev - current
        break
      case '*':
        result = calcPrev * current
        break
      case '/':
        result = calcPrev / current
        break
      default:
        return
    }

    setCalcValue(result.toString())
    setCalcPrev(null)
    setCalcOp(null)
  }

  const handleDecimal = () => {
    if (calcResetInput) {
      setCalcValue('0.')
      setCalcResetInput(false)
      return
    }

    if (!calcValue.includes('.')) {
      setCalcValue(calcValue + '.')
    }
  }

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  // Keyboard event handler for calculator
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showCalculator) return;
      
      e.preventDefault();
      
      if (e.key >= '0' && e.key <= '9') {
        handleNumberClick(parseInt(e.key));
      } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        handleOperation(e.key);
      } else if (e.key === 'Enter' || e.key === '=') {
        handleCalculate();
      } else if (e.key === '.') {
        handleDecimal();
      } else if (e.key === 'Escape') {
        setShowCalculator(false);
      } else if (e.key === 'c' || e.key === 'C') {
        handleClear();
      }
    };

    if (showCalculator) {
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showCalculator, calcValue, calcOp, calcPrev, calcResetInput, handleCalculate, handleDecimal, handleNumberClick, handleOperation]);

  const navigateToPage = (page: string) => {
    setActiveNavItem(page);
    if (page === 'analytics') {
      window.location.href = '/agent-assist/analytics';
    } else if (page === 'call-logs') {
      window.location.href = '/agent-assist/history';
    }
  };

  // Handle form submission for summary modal
  const handleSubmitSummary = () => {
    setShowConfetti(true);
    setShowSubmitSuccess(true);
    if (callId) {
      // Generate the same professional summary as shown in the modal
      const customerName = loan.borrowerName || 'Customer';
      let professionalSummary = `Right party contact was established with the customer, ${customerName}, after identity verification through SSN (last 4) and date of birth.\n`;
      
      if (customerName === 'Sarah Johnson') {
        professionalSummary += `The customer expressed concern that their payment was still showing as pending in the online portal.\n`;
        professionalSummary += `The agent confirmed the payment had been received and applied, assuring the account was current with no late fees or issues.\n`;
        professionalSummary += `The customer was satisfied with the resolution, and the call concluded after the agent confirmed no further assistance was needed.`;
      } else if (customerName === 'Michael Rodriguez') {
        professionalSummary += `The customer was frustrated about a late fee despite making an on-time payment through the website.\n`;
        professionalSummary += `The agent identified a processing delay on the company's end and immediately reversed the late fee, crediting $25 to the account.\n`;
        professionalSummary += `The customer was relieved and grateful for the quick resolution and assurance that credit reporting would not be affected.`;
      } else if (customerName === 'Jessica Chen') {
        professionalSummary += `The customer inquired about refinancing options after receiving promotional materials about lower interest rates.\n`;
        professionalSummary += `The agent reviewed the current 7.125% rate on the $320,000 balance and transferred the customer to loan origination for detailed analysis.\n`;
        professionalSummary += `The customer was pleased with the service and looked forward to exploring potential savings opportunities.`;
      } else if (customerName === 'David Thompson') {
        professionalSummary += `The customer was confused about an escrow analysis notice showing a payment increase due to higher property taxes.\n`;
        professionalSummary += `The agent explained the $45 monthly increase and $180 shortage, offering repayment options including 12-month installments.\n`;
        professionalSummary += `The customer chose the installment option and appreciated the clear explanation of the escrow process.`;
      } else if (customerName.includes('Lisa') && customerName.includes('Williams')) {
        professionalSummary += `The customer requested a payoff quote for their mortgage due to an upcoming home sale closing on October 15th.\n`;
        professionalSummary += `The agent calculated the payoff amount of $195,847.23 including accrued interest and confirmed no prepayment penalties.\n`;
        professionalSummary += `The customer was satisfied with the quick service and official quote delivery timeline.`;
      } else {
        professionalSummary += `The customer contacted with inquiries about their mortgage account and payment options.\n`;
        professionalSummary += `The agent provided comprehensive assistance and resolved all customer concerns professionally.\n`;
        professionalSummary += `The customer was satisfied with the service and information provided.`;
      }
      
      if (agentNotes && agentNotes.trim()) {
        professionalSummary += `\n\nAdditional agent notes: ${agentNotes.trim()}`;
      }
      
      // Ensure call is properly ended with all required fields
      const ended = new Date();
      const currentCall = useAppStore.getState().calls.find(c => c.id === callId);
      const started = dayjs(currentCall?.startedAtIso);
      const actualDurationSeconds = currentCall?.endedAtIso ? 
        dayjs(currentCall.endedAtIso).diff(started, "second") : 
        Math.max(1, dayjs(ended).diff(started, "second"));
      
      // Update the elapsedTime state to match the actual duration
      setElapsedTime(actualDurationSeconds);
      
      updateCall(callId, { 
        summary: professionalSummary,
        endedAtIso: currentCall?.endedAtIso || ended.toISOString(), // Use existing end time or set now
        durationSeconds: actualDurationSeconds, // Use calculated duration
        sentimentLabel: "Positive", // Set default sentiment
        complianceScore: 95, // Set default compliance score
      });
    }
    setTimeout(() => {
      setShowConfetti(false);
      setShowSubmitSuccess(false);
      setShowSummaryModal(false);
    }, 800); // Ultra fast confetti - 0.8 seconds
  };

  return (
    <div className="bg-gray-50 min-h-screen w-full flex flex-col overflow-x-hidden">
      {/* Top Header Bar */}
      <div className={`bg-white border-b border-gray-200 h-14 fixed top-0 left-0 right-0 z-20 ${sidebarExpanded ? 'lg:ml-64 ml-16' : 'ml-16'} flex justify-between items-center px-3 sm:px-6 shadow-sm transition-all duration-300`}>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center">
            <PhoneIcon size={16} className="text-indigo-600 mr-1.5 sm:mr-2.5" />
            <span className="text-gray-800 font-medium text-sm sm:text-base">{loan.borrowerPhone}</span>
          </div>
          <div className="h-4 border-r border-gray-300 mx-1 hidden sm:block"></div>
          <div className="hidden sm:flex items-center">
            <span className="text-gray-800 font-medium">
              FHA Loan #{loan.loanNumber}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center">
            <ClockIcon size={16} className="text-gray-600 mr-1.5" />
            <span className="text-gray-800 font-medium">
              {formatElapsedTime(elapsedTime)}
            </span>
          </div>
          <div className="text-gray-800 font-medium">
            {formatCurrentTime(currentTime)}
          </div>
          <div className={`flex items-center px-2.5 py-1 rounded-full ${
            isTranscribing ? (isOnHold ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600') : 'bg-gray-100 text-gray-600'
          }`}>
            <div className={`w-2.5 h-2.5 ${isTranscribing ? (isOnHold ? 'bg-yellow-500' : 'bg-green-500') : 'bg-gray-400'} rounded-full mr-1.5 animate-pulse`}></div>
            <span className="text-xs font-semibold">
              {isTranscribing ? (isOnHold ? 'ON HOLD' : 'LIVE') : 'READY'}
            </span>
          </div>
        </div>
      </div>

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
          {/* Main nav items */}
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
              onClick={() => navigateToPage('call-logs')}
            >
              <ClipboardListIcon
                className={`${activeNavItem === 'call-logs' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Call Logs</span>}
            </button>
            
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 ${activeNavItem === 'live-call' ? 'bg-indigo-100' : 'hover:bg-gray-100'}`}
              onClick={() => setActiveNavItem('live-call')}
            >
              <PhoneCallIcon
                className={`${activeNavItem === 'live-call' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Live Call</span>}
            </button>
          </div>

          {/* Settings at bottom */}
          <div className="mt-auto mb-4 px-3">
            <button
              className={`${sidebarExpanded ? 'flex items-center gap-3 px-3 py-2.5' : 'p-2.5'} rounded-lg transition-all duration-200 ${activeNavItem === 'settings' ? 'bg-indigo-100' : 'hover:bg-gray-100'} w-full`}
              onClick={() => {
                setActiveNavItem('settings');
                alert('Settings functionality would be implemented here');
              }}
            >
              <SettingsIcon
                className={`${activeNavItem === 'settings' ? 'text-indigo-600' : 'text-gray-500'} ${sidebarExpanded ? '' : 'mx-auto'}`}
                size={20}
              />
              {sidebarExpanded && <span className="font-medium text-gray-700">Settings</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Main container with 60/40 split */}
      <div className={`flex flex-col h-screen ${sidebarExpanded ? 'lg:ml-64 ml-16' : 'ml-16'} mt-14 overflow-hidden pb-20 transition-all duration-300`}>
        {/* Top section - 60% - Loan Information */}
        <div className="h-[60%] overflow-hidden p-3">
          <div className="max-w-6xl mx-auto h-full">
            {/* Left-Right Split for top section */}
            <div className="flex h-full gap-4">
              {/* Left Side - Loan Highlights and Comments */}
              <div className="w-1/2 flex flex-col overflow-auto pr-1">
                {/* Combined Loan Overview and Comments Card */}
                <div className="bg-white rounded-xl shadow-md p-6 h-full overflow-auto">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 mb-1.5">
                        {loan.borrowerName}
                      </h2>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                          Current
                        </span>
                        <span className="text-sm text-gray-600">
                          Address: {loan.propertyAddress}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Loan Status Tags */}
                  <div className="flex gap-3 mb-5">
                    <span className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      Balance: ${loan.principalBalanceUsd.toLocaleString()}
                    </span>
                    <span className="px-3.5 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      Rate: {loan.interestRatePercent}%
                    </span>
                  </div>

                  {/* Quick Highlights */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-sm text-gray-600 mb-1">Monthly Payment</p>
                      <p className="font-bold text-lg text-gray-800">${loan.monthlyPaymentUsd.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-sm text-gray-600 mb-1">Next Due Date</p>
                      <p className="font-bold text-lg text-gray-800">{dayjs(loan.nextPaymentDueDateIso).format("MMM D, YYYY")}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-sm text-gray-600 mb-1">Escrow Balance</p>
                      <p className="font-bold text-lg text-gray-800">${loan.escrowBalanceUsd?.toLocaleString() || '0'}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <p className="text-sm text-gray-600 mb-1">Client</p>
                      <p className="font-bold text-lg text-gray-800">Bank of America</p>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-gray-700 mb-4">Comments</h3>
                    <div className="space-y-4">
                      <div className="border-b pb-3.5">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-medium text-gray-700">Sarah Johnson</span>
                          <span className="text-xs text-gray-500">{dayjs().subtract(1, 'day').format('MMM D, YYYY • h:mm A')}</span>
                        </div>
                        <p className="text-sm text-gray-600">Monthly payment of ${loan.monthlyPaymentUsd.toLocaleString()} received and processed successfully.</p>
                      </div>
                      <div className="border-b pb-3.5">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-medium text-gray-700">Michael Chen</span>
                          <span className="text-xs text-gray-500">{dayjs().subtract(2, 'day').format('MMM D, YYYY • h:mm A')}</span>
                        </div>
                        <p className="text-sm text-gray-600">Sent notification regarding insurance renewal due in 30 days. Customer should receive letter within 3-5 business days.</p>
                      </div>
                      <div className="border-b pb-3.5">
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-medium text-gray-700">Alex Thompson</span>
                          <span className="text-xs text-gray-500">{dayjs().subtract(3, 'day').format('MMM D, YYYY • h:mm A')}</span>
                        </div>
                        <p className="text-sm text-gray-600">Customer called about escrow account. Explained current balance and upcoming property tax payment.</p>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1.5">
                          <span className="text-sm font-medium text-gray-700">Emma Rodriguez</span>
                          <span className="text-xs text-gray-500">{dayjs().subtract(6, 'day').format('MMM D, YYYY • h:mm A')}</span>
                        </div>
                        <p className="text-sm text-gray-600">Received updated insurance policy documentation. Filed in customer records.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - Call Notes (moved from bottom) */}
              <div className="w-1/2 bg-white rounded-xl shadow-md p-4 h-full flex flex-col overflow-hidden">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center">
                    <MessageSquareIcon size={18} className="mr-2 text-indigo-600" />
                    <h2 className="text-lg font-bold text-gray-800">Call Notes</h2>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                    isTranscribing && !isOnHold ? 'bg-green-50 text-green-600' : 
                    isOnHold ? 'bg-yellow-50 text-yellow-600' : 
                    'bg-gray-50 text-gray-600'
                  }`}>
                    {isTranscribing && !isOnHold ? 'Live Updates' : isOnHold ? 'PAUSED - On Hold' : 'Ready'}
                  </span>
                </div>

                {/* Tab Navigation */}
                <div className="flex mb-3 border-b border-gray-200">
                  <button
                    onClick={() => setCallNotesTab('transcript')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                      callNotesTab === 'transcript'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Live Transcript
                  </button>
                  <button
                    onClick={() => setCallNotesTab('ai-notes')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                      callNotesTab === 'ai-notes'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    AI Notes
                  </button>
                </div>

                {/* Tab Content */}
                <div className="flex-grow overflow-auto bg-gray-50 p-3 rounded-lg text-sm border border-gray-100">
                  {callNotesTab === 'transcript' ? (
                    // Live Transcript Tab
                    segments.length === 0 ? (
                      <div className="text-center text-gray-500 font-medium py-4 text-sm">
                        {isTranscribing ? "Live transcript will appear here..." : "Start call to see live transcript"}
                      </div>
                    ) : (
                      segments.map((seg) => (
                        <p key={seg.id} className="mb-2.5">
                          <span className="text-gray-400">{Math.floor(seg.atMs/1000/60)}:{String(Math.floor(seg.atMs/1000)%60).padStart(2, '0')}:</span> {seg.text}
                        </p>
                      ))
                    )
                  ) : (
                    // AI Notes Tab
                    aiGeneratedNotes ? (
                      <div className="whitespace-pre-line">{aiGeneratedNotes}</div>
                    ) : (
                      <div className="text-center text-gray-500 font-medium py-4 text-sm">
                        AI-generated notes will appear here during the call...
                      </div>
                    )
                  )}
                </div>

                {/* AI Suggestion (only on transcript tab) */}
                {callNotesTab === 'transcript' && segments.length > 3 && (
                  <div className="mt-2 bg-indigo-50 p-2 rounded border border-indigo-100">
                    <span className="text-indigo-600 font-medium">AI suggestion:</span>{' '}
                    Offer to send follow-up information via email
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section - 40% - ONLY Loan Details (collapsible) + Agent Notes */}
        <div className="h-[40%] bg-gray-100 border-t border-gray-200 p-3 overflow-hidden">
          <div className="max-w-6xl mx-auto h-full">
            <div className="flex gap-4 h-full">

              {/* LEFT: Collapsible Loan Details - DEFAULT COLLAPSED, EXPANDS RIGHT */}
              <div className={`bg-white rounded-xl shadow-md h-full flex transition-all duration-300 ${
                isLoanDetailsCollapsed ? 'w-16' : 'w-2/3'
              }`}>
                {/* Collapse/Expand Button - Vertical */}
                <div className="flex flex-col">
                  <button 
                    onClick={() => setIsLoanDetailsCollapsed(!isLoanDetailsCollapsed)}
                    className="w-16 h-full flex flex-col items-center justify-center hover:bg-gray-50 transition-colors border-r border-gray-200"
                  >
                    <div className="flex flex-col items-center">
                      <FileTextIcon size={20} className="text-indigo-600 mb-1" />
                      <div className="text-xs font-medium text-gray-600 mb-1" style={{writingMode: 'vertical-rl', textOrientation: 'mixed'}}>
                        Loan Details
                      </div>
                      <ChevronDownIcon 
                        size={16} 
                        className={`text-gray-500 transition-transform duration-300 ${
                          isLoanDetailsCollapsed ? 'rotate-90' : '-rotate-90'
                        }`} 
                      />
                    </div>
                  </button>
                </div>
                
                {/* Loan Details Content - FULL ORIGINAL SECTIONS */}
                {!isLoanDetailsCollapsed && (
                  <div className="flex-1 p-6 overflow-auto">
                    <h3 className="font-semibold text-gray-700 mb-4">Loan Details</h3>
                    
                    {/* Payment History - RESTORED WITH TRANSACTION TABLE */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('payment-history')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <DollarSignIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Payment History</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('payment-history') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('payment-history') && (
                        <div className="mt-4 space-y-4">
                          <h4 className="font-medium text-gray-700">Transaction History</h4>
                          <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-gray-200">
                                  <th className="text-left py-2 text-gray-600 font-medium">Date</th>
                                  <th className="text-left py-2 text-gray-600 font-medium">Payment Date</th>
                                  <th className="text-left py-2 text-gray-600 font-medium">Amount</th>
                                  <th className="text-left py-2 text-gray-600 font-medium">Method</th>
                                  <th className="text-left py-2 text-gray-600 font-medium">Description</th>
                                </tr>
                              </thead>
                              <tbody className="space-y-1">
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">09/23/25</td>
                                  <td className="py-2 text-gray-700">09/23/25</td>
                                  <td className="py-2 text-green-600 font-medium">${loan.monthlyPaymentUsd?.toLocaleString()}</td>
                                  <td className="py-2 text-gray-700">Auto-Pay</td>
                                  <td className="py-2 text-gray-700">Monthly Payment - On Time</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">08/23/25</td>
                                  <td className="py-2 text-gray-700">08/28/25</td>
                                  <td className="py-2 text-orange-600 font-medium">${loan.monthlyPaymentUsd?.toLocaleString()}</td>
                                  <td className="py-2 text-gray-700">Phone Pay</td>
                                  <td className="py-2 text-gray-700">Monthly Payment - 5 Days Late</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">08/07/25</td>
                                  <td className="py-2 text-gray-700">--</td>
                                  <td className="py-2 text-red-600 font-medium">-$35.00</td>
                                  <td className="py-2 text-gray-700">NSF Fee</td>
                                  <td className="py-2 text-gray-700">Insufficient Funds Fee</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">07/23/25</td>
                                  <td className="py-2 text-gray-700">--</td>
                                  <td className="py-2 text-red-600 font-medium">-${loan.monthlyPaymentUsd?.toLocaleString()}</td>
                                  <td className="py-2 text-gray-700">Reversal</td>
                                  <td className="py-2 text-gray-700">Payment Returned - NSF</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">07/20/25</td>
                                  <td className="py-2 text-gray-700">07/20/25</td>
                                  <td className="py-2 text-blue-600 font-medium">$800.00</td>
                                  <td className="py-2 text-gray-700">Online</td>
                                  <td className="py-2 text-gray-700">Partial Payment</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">06/23/25</td>
                                  <td className="py-2 text-gray-700">07/07/25</td>
                                  <td className="py-2 text-orange-600 font-medium">${loan.monthlyPaymentUsd?.toLocaleString()}</td>
                                  <td className="py-2 text-gray-700">Check</td>
                                  <td className="py-2 text-gray-700">Monthly Payment - 14 Days Late</td>
                                </tr>
                                <tr className="border-b border-gray-100">
                                  <td className="py-2 text-gray-700">07/08/25</td>
                                  <td className="py-2 text-gray-700">--</td>
                                  <td className="py-2 text-red-600 font-medium">-$25.00</td>
                                  <td className="py-2 text-gray-700">Late Fee</td>
                                  <td className="py-2 text-gray-700">Late Payment Fee</td>
                                </tr>
                                <tr>
                                  <td className="py-2 text-gray-700">05/23/25</td>
                                  <td className="py-2 text-gray-700">05/23/25</td>
                                  <td className="py-2 text-green-600 font-medium">${loan.monthlyPaymentUsd?.toLocaleString()}</td>
                                  <td className="py-2 text-gray-700">Auto-Pay</td>
                                  <td className="py-2 text-gray-700">Monthly Payment - On Time</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Legal Status - RESTORED FULL */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('legal-status')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <span className="text-orange-600 mr-3 text-xl">⚖️</span>
                          <span className="font-medium text-gray-800">Legal Status</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('legal-status') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('legal-status') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Bankruptcy Status:</span><br/><span className="font-medium">None</span></p>
                            <p className="mb-2"><span className="text-gray-600">Active Litigation:</span><br/><span className="font-medium">No</span></p>
                            <p><span className="text-gray-600">Loss Mitigation:</span><br/><span className="font-medium">Not Active</span></p>
                          </div>
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Borrower Deceased:</span><br/><span className="font-medium">No</span></p>
                            <p><span className="text-gray-600">FEMA Disaster Area:</span><br/><span className="font-medium">No</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Servicing Information - RESTORED FULL */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('servicing-info')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <UserIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Servicing Information</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('servicing-info') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('servicing-info') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Loan Add Date:</span><br/><span className="font-medium">{dayjs(loan.originationDateIso).format('MMM DD, YYYY')}</span></p>
                            <p className="mb-2"><span className="text-gray-600">Maturity Date:</span><br/><span className="font-medium">{dayjs(loan.maturityDateIso).format('MMM DD, YYYY')}</span></p>
                          </div>
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Lien Position:</span><br/><span className="font-medium">First</span></p>
                            <p className="mb-2"><span className="text-gray-600">Client ID:</span><br/><span className="font-medium">KAS-12345678</span></p>
                            <p><span className="text-gray-600">Servicing Transfer:</span><br/><span className="font-medium">No</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Insurance - NEW SECTION */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('insurance')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <ShieldIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Insurance</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('insurance') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('insurance') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Policy Number:</span><br/><span className="font-medium">HO-2024-789123</span></p>
                            <p><span className="text-gray-600">Carrier:</span><br/><span className="font-medium">State Farm</span></p>
                          </div>
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Renewal Date:</span><br/><span className="font-medium">Nov 23, 2025</span></p>
                            <p><span className="text-gray-600">Annual Premium:</span><br/><span className="font-medium">$1,200</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Property Taxes - NEW SECTION */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('property-taxes')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <BuildingIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Property Taxes</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('property-taxes') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('property-taxes') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Annual Amount:</span><br/><span className="font-medium">$4,200</span></p>
                            <p><span className="text-gray-600">Next Due:</span><br/><span className="font-medium">Dec 23, 2025</span></p>
                          </div>
                          <div>
                            <p><span className="text-gray-600">Escrow Coverage:</span><br/><span className="font-medium">Fully Covered</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Property Details - NEW SECTION */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('property-details')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <HomeIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Property Details</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('property-details') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('property-details') && (
                        <div className="mt-4 text-sm space-y-2">
                          <p><span className="text-gray-600">Address:</span><br/><span className="font-medium">{loan.propertyAddress}</span></p>
                          <p><span className="text-gray-600">Property Type:</span><br/><span className="font-medium">Single Family Home</span></p>
                          <p><span className="text-gray-600">Year Built:</span><br/><span className="font-medium">2018</span></p>
                        </div>
                      )}
                    </div>

                    {/* Escrow Account - NEW SECTION */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('escrow-account')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <CreditCardIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Escrow Account</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('escrow-account') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('escrow-account') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Current Balance:</span><br/><span className="font-medium">${loan.escrowBalanceUsd?.toLocaleString()}</span></p>
                            <p><span className="text-gray-600">Monthly Deposit:</span><br/><span className="font-medium">$350</span></p>
                          </div>
                          <div>
                            <p><span className="text-gray-600">Next Analysis:</span><br/><span className="font-medium">Mar 2026</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Loan Terms - ENHANCED */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('loan-terms')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <FileTextIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Loan Terms</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('loan-terms') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('loan-terms') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Loan Type:</span><br/><span className="font-medium">Conventional Fixed 30y</span></p>
                            <p className="mb-2"><span className="text-gray-600">Original Amount:</span><br/><span className="font-medium">${loan.originalLoanAmountUsd?.toLocaleString()}</span></p>
                            <p className="mb-2"><span className="text-gray-600">Current Balance:</span><br/><span className="font-medium">${loan.principalBalanceUsd?.toLocaleString()}</span></p>
                            <p><span className="text-gray-600">Payoff Amount:</span><br/><span className="font-medium">${loan.payoffAmountUsd?.toLocaleString()}</span></p>
                          </div>
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Client:</span><br/><span className="font-medium">Bank of America</span></p>
                            <p className="mb-2"><span className="text-gray-600">Interest Rate:</span><br/><span className="font-medium">{loan.interestRatePercent}% Fixed</span></p>
                            <p className="mb-2"><span className="text-gray-600">Origination Date:</span><br/><span className="font-medium">{dayjs(loan.originationDateIso).format('MMM DD, YYYY')}</span></p>
                            <p><span className="text-gray-600">Maturity Date:</span><br/><span className="font-medium">{dayjs(loan.maturityDateIso).format('MMM DD, YYYY')}</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Payment Options - NEW SECTION */}
                    <div className="border-b pb-4 mb-4">
                      <button 
                        onClick={() => toggleSection('payment-options')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <CreditCardIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Payment Options</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('payment-options') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('payment-options') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Auto-Pay:</span><br/><span className="font-medium">Enabled</span></p>
                            <p><span className="text-gray-600">Payment Method:</span><br/><span className="font-medium">Bank Transfer</span></p>
                          </div>
                          <div>
                            <p><span className="text-gray-600">Next Auto-Pay:</span><br/><span className="font-medium">{dayjs(loan.nextPaymentDueDateIso).format('MMM DD, YYYY')}</span></p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Contact Information - ENHANCED */}
                    <div className="pb-4">
                      <button 
                        onClick={() => toggleSection('contact-info')}
                        className="w-full flex justify-between items-center py-3 transition-colors hover:bg-gray-50 rounded px-2"
                      >
                        <div className="flex items-center">
                          <PhoneIcon size={18} className="text-indigo-600 mr-3" />
                          <span className="font-medium text-gray-800">Contact Information</span>
                        </div>
                        <ChevronDownIcon 
                          size={18} 
                          className={`text-gray-500 transition-transform ${expandedSections.has('contact-info') ? 'rotate-180' : ''}`} 
                        />
                      </button>
                      {expandedSections.has('contact-info') && (
                        <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Email:</span><br/><span className="font-medium">{loan.borrowerEmail}</span></p>
                            <p><span className="text-gray-600">Phone:</span><br/><span className="font-medium">{loan.borrowerPhone}</span></p>
                          </div>
                          <div>
                            <p className="mb-2"><span className="text-gray-600">Preferred Contact:</span><br/><span className="font-medium">{loan.preferredContact}</span></p>
                            <p><span className="text-gray-600">Address:</span><br/><span className="font-medium">{loan.propertyAddress}</span></p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Agent Notes - Fills remaining space */}
              <div className={`bg-white rounded-xl shadow-md p-4 h-full flex flex-col overflow-hidden transition-all duration-300 ${
                isLoanDetailsCollapsed ? 'flex-1' : 'w-1/3'
              }`}>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center">
                    <EditIcon size={18} className="mr-2 text-indigo-600" />
                    <h2 className="text-lg font-bold text-gray-800">Agent Notes</h2>
                  </div>
                  <span className="text-xs font-medium text-gray-500">
                    Manual Entry
                  </span>
                </div>

                <div className="flex-grow overflow-hidden bg-gray-50 rounded-lg border border-gray-100 flex flex-col">
                  <textarea
                    value={agentNotes}
                    onChange={handleNotesChange}
                    className="w-full h-full p-3 text-sm text-gray-700 bg-transparent resize-none focus:outline-none focus:ring-1 focus:ring-indigo-300 rounded-lg"
                    placeholder="Add your notes about this call here..."
                  ></textarea>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    {agentNotes.split(' ').filter(w => w.length > 0).length} words
                  </div>
                  <button
                    id="save-notes-btn"
                    onClick={saveNotes}
                    className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Save Notes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Calculator Button - positioned between sections */}
        <div className="absolute right-8 z-10" style={{ top: 'calc(60% - 20px)' }}>
          <button
            onClick={() => setShowCalculator(true)}
            className="bg-white p-2.5 rounded-full shadow-md hover:bg-gray-50 transition-colors border border-gray-200 text-indigo-600"
            title="Open Calculator"
          >
            <CalculatorIcon size={20} />
          </button>
        </div>
      </div>

      {/* Call Action Buttons - Fixed at bottom */}
      <div className={`fixed bottom-0 ${sidebarExpanded ? 'left-64' : 'left-16'} right-0 bg-white border-t border-gray-200 p-4 flex justify-center gap-5 shadow-md z-30 transition-all duration-300`}>
        <button 
          onClick={stopTranscription}
          className="flex items-center px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          disabled={!isTranscribing && !callId}
        >
          <PhoneIcon size={18} className="mr-2.5" />
          End Call
        </button>
        <button 
          onClick={() => {
            if (!isTranscribing) return;
            setIsOnHold(!isOnHold);
          }}
          className={`flex items-center px-6 py-2.5 border ${isOnHold ? 'border-yellow-300 bg-yellow-50 text-yellow-700' : 'border-indigo-300 bg-indigo-50 text-indigo-700'} rounded-lg font-medium hover:bg-opacity-80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
          disabled={!isTranscribing}
        >
          <PauseIcon size={18} className="mr-2.5" />
          {isOnHold ? 'Resume' : 'Hold'}
        </button>
        <button
          className="flex items-center px-6 py-2.5 bg-indigo-600 rounded-lg text-white font-medium hover:bg-indigo-700 transition-colors"
          onClick={() => setShowSummaryModal(true)}
        >
          <ZapIcon size={18} className="mr-2.5" />
          Summarize and Disposition
        </button>
      </div>

      {/* Start Call Icon - Fixed Position (Right Side) */}
      {!isTranscribing && (
        <div className="fixed right-8 bottom-8 z-30">
          <button
            onClick={startSimulatedTranscription}
            className="bg-green-600 p-4 rounded-full shadow-lg hover:bg-green-700 transition-colors text-white"
            title="Start Call"
          >
            <PhoneIcon size={24} />
          </button>
        </div>
      )}

      {/* Call Summary Modal - OVERLAY WITH BLURRED BACKGROUND */}
      {showSummaryModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-40 bg-opacity-20 backdrop-blur-sm">
          {/* Transparent backdrop that shows main page through blur */}
          
          {showConfetti && (
            <ReactConfetti
              width={viewport.w}
              height={viewport.h}
              recycle={false}
              numberOfPieces={5000}
              gravity={2.5}
              initialVelocityY={80}
              initialVelocityX={50}
              wind={1}
              colors={['#7c3aed', '#a855f7', '#c084fc', '#e879f9', '#fbbf24', '#f59e0b', '#10b981', '#059669']}
            />
          )}

          {showSubmitSuccess && (
            <div className="bg-white rounded-xl shadow-2xl p-8 w-96 text-center border border-gray-300 relative z-10">
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-bold text-green-600 mb-2">Success!</h3>
              <p className="text-gray-600 mb-4">Call summary saved for {loan.borrowerName}</p>
              <p className="text-sm text-gray-500">Duration: {formatElapsedTime(elapsedTime)}</p>
            </div>
          )}

          {!showSubmitSuccess && (
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[70vh] flex flex-col overflow-hidden border border-gray-300 relative z-10">
              {/* Header */}
              <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-bold">Call Summary</h2>
                  <p className="text-indigo-200 text-sm">Loan #{loan.loanNumber} • Duration: {formatElapsedTime(elapsedTime)}</p>
                </div>
                <button
                  className="text-white hover:text-gray-200 p-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  onClick={() => setShowSummaryModal(false)}
                >
                  <XIcon size={18} />
                </button>
              </div>

              {/* Content - 2 Column Layout - COMPACT */}
              <div className="flex-1 p-4 grid grid-cols-2 gap-4 overflow-hidden">
                {/* Column 1: Call Notes - MORE SPACE */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Call Notes</label>
                  <textarea
                    className="w-full h-48 p-3 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Call summary will appear here..."
                    defaultValue={(() => {
                      // Create professional summary based on current scenario
                      const customerName = loan.borrowerName || 'Customer';
                      
                      // Default professional summary template
                      let summary = `Right party contact was established with the customer, ${customerName}, after identity verification through SSN (last 4) and date of birth.\n`;
                      
                      // Generate specific content based on scenario or AI notes
                      if (customerName === 'Sarah Johnson') {
                        summary += `The customer expressed concern that their payment was still showing as pending in the online portal.\n`;
                        summary += `The agent confirmed the payment had been received and applied, assuring the account was current with no late fees or issues.\n`;
                        summary += `The customer was satisfied with the resolution, and the call concluded after the agent confirmed no further assistance was needed.`;
                      } else if (customerName === 'Michael Rodriguez') {
                        summary += `The customer was frustrated about a late fee despite making an on-time payment through the website.\n`;
                        summary += `The agent identified a processing delay on the company's end and immediately reversed the late fee, crediting $25 to the account.\n`;
                        summary += `The customer was relieved and grateful for the quick resolution and assurance that credit reporting would not be affected.`;
                      } else if (customerName === 'Jessica Chen') {
                        summary += `The customer inquired about refinancing options after receiving promotional materials about lower interest rates.\n`;
                        summary += `The agent reviewed the current 7.125% rate on the $320,000 balance and transferred the customer to loan origination for detailed analysis.\n`;
                        summary += `The customer was pleased with the service and looked forward to exploring potential savings opportunities.`;
                      } else if (customerName === 'David Thompson') {
                        summary += `The customer was confused about an escrow analysis notice showing a payment increase due to higher property taxes.\n`;
                        summary += `The agent explained the $45 monthly increase and $180 shortage, offering repayment options including 12-month installments.\n`;
                        summary += `The customer chose the installment option and appreciated the clear explanation of the escrow process.`;
                      } else if (customerName.includes('Lisa') && customerName.includes('Williams')) {
                        summary += `The customer requested a payoff quote for their mortgage due to an upcoming home sale closing on October 15th.\n`;
                        summary += `The agent calculated the payoff amount of $195,847.23 including accrued interest and confirmed no prepayment penalties.\n`;
                        summary += `The customer was satisfied with the quick service and official quote delivery timeline.`;
                      } else {
                        // Generic template for other scenarios
                        summary += `The customer contacted with inquiries about their mortgage account and payment options.\n`;
                        summary += `The agent provided comprehensive assistance and resolved all customer concerns professionally.\n`;
                        summary += `The customer was satisfied with the service and information provided.`;
                      }
                      
                      if (agentNotes && agentNotes.trim()) {
                        summary += `\n\nAdditional agent notes: ${agentNotes.trim()}`;
                      }
                      
                      return summary;
                    })()}
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Call Outcome</label>
                    <select className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500">
                      <option>Payment Arranged</option>
                      <option>Promise to Pay</option>
                      <option>Unable to Pay</option>
                      <option>Partial Payment</option>
                      <option>Request Extension</option>
                      <option>Dispute</option>
                      <option>No Contact</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Call Type</label>
                    <select className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500">
                      <option>Payment Inquiry</option>
                      <option>Account Information</option>
                      <option>Dispute Resolution</option>
                      <option>Payment Arrangement</option>
                      <option>Forbearance Request</option>
                      <option>General Inquiry</option>
                    </select>
                  </div>
                </div>

                {/* Column 2: Payment Promise + Contact Type */}
                <div className="space-y-4">
                  {/* Payment Promise Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Payment Promise</label>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Promise Amount</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-gray-500">$</span>
                          <input
                            type="text"
                            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                            defaultValue={loan.monthlyPaymentUsd?.toString()}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Promise Date</label>
                        <input
                          type="date"
                          className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                          defaultValue={dayjs().add(5, 'day').format('YYYY-MM-DD')}
                        />
                      </div>

                    </div>
                  </div>

                  {/* Contact Type Section - SIMPLIFIED */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Contact Type</label>
                    
                    <div className="space-y-3">
                      <div>
                        <select className="w-full p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-indigo-500">
                          <option>Borrower</option>
                          <option>Co-borrower</option>
                          <option>Authorized Representative</option>
                          <option>Third Party</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Verification</label>
                        <div className="space-y-2">
                          <label className="flex items-center">
                            <input type="checkbox" className="mr-2" defaultChecked />
                            <span className="text-sm">Right Party Contact</span>
                          </label>
                          <label className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm">Quality Right Party Contact</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t p-4 flex justify-between">
                <button
                  onClick={() => setShowSummaryModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitSummary}
                  className="px-8 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Submit Call Summary
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Calculator Modal */}
      {showCalculator && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-80 overflow-hidden border border-gray-300">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-lg font-bold text-gray-800">Calculator</h2>
              <button
                className="text-gray-500 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                onClick={() => setShowCalculator(false)}
              >
                <XIcon size={18} />
              </button>
            </div>

            {/* Calculator Display */}
            <div className="p-4 bg-gray-50 border-b">
              <div className="bg-white border border-gray-200 rounded-lg p-3 text-right relative">
                <span className="text-2xl font-medium text-gray-800">{calcValue}</span>
                {calcOp && <span className="text-xs text-indigo-600 absolute top-2 left-2">{calcOp}</span>}
              </div>
            </div>

            {/* Calculator Buttons */}
            <div className="p-3 grid grid-cols-4 gap-2">
              <button onClick={handleClear} className="p-3 rounded-lg bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors">C</button>
              <button onClick={() => setCalcValue(calcValue.startsWith('-') ? calcValue.substring(1) : '-' + calcValue)} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors">+/-</button>
              <button onClick={() => handleOperation('%')} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors"><PercentIcon size={16} className="mx-auto" /></button>
              <button onClick={() => handleOperation('/')} className="p-3 rounded-lg bg-indigo-100 text-indigo-700 font-medium hover:bg-indigo-200 transition-colors">÷</button>

              {[7,8,9].map(n => (<button key={n} onClick={() => handleNumberClick(n)} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors">{n}</button>))}
              <button onClick={() => handleOperation('*')} className="p-3 rounded-lg bg-indigo-100 text-indigo-700 font-medium hover:bg-indigo-200 transition-colors">×</button>

              {[4,5,6].map(n => (<button key={n} onClick={() => handleNumberClick(n)} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors">{n}</button>))}
              <button onClick={() => handleOperation('-')} className="p-3 rounded-lg bg-indigo-100 text-indigo-700 font-medium hover:bg-indigo-200 transition-colors"><MinusIcon size={16} className="mx-auto" /></button>

              {[1,2,3].map(n => (<button key={n} onClick={() => handleNumberClick(n)} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors">{n}</button>))}
              <button onClick={() => handleOperation('+')} className="p-3 rounded-lg bg-indigo-100 text-indigo-700 font-medium hover:bg-indigo-200 transition-colors"><PlusIcon size={16} className="mx-auto" /></button>

              <button onClick={() => handleNumberClick(0)} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors col-span-2">0</button>
              <button onClick={handleDecimal} className="p-3 rounded-lg bg-gray-100 text-gray-800 font-medium hover:bg-gray-200 transition-colors">.</button>
              <button onClick={handleCalculate} className="p-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors">=</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
