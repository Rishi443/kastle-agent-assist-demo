"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import dayjs from "dayjs";

function money(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default function LoanDetailsPage() {
  const { loan } = useAppStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-black text-alive">Loan Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-purple-800 mb-4">Borrower Information</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-bold text-purple-700">Name</span>
              <span className="font-black text-gray-900">{loan.borrowerName}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-bold text-purple-700">Loan Number</span>
              <span className="font-mono font-black text-gray-900">#{loan.loanNumber}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-bold text-purple-700">Property Address</span>
              <span className="font-bold text-gray-900 text-right">{loan.propertyAddress}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="font-bold text-purple-700">Servicer</span>
              <span className="font-black text-gray-900">{loan.servicer}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-green-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-green-800 mb-4">Financial Details</h2>
          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl border border-purple-200">
              <div className="text-sm font-black text-purple-700 uppercase tracking-wider mb-1">Principal Balance</div>
              <div className="text-3xl font-black bg-gradient-to-r from-purple-700 to-purple-900 bg-clip-text text-transparent">{money(loan.principalBalanceUsd)}</div>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200">
              <div className="text-sm font-black text-green-700 uppercase tracking-wider mb-1">Monthly Payment</div>
              <div className="text-3xl font-black bg-gradient-to-r from-green-700 to-green-900 bg-clip-text text-transparent">{money(loan.monthlyPaymentUsd)}</div>
            </div>
            <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl border border-blue-200">
              <div className="text-sm font-black text-blue-700 uppercase tracking-wider mb-1">Payoff Amount</div>
              <div className="text-3xl font-black bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent">{money(loan.payoffAmountUsd)}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-amber-800 mb-4">Loan Terms</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
              <span className="font-bold text-amber-700">Interest Rate</span>
              <span className="font-black text-gray-900">{loan.interestRatePercent}%</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
              <span className="font-bold text-amber-700">Loan Type</span>
              <span className="font-black text-gray-900">{loan.loanType}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
              <span className="font-bold text-amber-700">Escrow Balance</span>
              <span className="font-black text-gray-900">{money(loan.escrowBalanceUsd)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-200 p-6 shadow-lg">
          <h2 className="text-xl font-black text-blue-800 mb-4">Payment Status</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="font-bold text-green-700">Status</span>
              <span className="px-3 py-1 bg-green-500 text-white font-black rounded-full uppercase text-xs">
                {loan.delinquencyStatus}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="font-bold text-blue-700">Days Past Due</span>
              <span className="font-black text-gray-900">{loan.daysPastDue}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="font-bold text-blue-700">Last Payment</span>
              <span className="font-black text-gray-900">{dayjs(loan.lastPaymentDateIso).format("MMM D, YYYY")}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
              <span className="font-bold text-amber-700">Next Due Date</span>
              <span className="font-black text-gray-900">{dayjs(loan.nextPaymentDueDateIso).format("MMM D, YYYY")}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200 p-6">
        <h2 className="text-xl font-black text-purple-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Payment History
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Escrow Analysis
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Rate Information
          </button>
          <button className="p-4 bg-white rounded-xl border border-purple-200 hover:shadow-lg transition-all font-bold text-purple-700 hover:bg-purple-50">
            Contact Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
