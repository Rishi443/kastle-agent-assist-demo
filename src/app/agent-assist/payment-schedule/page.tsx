"use client";
import { useAppStore } from "@/lib/store";
import Link from "next/link";
import dayjs from "dayjs";

function money(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default function PaymentSchedulePage() {
  const { loan } = useAppStore();

  // Generate upcoming payments
  const upcomingPayments = Array.from({ length: 12 }, (_, i) => ({
    date: dayjs(loan.nextPaymentDueDateIso).add(i, 'month').format('YYYY-MM-DD'),
    amount: loan.monthlyPaymentUsd,
    principal: 800 + i * 5,
    interest: 450 - i * 5,
    escrow: loan.monthlyPaymentUsd - (800 + i * 5) - (450 - i * 5)
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/agent-assist" className="text-purple-600 hover:text-purple-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-3xl font-black text-alive">Payment Schedule</h1>
      </div>

      <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-lg">
        <h2 className="text-xl font-black text-amber-800 mb-6">Upcoming Payments</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-amber-200">
                <th className="text-left p-3 font-black text-amber-800 uppercase tracking-wider text-sm">Due Date</th>
                <th className="text-right p-3 font-black text-amber-800 uppercase tracking-wider text-sm">Total Payment</th>
                <th className="text-right p-3 font-black text-amber-800 uppercase tracking-wider text-sm">Principal</th>
                <th className="text-right p-3 font-black text-amber-800 uppercase tracking-wider text-sm">Interest</th>
                <th className="text-right p-3 font-black text-amber-800 uppercase tracking-wider text-sm">Escrow</th>
              </tr>
            </thead>
            <tbody>
              {upcomingPayments.map((payment, i) => (
                <tr key={i} className={`border-b border-gray-100 hover:bg-amber-50 transition-colors ${i === 0 ? 'bg-amber-50' : ''}`}>
                  <td className="p-3">
                    <div className="font-bold text-gray-900">{dayjs(payment.date).format("MMM D, YYYY")}</div>
                    {i === 0 && <div className="text-xs font-bold text-amber-600 uppercase">NEXT DUE</div>}
                  </td>
                  <td className="p-3 text-right font-black text-gray-900">{money(payment.amount)}</td>
                  <td className="p-3 text-right font-bold text-purple-700">{money(payment.principal)}</td>
                  <td className="p-3 text-right font-bold text-blue-700">{money(payment.interest)}</td>
                  <td className="p-3 text-right font-bold text-green-700">{money(payment.escrow)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-purple-200 p-6 shadow-lg">
          <h3 className="font-black text-purple-800 mb-4">Payment Breakdown</h3>
          <div className="space-y-4">
            <div className="relative">
              <div className="text-sm font-bold text-purple-700 mb-2">Principal vs Interest</div>
              <div className="h-8 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-purple-600" style={{ width: '64%' }}></div>
              </div>
              <div className="flex justify-between text-xs font-bold mt-1">
                <span className="text-purple-700">64% Principal</span>
                <span className="text-blue-700">36% Interest</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-green-200 p-6 shadow-lg">
          <h3 className="font-black text-green-800 mb-4">Payoff Information</h3>
          <div className="space-y-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-sm font-bold text-green-700">Current Payoff</div>
              <div className="text-2xl font-black text-green-800">{money(loan.payoffAmountUsd)}</div>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-sm font-bold text-blue-700">Remaining Term</div>
              <div className="text-xl font-black text-blue-800">22 years, 3 months</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
