import { Loan, TranscriptSegment, CallRecord, CallAnalyticsSummary } from "./types";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";

// Helper function to format currency amounts
const formatCurrency = (amount: number): string => {
  if (amount >= 1000000) {
    const millions = amount / 1000000;
    return `$${millions.toFixed(3).replace(/\.?0+$/, '')}M`;
  } else if (amount >= 1000) {
    const thousands = amount / 1000;
    return `$${thousands.toFixed(1).replace(/\.0$/, '')}K`;
  } else {
    return `$${amount.toLocaleString()}`;
  }
};

// Data consistency fix - Sep 22, 2025
export const sampleLoan: Loan = {
  id: "loan-12345678",
  loanNumber: "12345678",
  borrowerName: "John Doe",
  principalBalanceUsd: 245000,
  monthlyPaymentUsd: 1250,
  nextPaymentDueDateIso: dayjs().add(15, "day").format("YYYY-MM-DD"), // Fixed: Future date
  interestRatePercent: 6.25,
  loanType: "Conventional Fixed 30y",
  escrowBalanceUsd: 1800,
  delinquencyStatus: "current",
  daysPastDue: 0,
  lastPaymentDateIso: dayjs().subtract(25, "day").format("YYYY-MM-DD"),
  payoffAmountUsd: 257400,
  propertyAddress: "123 Elm Street, Springfield, IL 62701",
  servicer: "Kastle Servicing",
  // Contact Information
  borrowerPhone: "(555) 123-4567",
  borrowerEmail: "john.doe@email.com",
  preferredContact: "phone",
  // Loan Terms
  originalLoanAmountUsd: 300000,
  originationDateIso: dayjs().subtract(5, "year").format("YYYY-MM-DD"),
  loanTermMonths: 360, // 30 years
  maturityDateIso: dayjs().subtract(5, "year").add(30, "year").format("YYYY-MM-DD"),
};

