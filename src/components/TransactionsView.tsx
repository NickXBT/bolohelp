import React, { useState, useMemo } from 'react';
import { 
  Receipt, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Trash2, 
  Edit3, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  X,
  Check,
  Sparkles
} from 'lucide-react';
import { User, Transaction, TransactionType } from '../types';
import { storageService } from '../services/storageService';
import { soundEffects } from '../utils/sound';
import { DoodleStar, DoodleSparkle, DoodleRupeeCoin } from '../utils/doodles';

interface TransactionsViewProps {
  currentUser: User;
  onRefresh: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({ currentUser, onRefresh }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Add / Edit Form State
  const [formType, setFormType] = useState<TransactionType>('sale');
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formDesc, setFormDesc] = useState('');
  const [formCustomer, setFormCustomer] = useState('');

  const transactions = storageService.getTransactions(currentUser.id);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekStart = now.getTime() - 7 * 86400000;
    const monthStart = now.getTime() - 30 * 86400000;

    return transactions.filter(t => {
      // Category filter
      if (activeCategory !== 'all' && t.type !== activeCategory) {
        return false;
      }

      // Date filter
      const tTime = new Date(t.timestamp).getTime();
      if (dateFilter === 'today' && tTime < todayStart) return false;
      if (dateFilter === 'week' && tTime < weekStart) return false;
      if (dateFilter === 'month' && tTime < monthStart) return false;

      // Search term
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesDesc = t.description.toLowerCase().includes(term);
        const matchesCust = t.customerName ? t.customerName.toLowerCase().includes(term) : false;
        const matchesAmount = t.amount.toString().includes(term);
        if (!matchesDesc && !matchesCust && !matchesAmount) return false;
      }

      return true;
    });
  }, [transactions, activeCategory, dateFilter, searchTerm]);

  // Handle Export CSV
  const handleExportCsv = () => {
    const csvContent = storageService.exportTransactionsCsv(currentUser.id);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bolohelp_transactions_${currentUser.username}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    soundEffects.playSuccess();
  };

  // Handle Delete
  const handleDelete = (id: string) => {
    if (window.confirm('Kya aap is transaction ko delete karna chahte hain?')) {
      storageService.deleteTransaction(id, currentUser.id);
      soundEffects.playMicStop();
      onRefresh();
    }
  };

  // Handle Open Edit Modal
  const handleOpenEdit = (tx: Transaction) => {
    setEditingTransaction(tx);
    setFormType(tx.type);
    setFormAmount(tx.amount);
    setFormDesc(tx.description);
    setFormCustomer(tx.customerName || '');
  };

  // Save New or Edited Transaction
  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (formAmount <= 0) return;

    let custId: string | undefined = undefined;
    if (formCustomer.trim() && (formType === 'credit_given' || formType === 'payment_received')) {
      const cust = storageService.getOrCreateCustomerByName(currentUser.id, formCustomer.trim());
      custId = cust.id;
    }

    if (editingTransaction) {
      storageService.updateTransaction({
        ...editingTransaction,
        type: formType,
        amount: formAmount,
        description: formDesc || `Manual ${formType}`,
        customerId: custId,
        customerName: formCustomer.trim() || undefined
      });
      soundEffects.playSuccess();
      setEditingTransaction(null);
    } else {
      storageService.addTransaction({
        userId: currentUser.id,
        type: formType,
        amount: formAmount,
        description: formDesc || `Manual ${formType}`,
        customerId: custId,
        customerName: formCustomer.trim() || undefined,
        timestamp: new Date().toISOString(),
        source: 'manual',
        confirmationStatus: 'confirmed'
      });
      soundEffects.playSuccess();
      setShowAddModal(false);
    }

    // Reset fields
    setFormAmount(0);
    setFormDesc('');
    setFormCustomer('');
    onRefresh();
  };

  const formatRupee = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  const categoryConfigs: Record<string, { label: string; color: string }> = {
    sale: { label: 'Sale', color: '#FFD928' },
    expense: { label: 'Expense', color: '#EC70C8' },
    credit_given: { label: 'Credit Given', color: '#FFF2CF' },
    payment_received: { label: 'Payment Received', color: '#20CFA0' }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="doodle-card-yellow p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-[#102D7A]">
              Transactions & Kharcha Diary
            </h2>
            <DoodleStar size={24} color="#173FA8" />
          </div>
          <p className="text-xs font-kalam font-bold text-gray-800 mt-1">
            Complete record of sales, shop expenses, customer credit and repayments
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Export CSV button */}
          <button
            onClick={handleExportCsv}
            className="bg-white hover:bg-gray-100 text-[#173FA8] font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1.5 active:translate-y-0.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Export</span>
          </button>

          {/* Add Manual Transaction */}
          <button
            onClick={() => {
              setEditingTransaction(null);
              setFormAmount(0);
              setFormDesc('');
              setFormCustomer('');
              setShowAddModal(true);
            }}
            className="bg-[#173FA8] hover:bg-[#102D7A] text-white font-black text-xs sm:text-sm py-2.5 px-3.5 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1.5 active:translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-[#FFD928]" strokeWidth={3} />
            <span>+ Manual Record</span>
          </button>
        </div>
      </div>

      {/* Category Tabs & Search Bar */}
      <div className="space-y-3">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Transactions' },
            { id: 'sale', label: 'Sales (बिक्री)' },
            { id: 'expense', label: 'Expenses (खर्चा)' },
            { id: 'credit_given', label: 'Credit Given (उधार)' },
            { id: 'payment_received', label: 'Payments Received (वापस)' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black font-heading border-2 border-[#151515] transition active:translate-y-0.5 ${
                activeCategory === cat.id
                  ? 'bg-[#173FA8] text-white shadow-[3px_3px_0px_#151515]'
                  : 'bg-white hover:bg-[#FFF2CF] text-[#151515] shadow-[2px_2px_0px_#151515]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Date Filter & Search Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by description, customer name or amount..."
              className="w-full pl-10 pr-3 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
            />
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]">
            <span className="text-[10px] font-bold text-gray-500 px-2">Date:</span>
            {(['all', 'today', 'week', 'month'] as const).map(f => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg capitalize transition ${
                  dateFilter === f ? 'bg-[#FFD928] text-[#151515] shadow-[1px_1px_0px_#151515]' : 'text-gray-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2.5">
        {filteredTransactions.length === 0 ? (
          <div className="doodle-card p-8 text-center bg-white">
            <Receipt className="w-10 h-10 text-gray-400 mx-auto mb-2" />
            <h4 className="font-heading font-black text-sm text-[#173FA8]">
              Koi record nahi mila
            </h4>
            <p className="text-xs font-kalam text-gray-600 font-bold mt-1">
              Mic dabayein aur boliye: "Aaj 1500 ki sale hui" ya manually record karein!
            </p>
          </div>
        ) : (
          filteredTransactions.map((tx) => {
            const isPositive = tx.type === 'sale' || tx.type === 'payment_received';
            const cfg = categoryConfigs[tx.type] || { label: tx.type, color: '#FFFFFF' };

            return (
              <div
                key={tx.id}
                className="doodle-card p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FFF2CF] transition"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl border-2 border-[#151515] flex items-center justify-center shrink-0 shadow-[2px_2px_0px_#151515]"
                    style={{ backgroundColor: cfg.color }}
                  >
                    {isPositive ? (
                      <ArrowUpRight className="w-5 h-5 text-green-800" strokeWidth={3} />
                    ) : (
                      <ArrowDownRight className="w-5 h-5 text-red-800" strokeWidth={3} />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded border border-[#151515] bg-white">
                        {cfg.label}
                      </span>
                      {tx.customerName && (
                        <span className="font-heading font-black text-xs text-[#173FA8]">
                          👤 {tx.customerName}
                        </span>
                      )}
                      <span className="text-[10px] text-gray-500 font-semibold flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(tx.timestamp).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-xs font-bold text-gray-800 mt-1">
                      {tx.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-gray-100">
                  <span className={`font-heading font-black text-base ${isPositive ? 'text-green-700' : 'text-red-700'}`}>
                    {isPositive ? '+' : '-'}{formatRupee(tx.amount)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(tx)}
                      title="Edit transaction"
                      className="p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-[#151515] transition"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-gray-600" />
                    </button>
                    <button
                      onClick={() => handleDelete(tx.id)}
                      title="Delete transaction"
                      className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 border border-transparent hover:border-red-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ================= MODAL: ADD / EDIT TRANSACTION ================= */}
      {(showAddModal || editingTransaction) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515]">
            <button
              onClick={() => { setShowAddModal(false); setEditingTransaction(null); }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <h3 className="font-heading font-black text-lg text-[#173FA8] mb-1">
              {editingTransaction ? 'Edit Transaction' : 'Naya Transaction Record'}
            </h3>
            <p className="text-xs font-kalam font-bold text-gray-700 mb-4">
              Enter transaction details manually
            </p>

            <form onSubmit={handleSaveTransaction} className="space-y-3.5">
              {/* Type Picker */}
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Type:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'sale', label: 'Sale (बिक्री)', color: '#FFD928' },
                    { id: 'expense', label: 'Expense (खर्चा)', color: '#EC70C8' },
                    { id: 'credit_given', label: 'Credit (उधार)', color: '#FFF2CF' },
                    { id: 'payment_received', label: 'Payment (वापस)', color: '#20CFA0' }
                  ].map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setFormType(b.id as TransactionType)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border-2 border-[#151515] transition truncate ${
                        formType === b.id
                          ? 'bg-[#173FA8] text-white shadow-[2px_2px_0px_#151515]'
                          : 'bg-white text-[#151515]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Amount (₹ Rupees): *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-black text-lg text-[#151515]">₹</span>
                  <input
                    type="number"
                    value={formAmount || ''}
                    onChange={(e) => setFormAmount(parseFloat(e.target.value) || 0)}
                    placeholder="Enter amount"
                    required
                    className="w-full pl-8 pr-3 py-2 bg-white border-2 border-[#151515] rounded-xl font-heading font-black text-lg text-[#173FA8] outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
              </div>

              {/* Customer (if credit/payment) */}
              {(formType === 'credit_given' || formType === 'payment_received' || formCustomer) && (
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Customer Name:
                  </label>
                  <input
                    type="text"
                    value={formCustomer}
                    onChange={(e) => setFormCustomer(e.target.value)}
                    placeholder="e.g. Ramesh Kumar"
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Description:
                </label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="e.g. Daily grocery sales, shop electric bill..."
                  className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-2 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                <Check className="w-4 h-4 text-[#173FA8]" strokeWidth={3} />
                <span>Save Transaction</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
