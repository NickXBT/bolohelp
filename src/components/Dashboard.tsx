import React, { useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  AlertCircle, 
  Mic, 
  Plus, 
  ArrowUpRight, 
  ArrowDownRight, 
  MessageSquare,
  Sparkles,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { User, SupportedLanguage } from '../types';
import { storageService } from '../services/storageService';
import { translations } from '../languages/translations';
import { 
  DoodleStar, 
  DoodleSparkle, 
  DoodleRupeeCoin, 
  DoodleKiranaShop, 
  DoodleShoppingBag,
  DoodleLightning
} from '../utils/doodles';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

interface DashboardProps {
  currentUser: User;
  onOpenVoiceModal: () => void;
  onNavigateTab: (tab: string) => void;
  currentLang: SupportedLanguage;
  onOpenDemoModal: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  currentUser,
  onOpenVoiceModal,
  onNavigateTab,
  currentLang,
  onOpenDemoModal
}) => {
  const t = translations[currentLang] || translations.hinglish;

  const transactions = storageService.getTransactions(currentUser.id);
  const customerSummaries = storageService.getCustomerSummaries(currentUser.id);

  // Financial calculations
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const { todaySales, todayExpenses, pendingPayments } = useMemo(() => {
    let sales = 0;
    let expenses = 0;

    transactions.forEach(tx => {
      const txTime = new Date(tx.timestamp).getTime();
      if (txTime >= todayStart) {
        if (tx.type === 'sale') sales += tx.amount;
        if (tx.type === 'expense') expenses += tx.amount;
      }
    });

    const pending = customerSummaries.reduce((acc, c) => acc + c.pendingBalance, 0);

    return {
      todaySales: sales,
      todayExpenses: expenses,
      pendingPayments: pending
    };
  }, [transactions, customerSummaries, todayStart]);

  // Weekly data for Recharts
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result: { day: string; sales: number; expenses: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 86400000;
      const dayLabel = days[d.getDay()];

      let daySales = 0;
      let dayExp = 0;

      transactions.forEach(t => {
        const time = new Date(t.timestamp).getTime();
        if (time >= dayStart && time < dayEnd) {
          if (t.type === 'sale') daySales += t.amount;
          if (t.type === 'expense') dayExp += t.amount;
        }
      });

      result.push({
        day: dayLabel,
        sales: daySales,
        expenses: dayExp
      });
    }

    return result;
  }, [transactions]);

  // Format currency
  const formatRupee = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* ================= GREETING HEADER ================= */}
      <div className="bg-[#173FA8] text-white border-[3px] border-[#151515] rounded-3xl p-6 sm:p-7 shadow-[6px_6px_0px_#151515] relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#FFD928] text-[#151515] text-xs font-black px-3 py-1 rounded-full border border-[#151515] shadow-[2px_2px_0px_#151515] mb-2 rotate-[-1deg]">
              <Sparkles className="w-3.5 h-3.5 text-[#173FA8]" />
              <span>Voice AI Business Assistant</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading tracking-tight text-white flex items-center gap-2">
              {t.namaste}, {currentUser.name}!
              <DoodleStar size={26} color="#FFD928" />
            </h1>
            <p className="text-sm font-kalam font-bold text-[#FFF2CF] mt-1 max-w-md">
              "{t.dashboardSubheader}" – No typing needed, just speak!
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick guided demo launcher */}
            <button
              onClick={onOpenDemoModal}
              className="bg-[#20CFA0] hover:bg-[#1bb58b] text-[#151515] font-black text-xs sm:text-sm py-2.5 px-4 rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center gap-2 active:translate-y-0.5"
            >
              <span>Guided Demo</span>
              <DoodleLightning size={16} color="#FFD928" />
            </button>

            {/* Mic Action Header Trigger */}
            <button
              onClick={onOpenVoiceModal}
              className="bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black text-xs sm:text-sm py-2.5 px-4 rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center gap-2 active:translate-y-0.5"
            >
              <Mic className="w-4 h-4 text-[#173FA8]" />
              <span>BOLO</span>
            </button>
          </div>
        </div>

        {/* Decorative corner shop illustration */}
        <div className="absolute right-3 -bottom-4 opacity-30 sm:opacity-50 pointer-events-none">
          <DoodleKiranaShop size={110} />
        </div>
      </div>

      {/* ================= 4 FINANCIAL SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Today's Sales */}
        <div className="doodle-card-yellow p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#102D7A]">
                {t.todaysSales}
              </span>
              <div className="text-3xl font-black font-heading text-[#151515] mt-1">
                {formatRupee(todaySales)}
              </div>
            </div>
            <div className="p-2.5 bg-white rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]">
              <DoodleRupeeCoin size={26} />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#102D7A]">
            <TrendingUp className="w-4 h-4 text-[#102D7A]" />
            <span>Today's Cash & UPI Sales</span>
          </div>
        </div>

        {/* 2. Today's Expenses */}
        <div className="doodle-card p-5 bg-[#FFF2CF] flex flex-col justify-between border-2 border-[#151515]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#173FA8]">
                {t.todaysExpenses}
              </span>
              <div className="text-3xl font-black font-heading text-[#151515] mt-1">
                {formatRupee(todayExpenses)}
              </div>
            </div>
            <div className="p-2.5 bg-[#EC70C8] rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]">
              <DoodleShoppingBag size={24} color="#FFF2CF" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-gray-700">
            <TrendingDown className="w-4 h-4 text-[#EC70C8]" />
            <span>Shop Bills & Goods Expense</span>
          </div>
        </div>

        {/* 3. Pending Customer Payments */}
        <div className="doodle-card p-5 bg-white flex flex-col justify-between border-2 border-[#151515]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-red-600">
                {t.pendingPayments}
              </span>
              <div className="text-3xl font-black font-heading text-[#151515] mt-1">
                {formatRupee(pendingPayments)}
              </div>
            </div>
            <div className="p-2.5 bg-[#20CFA0] rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]">
              <Users className="w-5 h-5 text-[#151515]" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-bold text-gray-700">
            <span className="text-red-700">Udhaar Khata Baaki</span>
            <button 
              onClick={() => onNavigateTab('customers')} 
              className="underline text-[#173FA8] hover:text-[#102D7A]"
            >
              Vasooli List →
            </button>
          </div>
        </div>

        {/* 4. Estimated Profit (With Accurate Accounting Note!) */}
        <div className="doodle-card p-5 bg-[#EAF7FF] flex flex-col justify-between border-2 border-[#151515]">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#173FA8]">
                {t.estimatedProfit}
              </span>
              <div className="text-2xl font-black font-heading text-[#173FA8] mt-1">
                {todaySales > todayExpenses ? `+${formatRupee(todaySales - todayExpenses)} (Net Cash)` : `${formatRupee(todaySales - todayExpenses)}`}
              </div>
            </div>
            <div className="p-2.5 bg-[#FFD928] rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]">
              <AlertCircle className="w-5 h-5 text-[#151515]" />
            </div>
          </div>
          <div className="mt-2 text-[10px] font-bold text-gray-600 leading-tight bg-white p-2 rounded-lg border border-[#151515]">
            ⚠️ <span className="font-semibold text-gray-800">{t.profitCostNote}.</span>
          </div>
        </div>

      </div>

      {/* ================= QUICK ACTIONS ================= */}
      <div className="bg-white border-[2.5px] border-[#151515] rounded-2xl p-4 shadow-[4px_4px_0px_#151515]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-black uppercase tracking-wider text-[#173FA8] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFD928]" />
            {t.quickActions}
          </span>
          <span className="text-xs font-kalam font-bold text-gray-500">Just tap and speak or manage</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={onOpenVoiceModal}
            className="p-3 bg-[#FFF2CF] hover:bg-[#FFD928] border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] flex items-center gap-2 transition active:translate-y-0.5 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[#173FA8] text-white flex items-center justify-center shrink-0">
              <Mic className="w-4 h-4 text-[#FFD928]" />
            </div>
            <div>
              <p className="text-xs font-black font-heading text-[#151515]">Voice Entry</p>
              <p className="text-[10px] text-gray-600 font-semibold">Speak sale or expense</p>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('customers')}
            className="p-3 bg-[#FFF2CF] hover:bg-[#B5F529] border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] flex items-center gap-2 transition active:translate-y-0.5 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[#20CFA0] text-[#151515] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black font-heading text-[#151515]">Customer Udhaar</p>
              <p className="text-[10px] text-gray-600 font-semibold">Khata balance</p>
            </div>
          </button>

          <button
            onClick={() => onNavigateTab('transactions')}
            className="p-3 bg-[#FFF2CF] hover:bg-[#EC70C8] hover:text-white border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] flex items-center gap-2 transition active:translate-y-0.5 text-left group"
          >
            <div className="w-8 h-8 rounded-full bg-[#EC70C8] text-white flex items-center justify-center shrink-0">
              <Plus className="w-4 h-4 text-[#151515]" />
            </div>
            <div>
              <p className="text-xs font-black font-heading text-[#151515] group-hover:text-white">Manual Record</p>
              <p className="text-[10px] text-gray-600 group-hover:text-white font-semibold">Type custom entry</p>
            </div>
          </button>

          <button
            onClick={onOpenDemoModal}
            className="p-3 bg-[#FFD928] hover:bg-[#FFE358] border-2 border-[#151515] rounded-xl shadow-[2px_2px_0px_#151515] flex items-center gap-2 transition active:translate-y-0.5 text-left"
          >
            <div className="w-8 h-8 rounded-full bg-[#102D7A] text-[#FFD928] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-black font-heading text-[#151515]">Guided Demo</p>
              <p className="text-[10px] text-gray-700 font-semibold">7-Step Hackathon tour</p>
            </div>
          </button>
        </div>
      </div>

      {/* ================= CHARTS & ACTIVITY ROW ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* WEEKLY SALES OVERVIEW (RECHARTS) */}
        <div className="lg:col-span-2 doodle-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-black text-base text-[#173FA8] flex items-center gap-2">
                <span>{t.weeklySalesOverview}</span>
                <DoodleSparkle size={18} color="#FFD928" />
              </h3>
              <p className="text-xs font-semibold text-gray-600">Past 7 Days Sales vs Operating Expenses</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#173FA8] border border-[#151515]" />
                Sales
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#EC70C8] border border-[#151515]" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fontWeight: 700 }} stroke="#151515" />
                <YAxis tick={{ fontSize: 10, fontWeight: 600 }} stroke="#151515" />
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: '#FFF2CF',
                    border: '2px solid #151515',
                    borderRadius: '12px',
                    boxShadow: '3px 3px 0px #151515',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="sales" fill="#173FA8" radius={[6, 6, 0, 0]} stroke="#151515" strokeWidth={1.5} />
                <Bar dataKey="expenses" fill="#EC70C8" radius={[6, 6, 0, 0]} stroke="#151515" strokeWidth={1.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PENDING CUSTOMERS SHORTLIST */}
        <div className="doodle-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
              <h3 className="font-heading font-black text-sm text-[#173FA8]">
                Pending Udhaar
              </h3>
              <button
                onClick={() => onNavigateTab('customers')}
                className="text-xs font-bold text-[#173FA8] hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-2.5">
              {customerSummaries.filter(c => c.pendingBalance > 0).slice(0, 4).map(summary => (
                <div
                  key={summary.customer.id}
                  className="p-2.5 bg-[#FFF2CF] border border-[#151515] rounded-xl flex items-center justify-between shadow-[2px_2px_0px_#151515]"
                >
                  <div className="overflow-hidden pr-2">
                    <p className="font-heading font-black text-xs text-[#151515] truncate">
                      {summary.customer.name}
                    </p>
                    <p className="text-[10px] text-gray-600 font-semibold">
                      Total Credit: {formatRupee(summary.totalCredit)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-heading font-black text-xs text-red-600 block">
                      {formatRupee(summary.pendingBalance)}
                    </span>
                    <a
                      href={`https://wa.me/91${summary.customer.phone || '9876543210'}?text=${encodeURIComponent(`Namaste ${summary.customer.name} ji, ${currentUser.businessName} se aapka ₹${summary.pendingBalance} ka baaki payment hai.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[9px] font-bold bg-[#20CFA0] text-[#151515] px-1.5 py-0.5 rounded border border-[#151515] hover:bg-[#1ab88d]"
                    >
                      <MessageSquare className="w-2.5 h-2.5" />
                      Remind
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('customers')}
            className="mt-4 w-full py-2 bg-white hover:bg-gray-100 text-[#173FA8] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1"
          >
            <span>Open Customer Ledger</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* ================= RECENT TRANSACTIONS ================= */}
      <div className="doodle-card p-5">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black font-heading text-[#173FA8]">
              {t.recentTransactions}
            </span>
            <span className="text-xs bg-[#FFD928] font-bold px-2 py-0.5 rounded-full border border-[#151515]">
              {transactions.length} records
            </span>
          </div>
          <button
            onClick={() => onNavigateTab('transactions')}
            className="text-xs font-bold text-[#173FA8] hover:underline flex items-center gap-1"
          >
            <span>Manage All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="font-kalam text-gray-500 font-bold">Abhi koi transaction nahi hai. Mic dabayein aur bolein!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {transactions.slice(0, 6).map((tx) => {
              const isPositive = tx.type === 'sale' || tx.type === 'payment_received';
              const typeLabels: Record<string, { label: string; color: string }> = {
                sale: { label: 'Sale (बिक्री)', color: '#FFD928' },
                expense: { label: 'Expense (खर्चा)', color: '#EC70C8' },
                credit_given: { label: 'Credit (उधार)', color: '#FFF2CF' },
                payment_received: { label: 'Repayment (मिला)', color: '#20CFA0' },
              };
              const config = typeLabels[tx.type] || { label: tx.type, color: '#FFFFFF' };

              return (
                <div
                  key={tx.id}
                  className="p-3.5 bg-white border-2 border-[#151515] rounded-xl shadow-[3px_3px_0px_#151515] flex flex-col justify-between hover:bg-[#FFF2CF] transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-[#151515]"
                        style={{ backgroundColor: config.color }}
                      >
                        {config.label}
                      </span>
                      {tx.customerName && (
                        <span className="ml-2 text-xs font-bold text-[#173FA8]">
                          {tx.customerName}
                        </span>
                      )}
                      <p className="text-xs font-semibold text-gray-800 mt-1 line-clamp-1">
                        {tx.description}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className={`font-heading font-black text-sm ${isPositive ? 'text-green-700' : 'text-red-700'}`}>
                        {isPositive ? '+' : '-'}{formatRupee(tx.amount)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500 font-semibold">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="bg-gray-100 px-1.5 py-0.5 rounded border border-gray-300">
                      via {tx.source}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