// Multiple realistic call scenarios for simulation
export const callScenarios = [
  {
    id: "payment-status-inquiry",
    title: "Payment Status Inquiry",
    sentiment: "Positive" as const,
    compliance: 98,
    loanData: {
      borrowerName: "Sarah Johnson",
      principalBalanceUsd: 245000,
      monthlyPaymentUsd: 1250,
      delinquencyStatus: "current" as const,
      daysPastDue: 0,
      borrowerPhone: "(555) 234-5678",
      borrowerEmail: "sarah.johnson@email.com",
      preferredContact: "email" as const,
      propertyAddress: "456 Oak Avenue, Denver, CO 80202",
      escrowBalanceUsd: 2100,
      interestRatePercent: 5.875,
      nextPaymentDueDateIso: dayjs().add(12, "day").format("YYYY-MM-DD"),
      lastPaymentDateIso: dayjs().subtract(18, "day").format("YYYY-MM-DD"),
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Thank you for calling Kastle Servicing, this is Mike Smith on a recorded line. Who do I have the pleasure of speaking with today?" },
      { id: uuidv4(), atMs: 5000, speaker: "customer" as const, text: "Hi Mike, this is Sarah Johnson. I'm calling because I'm not sure if my payment went through correctly." },
      { id: uuidv4(), atMs: 12000, speaker: "agent" as const, text: "Absolutely, Sarah, I'd be glad to help. Before we get started, I'll need to verify some details. Could you please provide the last four digits of your Social Security Number?" },
      { id: uuidv4(), atMs: 20000, speaker: "customer" as const, text: "Sure, it's ####." },
      { id: uuidv4(), atMs: 25000, speaker: "agent" as const, text: "Thank you. And for security, could you also confirm your date of birth?" },
      { id: uuidv4(), atMs: 30000, speaker: "customer" as const, text: "Yes, it's ####." },
      { id: uuidv4(), atMs: 35000, speaker: "agent" as const, text: "Perfect, thank you for verifying. I have your account here. You mentioned a concern with your payment—can you tell me more about what you're seeing?" },
      { id: uuidv4(), atMs: 42000, speaker: "customer" as const, text: "When I checked online, it still shows my payment as \"pending.\" I just want to make sure it's actually applied." },
      { id: uuidv4(), atMs: 55000, speaker: "agent" as const, text: "I understand your concern. I can see the payment in our system, and it's already been received. Sometimes the online portal takes a little longer to update, but your account is fully current." },
      { id: uuidv4(), atMs: 65000, speaker: "customer" as const, text: "Okay, so I don't need to make another payment?" },
      { id: uuidv4(), atMs: 70000, speaker: "agent" as const, text: "That's correct—your payment has been applied, and your account is in good standing. There are no late fees or issues to worry about." },
      { id: uuidv4(), atMs: 80000, speaker: "customer" as const, text: "Perfect, that's a relief." },
      { id: uuidv4(), atMs: 83000, speaker: "agent" as const, text: "I'm glad we could clear that up. Is there anything else I can help you with today?" },
      { id: uuidv4(), atMs: 88000, speaker: "customer" as const, text: "No, that was all. Thanks so much for your help." },
      { id: uuidv4(), atMs: 92000, speaker: "agent" as const, text: "You're very welcome, Sarah. Thank you for calling Kastle Servicing, and have a great day." },
      { id: uuidv4(), atMs: 95000, speaker: "customer" as const, text: "You too. Goodbye." },
    ]
  },
  {
    id: "payment-issue",
    title: "Payment Processing Problem",
    sentiment: "Negative" as const,
    compliance: 95,
    loanData: {
      borrowerName: "Michael Rodriguez",
      principalBalanceUsd: 180000,
      monthlyPaymentUsd: 1180,
      delinquencyStatus: "delinquent" as const,
      daysPastDue: 5,
      borrowerPhone: "(555) 345-6789",
      borrowerEmail: "m.rodriguez@gmail.com",
      preferredContact: "phone" as const,
      propertyAddress: "789 Pine Street, Austin, TX 73301",
      escrowBalanceUsd: 1650,
      interestRatePercent: 6.75,
      nextPaymentDueDateIso: dayjs().subtract(5, "day").format("YYYY-MM-DD"), // Past due
      lastPaymentDateIso: dayjs().subtract(35, "day").format("YYYY-MM-DD"),
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Good afternoon, thank you for calling Kastle Servicing. This is Jennifer Martinez on a recorded line. May I get your name please?" },
      { id: uuidv4(), atMs: 6000, speaker: "customer" as const, text: "Hi Jennifer, this is Michael Rodriguez. I'm really frustrated because I made my payment last week but it's showing as late on my account." },
      { id: uuidv4(), atMs: 15000, speaker: "agent" as const, text: "I completely understand your frustration, Michael. Let me look into this right away. For security, could you please provide your loan number and the last four digits of your Social?" },
      { id: uuidv4(), atMs: 24000, speaker: "customer" as const, text: "My loan number is 87654321 and my last four are ####." },
      { id: uuidv4(), atMs: 30000, speaker: "agent" as const, text: "Thank you. And could you confirm your date of birth for me?" },
      { id: uuidv4(), atMs: 34000, speaker: "customer" as const, text: "It's ####." },
      { id: uuidv4(), atMs: 38000, speaker: "agent" as const, text: "Perfect, I have your account pulled up. I can see you made a payment on September 18th for $1,180. Let me check the processing status." },
      { id: uuidv4(), atMs: 48000, speaker: "customer" as const, text: "Yes, exactly. I paid through your website but got charged a late fee yesterday." },
      { id: uuidv4(), atMs: 55000, speaker: "agent" as const, text: "I see the issue here, Michael. There was a processing delay on our end that caused your on-time payment to appear late. This is absolutely our error." },
      { id: uuidv4(), atMs: 65000, speaker: "customer" as const, text: "So this won't affect my credit report?" },
      { id: uuidv4(), atMs: 68000, speaker: "agent" as const, text: "Absolutely not. I'm immediately reversing the late fee and updating your payment history to show on-time. You'll see a credit of $25 within 24 hours." },
      { id: uuidv4(), atMs: 78000, speaker: "customer" as const, text: "Thank you so much, Jennifer. I was really worried about this." },
      { id: uuidv4(), atMs: 83000, speaker: "agent" as const, text: "Of course, Michael. I've also added a note to your account about this processing error. Is there anything else I can help you with today?" },
      { id: uuidv4(), atMs: 90000, speaker: "customer" as const, text: "No, that covers everything. Thank you for resolving this so quickly." },
      { id: uuidv4(), atMs: 95000, speaker: "agent" as const, text: "You're very welcome. Thank you for calling Kastle Servicing, and have a wonderful day." },
    ]
  },
  {
    id: "rate-inquiry",
    title: "Refinancing Question",
    sentiment: "Neutral" as const,
    compliance: 100,
    loanData: {
      borrowerName: "Jessica Chen",
      principalBalanceUsd: 320000,
      monthlyPaymentUsd: 1850,
      delinquencyStatus: "current" as const,
      daysPastDue: 0,
      borrowerPhone: "(555) 456-7890",
      borrowerEmail: "jessica.chen@outlook.com",
      preferredContact: "phone" as const,
      propertyAddress: "1234 Maple Drive, Seattle, WA 98101",
      escrowBalanceUsd: 2850,
      interestRatePercent: 7.125,
      nextPaymentDueDateIso: dayjs().add(8, "day").format("YYYY-MM-DD"),
      lastPaymentDateIso: dayjs().subtract(22, "day").format("YYYY-MM-DD"),
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Good afternoon, thank you for calling Kastle Servicing. This is Lisa Park on a recorded line. How may I assist you today?" },
      { id: uuidv4(), atMs: 6000, speaker: "customer" as const, text: "Hi Lisa, this is Jessica Chen. I've been getting mailers about refinancing and wanted to understand my options with current rates being lower." },
      { id: uuidv4(), atMs: 15000, speaker: "agent" as const, text: "I'd be happy to help you explore that, Jessica. Let me first verify your identity. Could you provide your loan number and the last four digits of your Social Security Number?" },
      { id: uuidv4(), atMs: 24000, speaker: "customer" as const, text: "Sure, my loan number is 11223344 and my last four are ####." },
      { id: uuidv4(), atMs: 30000, speaker: "agent" as const, text: "Thank you. And can you confirm your date of birth?" },
      { id: uuidv4(), atMs: 34000, speaker: "customer" as const, text: "Yes, it's ####." },
      { id: uuidv4(), atMs: 38000, speaker: "agent" as const, text: "Perfect, Jessica. I can see your current loan at 7.125% with a balance of $320,000. With today's rates, there may indeed be savings opportunities available." },
      { id: uuidv4(), atMs: 48000, speaker: "customer" as const, text: "That's what I was hoping! What would the next steps be to explore this?" },
      { id: uuidv4(), atMs: 54000, speaker: "agent" as const, text: "I can connect you with our loan origination team who can run a detailed analysis with current rates. They'll provide you with exact numbers including closing costs and monthly savings." },
      { id: uuidv4(), atMs: 65000, speaker: "customer" as const, text: "That sounds perfect. Can you transfer me now?" },
      { id: uuidv4(), atMs: 69000, speaker: "agent" as const, text: "Absolutely. I'll transfer you to our refinancing specialist right now. They'll have all your account information ready." },
      { id: uuidv4(), atMs: 76000, speaker: "customer" as const, text: "Great, thank you so much for your help, Lisa." },
      { id: uuidv4(), atMs: 80000, speaker: "agent" as const, text: "You're very welcome, Jessica. Please hold while I connect you." },
    ]
  },
  {
    id: "escrow-question",
    title: "Escrow Account Inquiry",
    sentiment: "Positive" as const,
    compliance: 97,
    loanData: {
      borrowerName: "David Thompson",
      principalBalanceUsd: 275000,
      monthlyPaymentUsd: 1420,
      delinquencyStatus: "current" as const,
      daysPastDue: 0,
      borrowerPhone: "(555) 567-8901",
      borrowerEmail: "d.thompson@yahoo.com",
      preferredContact: "email" as const,
      propertyAddress: "567 Cedar Lane, Phoenix, AZ 85001",
      escrowBalanceUsd: 1950,
      interestRatePercent: 6.5,
      nextPaymentDueDateIso: dayjs().add(20, "day").format("YYYY-MM-DD"),
      lastPaymentDateIso: dayjs().subtract(10, "day").format("YYYY-MM-DD"),
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Thank you for calling Kastle Servicing, this is Carlos Rivera on a recorded line. How may I assist you today?" },
      { id: uuidv4(), atMs: 6000, speaker: "customer" as const, text: "Hi Carlos, this is David Thompson. I received an escrow analysis in the mail and I'm confused about why my payment is going up." },
      { id: uuidv4(), atMs: 15000, speaker: "agent" as const, text: "I'd be glad to walk through that with you, David. Let me first verify your identity. Could you provide your loan number and the last four digits of your Social Security Number?" },
      { id: uuidv4(), atMs: 25000, speaker: "customer" as const, text: "My loan number is 55667788 and the last four of my Social are ####." },
      { id: uuidv4(), atMs: 32000, speaker: "agent" as const, text: "Thank you. And could you confirm your date of birth for security?" },
      { id: uuidv4(), atMs: 36000, speaker: "customer" as const, text: "It's ####." },
      { id: uuidv4(), atMs: 40000, speaker: "agent" as const, text: "Perfect, I have your account here. Looking at your escrow analysis, your property taxes increased from $4,200 to $4,740 annually. That's why your monthly payment is increasing by $45." },
      { id: uuidv4(), atMs: 52000, speaker: "customer" as const, text: "I see. And there's also something about a shortage amount?" },
      { id: uuidv4(), atMs: 57000, speaker: "agent" as const, text: "Yes, because of the tax increase, your escrow account is short by $180. You can either pay this as a lump sum or spread it over 12 months, which would add $15 to your monthly payment." },
      { id: uuidv4(), atMs: 70000, speaker: "customer" as const, text: "I think the 12-month option makes more sense for my budget. So my new payment would be $1,480 then?" },
      { id: uuidv4(), atMs: 78000, speaker: "agent" as const, text: "That's exactly right, David. $1,480 starting with your next payment due October 15th. Would you like me to process that option for you?" },
      { id: uuidv4(), atMs: 86000, speaker: "customer" as const, text: "Yes, please go ahead with the 12-month spread option." },
      { id: uuidv4(), atMs: 91000, speaker: "agent" as const, text: "Perfect, I've updated your account. You'll receive a confirmation letter within 5-7 business days. Is there anything else I can help you with?" },
      { id: uuidv4(), atMs: 100000, speaker: "customer" as const, text: "No, that covers everything. Thank you for explaining it so clearly, Carlos." },
      { id: uuidv4(), atMs: 106000, speaker: "agent" as const, text: "You're very welcome, David. Thank you for calling Kastle Servicing, and have a great day." },
    ]
  },
  {
    id: "payoff-request",
    title: "Loan Payoff Quote",
    sentiment: "Positive" as const,
    compliance: 99,
    loanData: {
      borrowerName: "Lisa and Mark Williams",
      principalBalanceUsd: 195000,
      monthlyPaymentUsd: 1095,
      delinquencyStatus: "current" as const,
      daysPastDue: 0,
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Good morning, thank you for calling Kastle Servicing. This is Kevin Thompson on a recorded line. How may I help you today?" },
      { id: uuidv4(), atMs: 7000, speaker: "customer" as const, text: "Hi Kevin, this is Lisa Williams. My husband Mark and I are selling our house and need a payoff quote for our mortgage." },
      { id: uuidv4(), atMs: 16000, speaker: "agent" as const, text: "Congratulations on your sale! I'd be happy to prepare that payoff quote for you. Let me verify your identity first. Could you provide your loan number and the last four digits of your Social Security Number?" },
      { id: uuidv4(), atMs: 27000, speaker: "customer" as const, text: "Our loan number is 33445566 and my last four are ####." },
      { id: uuidv4(), atMs: 33000, speaker: "agent" as const, text: "Thank you, Lisa. And could you confirm your date of birth?" },
      { id: uuidv4(), atMs: 37000, speaker: "customer" as const, text: "Sure, it's ####." },
      { id: uuidv4(), atMs: 41000, speaker: "agent" as const, text: "Perfect. I have your account here showing a current balance of $195,000. What's your expected closing date so I can calculate the exact payoff amount?" },
      { id: uuidv4(), atMs: 52000, speaker: "customer" as const, text: "We're scheduled to close on October 15th. Do I need to account for any additional fees?" },
      { id: uuidv4(), atMs: 59000, speaker: "agent" as const, text: "Yes, the payoff will include accrued interest through October 15th. Your total payoff amount would be $195,847.23. I'll email you the official 10-day quote right after this call." },
      { id: uuidv4(), atMs: 71000, speaker: "customer" as const, text: "Perfect! Could you also confirm there are no prepayment penalties?" },
      { id: uuidv4(), atMs: 76000, speaker: "agent" as const, text: "Correct, there are no prepayment penalties on your loan. The quote I'm sending will be valid for 10 days and includes all required disclosures." },
      { id: uuidv4(), atMs: 85000, speaker: "customer" as const, text: "That's exactly what I needed. Thank you so much, Kevin!" },
      { id: uuidv4(), atMs: 90000, speaker: "agent" as const, text: "You're very welcome, Lisa. Best of luck with your closing and congratulations again on your sale!" },
    ]
  },
  {
    id: "late-payment",
    title: "Late Payment Discussion",
    sentiment: "Negative" as const,
    compliance: 92,
    loanData: {
      borrowerName: "Robert Martinez",
      principalBalanceUsd: 210000,
      monthlyPaymentUsd: 1320,
      delinquencyStatus: "delinquent" as const,
      daysPastDue: 15,
    },
    transcript: [
      { id: uuidv4(), atMs: 0, speaker: "agent" as const, text: "Good morning, thank you for calling Kastle Servicing. This is Amanda Chen on a recorded line. Who am I speaking with today?" },
      { id: uuidv4(), atMs: 7000, speaker: "customer" as const, text: "Hi Amanda, this is Robert Martinez. I got a notice saying my payment is late, but I'm having some financial difficulties right now and need to discuss options." },
      { id: uuidv4(), atMs: 18000, speaker: "agent" as const, text: "I understand, Robert, and I'm here to help find a solution. Let me first verify your identity. Could you provide your loan number and last four digits of your Social Security Number?" },
      { id: uuidv4(), atMs: 28000, speaker: "customer" as const, text: "My loan number is 99887766 and my last four are ####." },
      { id: uuidv4(), atMs: 34000, speaker: "agent" as const, text: "Thank you. And can you confirm your date of birth?" },
      { id: uuidv4(), atMs: 38000, speaker: "customer" as const, text: "Yes, it's ####." },
      { id: uuidv4(), atMs: 42000, speaker: "agent" as const, text: "Thank you, Robert. I can see your account here and that your payment was due September 1st. You mentioned financial difficulties - can you tell me more about your situation?" },
      { id: uuidv4(), atMs: 53000, speaker: "customer" as const, text: "I lost my job last month and I'm actively looking for work. I can make a partial payment but not the full $1,320 right now." },
      { id: uuidv4(), atMs: 63000, speaker: "agent" as const, text: "I'm sorry to hear about your job loss, Robert. We have several assistance programs available. Based on your situation, I'd recommend speaking with our loss mitigation team who can discuss forbearance or payment modification options." },
      { id: uuidv4(), atMs: 76000, speaker: "customer" as const, text: "What would those options look like? I really want to keep my house." },
      { id: uuidv4(), atMs: 82000, speaker: "agent" as const, text: "They could potentially defer your payments for a few months while you find employment, or temporarily reduce your payment amount. I'll transfer you directly to that department now." },
      { id: uuidv4(), atMs: 92000, speaker: "customer" as const, text: "That would be amazing. Thank you so much, Amanda." },
      { id: uuidv4(), atMs: 96000, speaker: "agent" as const, text: "Of course, Robert. I'll stay on the line to ensure the transfer goes smoothly. Please hold for just a moment." },
    ]
  }
];

