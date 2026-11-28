import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  DollarSign, 
  Users, 
  Sparkles,
  PieChart as PieIcon,
  HelpCircle
} from 'lucide-react';
import { User, SupportedLanguage } from '../types';
import { storageService } from '../services/storageService';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { DoodleStar, DoodleSparkle, DoodleRupeeCoin, DoodleLightning } from '../utils/doodles';
import { soundEffects } from '../utils/sound';

interface ReportsViewProps {
  currentUser: User;
  currentLang: SupportedLanguage;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ currentUser }) => {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const transactions = storageService.getTransactions(currentUser.id);
  const customerSummaries = storageService.getCustomerSummaries(currentUser.id);

  // Filter transactions according to selected period
  const { periodTransactions, periodLabel } = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekStart = now.getTime() - 7 * 86400000;
    const monthStart = now.getTime() - 30 * 86400000;

    if (period === 'daily') {
      return {
        periodTransactions: transactions.filter(t => new Date(t.timestamp).getTime() >= todayStart),
        periodLabel: "Today's Business Report"
      };
    } else if (period === 'weekly') {
      return {
        periodTransactions: transactions.filter(t => new Date(t.timestamp).getTime() >= weekStart),
        periodLabel: "Last 7 Days (Weekly Report)"
      };
    } else {
      return {
        periodTransactions: transactions.filter(t => new Date(t.timestamp).getTime() >= monthStart),
        periodLabel: "Last 30 Days (Monthly Report)"
      };
    }
  }, [transactions, period]);

  // Aggregate sums
  const metrics = useMemo(() => {
    let sales = 0;
    let expenses = 0;
    let creditGiven = 0;
    let paymentReceived = 0;

    periodTransactions.forEach(t => {
      if (t.type === 'sale') sales += t.amount;
      if (t.type === 'expense') expenses += t.amount;
      if (t.type === 'credit_given') creditGiven += t.amount;
      if (t.type === 'payment_received') paymentReceived += t.amount;
    });

    const netCashflow = sales + paymentReceived - expenses;
    const totalPending = customerSummaries.reduce((sum, c) => sum + c.pendingBalance, 0);

    return {
      sales,
      expenses,
      creditGiven,
      paymentReceived,
      netCashflow,
      totalPending
    };
  }, [periodTransactions, customerSummaries]);

  // Chart data: Distribution of business activity
  const pieData = useMemo(() => [
    { name: 'Sales', value: metrics.sales || 1, color: '#173FA8' },
    { name: 'Expenses', value: metrics.expenses || 0, color: '#EC70C8' },
    { name: 'Credit Given', value: metrics.creditGiven || 0, color: '#FFD928' },
    { name: 'Payment Received', value: metrics.paymentReceived || 0, color: '#20CFA0' },
  ].filter(d => d.value > 0), [metrics]);

  // Breakdown bar chart data
  const comparisonData = useMemo(() => [
    { category: 'Sales', amount: metrics.sales, fill: '#173FA8' },
    { category: 'Expenses', amount: metrics.expenses, fill: '#EC70C8' },
    { category: 'Credit Given', amount: metrics.creditGiven, fill: '#FFD928' },
    { category: 'Repayments', amount: metrics.paymentReceived, fill: '#20CFA0' },
  ], [metrics]);

  const formatRupee = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  const handleDownloadCsv = () => {
    const csvContent = storageService.exportTransactionsCsv(currentUser.id);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bolohelp_${period}_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    soundEffects.playSuccess();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="doodle-card-yellow p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-[#102D7A]">
              Reports & Business Analytics
            </h2>
            <DoodleStar size={24} color="#173FA8" />
          </div>
          <p className="text-xs font-kalam font-bold text-gray-800 mt-1">
            Understand your sales performance, expenses and customer credit with zero accounting jargon
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Period Toggle */}
          <div className="bg-white p-1 rounded-2xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex gap-1">
            {(['daily', 'weekly', 'monthly'] as const).map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black font-heading capitalize transition ${
                  period === p ? 'bg-[#173FA8] text-white shadow-[2px_2px_0px_#151515]' : 'text-gray-700 hover:bg-[#FFF2CF]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            onClick={handleDownloadCsv}
            className="bg-white hover:bg-gray-100 text-[#173FA8] p-2.5 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]"
            title="Download Report CSV"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Financial Health Advice Sticker */}
      <div className="bg-[#FFF2CF] border-[2.5px] border-[#151515] rounded-2xl p-4 shadow-[4px_4px_0px_#151515] flex items-start gap-3">
        <div className="p-2 bg-[#FFD928] rounded-xl border border-[#151515] shrink-0">
          <DoodleLightning size={24} color="#173FA8" />
        </div>
        <div>
          <h4 className="font-heading font-black text-xs uppercase tracking-wider text-[#173FA8]">
            AI Business Health Insights ({periodLabel})
          </h4>
          <p className="text-xs font-semibold text-gray-800 mt-0.5">
            {metrics.sales > metrics.expenses * 2
              ? `Shaandaar! Aapki बिक्री (₹${metrics.sales.toLocaleString('en-IN')}) kharche se kaafi aage hai. Cashflow healthy hai.`
              : `Dukaan ke kharchon par dhyan dein. Kul pending udhaar ₹${metrics.totalPending.toLocaleString('en-IN')} vasool karein.`
            }
          </p>
          <p className="text-[10px] text-gray-500 font-semibold mt-1">
            Note: "Estimated Profit" is distinguished from gross sales: cost-of-goods purchased is accounted separately from shop operational expenses.
          </p>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="doodle-card p-4 bg-white">
          <span className="text-[10px] font-black uppercase text-gray-500 block">Total Sales</span>
          <span className="text-xl sm:text-2xl font-black font-heading text-[#173FA8] mt-1 block">
            {formatRupee(metrics.sales)}
          </span>
          <span className="text-[10px] font-semibold text-green-700">Gullak Inflow</span>
        </div>

        <div className="doodle-card p-4 bg-white">
          <span className="text-[10px] font-black uppercase text-gray-500 block">Expenses</span>
          <span className="text-xl sm:text-2xl font-black font-heading text-[#EC70C8] mt-1 block">
            {formatRupee(metrics.expenses)}
          </span>
          <span className="text-[10px] font-semibold text-red-600">Shop Bills & Spends</span>
        </div>

        <div className="doodle-card p-4 bg-white">
          <span className="text-[10px] font-black uppercase text-gray-500 block">Credit Given</span>
          <span className="text-xl sm:text-2xl font-black font-heading text-[#102D7A] mt-1 block">
            {formatRupee(metrics.creditGiven)}
          </span>
          <span className="text-[10px] font-semibold text-orange-600">New Udhaar Extended</span>
        </div>

        <div className="doodle-card p-4 bg-white">
          <span className="text-[10px] font-black uppercase text-gray-500 block">Repayments</span>
          <span className="text-xl sm:text-2xl font-black font-heading text-[#20CFA0] mt-1 block">
            {formatRupee(metrics.paymentReceived)}
          </span>
          <span className="text-[10px] font-semibold text-green-700">Udhaar Returned</span>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Breakdown Bar Chart */}
        <div className="doodle-card p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-black text-sm text-[#173FA8]">
                Category Breakdown ({period})
              </h3>
              <p className="text-xs text-gray-500 font-semibold">Comparison of business flow</p>
            </div>
            <DoodleSparkle size={18} color="#FFD928" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 11, fontWeight: 700 }} stroke="#151515" />
                <YAxis tick={{ fontSize: 10, fontWeight: 600 }} stroke="#151515" />
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{
                    backgroundColor: '#FFF2CF',
                    border: '2px solid #151515',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} stroke="#151515" strokeWidth={1.5}>
                  {comparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Volume Distribution Pie Chart */}
        <div className="doodle-card p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-heading font-black text-sm text-[#173FA8]">
                Cashflow Distribution
              </h3>
              <p className="text-xs text-gray-500 font-semibold">Proportions of turnover</p>
            </div>
            <DoodleStar size={20} color="#EC70C8" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={35}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="#151515"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`pie-cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: '#FFF2CF',
                    border: '2px solid #151515',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }}
                />
                <Legend
                  formatter={(value) => <span className="text-xs font-bold text-gray-700">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
