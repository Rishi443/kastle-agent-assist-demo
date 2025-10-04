"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import dayjs from "dayjs";
import { useState, useEffect, useMemo } from "react";

function money(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default function PaymentDetailsPage() {
  const { loan, calls } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate stable payment history based on loan ID
  const paymentHistory = useMemo(() => {
    if (!mounted) return [];
    
    // Use loan ID as seed for consistent "random" values
    const seed = loan.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    return Array.from({ length: 12 }, (_, i) => {
      // Create deterministic "random" values based on seed and index
      const variance = ((seed * (i + 1)) % 100) - 50;
      const methodSeed = (seed + i) % 2;
      const statusSeed = (seed + i * 2) % 10;
      
      return {
        date: dayjs().subtract(i + 1, 'month').format('YYYY-MM-DD'),
        amount: loan.monthlyPaymentUsd + (variance / 10),
        status: i === 0 ? 'Pending' : 'Paid',  // Current month pending, rest paid
        method: i === 0 ? '--' : (methodSeed === 0 ? 'Auto-Pay' : 'Online')
      };
    });
  }, [mounted, loan.id, loan.monthlyPaymentUsd]);

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-64 bg-gray-100 rounded-2xl"></div>
          <div className="lg:col-span-2 h-96 bg-gray-100 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-black text-alive">Payment Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-green-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-green-800 mb-4">Current Payment Info</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
              <div className="text-sm font-black text-green-700 uppercase tracking-wider mb-1">Monthly Payment</div>
              <div className="text-3xl font-black bg-gradient-to-r from-green-700 to-green-900 bg-clip-text text-transparent">{money(loan.monthlyPaymentUsd)}</div>
            </div>
            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
              <div className="text-sm font-black text-blue-700 uppercase tracking-wider mb-1">Next Due</div>
              <div className="text-xl font-black text-blue-800">{dayjs(loan.nextPaymentDueDateIso).format("MMMM D, YYYY")}</div>
            </div>
            <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl">
              <div className="text-sm font-black text-purple-700 uppercase tracking-wider mb-1">Auto-Pay Status</div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-black text-green-700">ENABLED</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-purple-800 mb-4">Payment History</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {paymentHistory.map((payment, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${payment.status === 'Paid' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <div>
                    <div className="font-bold text-gray-900">{dayjs(payment.date).format("MMM D, YYYY")}</div>
                    <div className="text-sm text-gray-600">{payment.method}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-gray-900">{money(payment.amount)}</div>
                  <div className={`text-xs font-bold ${payment.status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>
                    {payment.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200 p-6">
        <h2 className="text-xl font-black text-purple-800 mb-4">Payment Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Make Payment
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Setup Auto-Pay
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Payment Schedule
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Download Statement
          </button>
        </div>
      </div>
    </div>
  );
}