// Get a random scenario transcript
export const getRandomTranscript = () => {
  const scenario = callScenarios[Math.floor(Math.random() * callScenarios.length)];
  return { transcript: scenario.transcript, scenario };
};

export const cannedTranscript: TranscriptSegment[] = callScenarios[0].transcript;

export const seedCalls: CallRecord[] = [
  {
    id: uuidv4(),
    loanId: sampleLoan.id,
    startedAtIso: dayjs().subtract(2, "day").toISOString(),
    endedAtIso: dayjs().subtract(2, "day").add(6, "minute").toISOString(),
    durationSeconds: 360,
    provider: "simulated",
    transcript: [],
    summary: "Customer verified identity and requested autopay setup. Provided instructions and confirmation.",
    sentimentScore: 0.6,
    sentimentLabel: "Positive",
    complianceScore: 98,
  },
  {
    id: uuidv4(),
    loanId: sampleLoan.id,
    startedAtIso: dayjs().subtract(1, "day").toISOString(),
    endedAtIso: dayjs().subtract(1, "day").add(8, "minute").toISOString(),
    durationSeconds: 480,
    provider: "simulated",
    transcript: [],
    summary: "Payment extension options discussed; customer chose standard payment date.",
    sentimentScore: 0.1,
    sentimentLabel: "Neutral",
    complianceScore: 95,
  },
];

// Comprehensive analytics data structure for consistency - STABLE DATA
export const getAnalyticsData = (period: string) => {
  const today = dayjs();
  
  // Base call reasons with realistic distribution - FIXED VALUES
  const baseReasons = [
    { reason: "Payment Inquiry", calls: 18, qaScore: 89 },
    { reason: "Insurance Questions", calls: 12, qaScore: 92 },
    { reason: "Escrow Inquiry", calls: 8, qaScore: 85 },
    { reason: "Account Information", calls: 4, qaScore: 78 },
  ];
  
  // Scale data based on period - CONSISTENT SCALING
  const multipliers = {
    "Today": 1,
    "Last 7 Days": 6,
    "Last 30 Days": 25,
    "Last 90 Days": 75
  };
  
  const multiplier = multipliers[period as keyof typeof multipliers] || 1;
  
  // Use deterministic scaling - no random changes on hover
  const scaledReasons = baseReasons.map(item => ({
    ...item,
    calls: Math.round(item.calls * multiplier)
  }));
  
  const totalCalls = scaledReasons.reduce((sum, item) => sum + item.calls, 0);
  const avgQAScore = Math.round(scaledReasons.reduce((sum, item) => sum + item.qaScore * item.calls, 0) / totalCalls);
  
  // Generate call volume trends for the period - STABLE DATA
  const generateCallVolumeData = () => {
    const points = period === "Today" ? 7 : period === "Last 7 Days" ? 7 : period === "Last 30 Days" ? 8 : 12;
    const baseDaily = Math.round(totalCalls / (multiplier || 1));
    
    // Use deterministic variations based on index, not random
    return Array.from({ length: points }, (_, i) => {
      const date = today.subtract(points - 1 - i, period === "Today" ? "hour" : "day");
      const variation = 0.75 + (Math.sin(i * 0.5) * 0.25); // Deterministic wave pattern
      const calls = Math.round(baseDaily * variation);
      return {
        date: period === "Today" ? date.format("HH:mm") : date.format("MMM DD"),
        calls,
        x: 60 + (i * 280 / (points - 1)),
        y: 180 - (calls * 4) // Better scaling for visibility
      };
    });
  };
  
  return {
    totalCalls,
    avgHandleTime: "4m 52s",
    qaScore: `${avgQAScore}%`,
    avgPayment: "$4,200",
    numberOfPayments: Math.round(totalCalls * 5.8),
    totalCollected: formatCurrency(totalCalls * 4200),
    callReasons: scaledReasons,
    callVolumeData: generateCallVolumeData(),
  };
};

export const analyticsFromCalls = (calls: CallRecord[]): CallAnalyticsSummary => {
  if (calls.length === 0) {
    return { totalCalls: 0, avgHandleTimeSeconds: 0, positivePercent: 0, neutralPercent: 0, negativePercent: 0 };
  }
  const totalCalls = calls.length;
  const callsWithDuration = calls.filter(c => c.durationSeconds && c.durationSeconds > 0);
  const avgHandleTimeSeconds = callsWithDuration.length > 0 
    ? Math.round(callsWithDuration.reduce((sum, c) => sum + (c.durationSeconds || 0), 0) / callsWithDuration.length)
    : 0;
  const positives = calls.filter((c) => c.sentimentLabel === "Positive").length;
  const negatives = calls.filter((c) => c.sentimentLabel === "Negative").length;
  const neutral = calls.filter((c) => c.sentimentLabel === "Neutral").length;
  const total = positives + negatives + neutral || 1;
  return {
    totalCalls,
    avgHandleTimeSeconds,
    positivePercent: Math.round((positives / total) * 100),
    neutralPercent: Math.round((neutral / total) * 100),
    negativePercent: Math.round((negatives / total) * 100),
  };
};


