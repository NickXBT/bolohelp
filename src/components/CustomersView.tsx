import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  MessageSquare, 
  History, 
  Trash2, 
  Edit3, 
  X, 
  ArrowUpRight, 
  ArrowDownRight,
  Phone,
  Sparkles,
  Check
} from 'lucide-react';
import { User, Customer, CustomerLedgerSummary, Transaction } from '../types';
import { storageService } from '../services/storageService';
import { soundEffects } from '../utils/sound';
import { DoodleStar, DoodleSparkle, DoodleShopkeeperAvatar } from '../utils/doodles';

interface CustomersViewProps {
  currentUser: User;
  onRefresh: () => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({ currentUser, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerLedgerSummary | null>(null);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [showCreditModal, setShowCreditModal] = useState<{ customer: Customer; type: 'credit_given' | 'payment_received' } | null>(null);

  // New & Edit customer form state
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustNotes, setNewCustNotes] = useState('');

  // Quick transaction form state
  const [amountInput, setAmountInput] = useState<number>(0);
  const [descInput, setDescInput] = useState('');

  const summaries = storageService.getCustomerSummaries(currentUser.id);
  const allTransactions = storageService.getTransactions(currentUser.id);

  // Filter customers by search term
  const filteredSummaries = summaries.filter(s => 
    s.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.customer.phone && s.customer.phone.includes(searchTerm))
  );

  const totalOutstandingAll = summaries.reduce((sum, s) => sum + s.pendingBalance, 0);

  // Handle Add Customer
  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    storageService.addCustomer({
      userId: currentUser.id,
      name: newCustName.trim(),
      phone: newCustPhone.trim() || undefined,
      notes: newCustNotes.trim() || undefined
    });

    soundEffects.playSuccess();
    setNewCustName('');
    setNewCustPhone('');
    setNewCustNotes('');
    setShowAddCustomerModal(false);
    onRefresh();
  };

  // Open Edit Customer
  const handleOpenEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setNewCustName(customer.name);
    setNewCustPhone(customer.phone || '');
    setNewCustNotes(customer.notes || '');
  };

  // Save Updated Customer
  const handleUpdateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer || !newCustName.trim()) return;

    storageService.updateCustomer({
      ...editingCustomer,
      name: newCustName.trim(),
      phone: newCustPhone.trim() || undefined,
      notes: newCustNotes.trim() || undefined
    });

    soundEffects.playSuccess();
    setEditingCustomer(null);
    setNewCustName('');
    setNewCustPhone('');
    setNewCustNotes('');
    onRefresh();
  };

  // Handle Record Credit or Payment for specific customer
  const handleSaveCustomerTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCreditModal || amountInput <= 0) return;

    storageService.addTransaction({
      userId: currentUser.id,
      type: showCreditModal.type,
      amount: amountInput,
      description: descInput || (showCreditModal.type === 'credit_given' ? 'Udhaar diya' : 'Payment wapas mila'),
      customerId: showCreditModal.customer.id,
      customerName: showCreditModal.customer.name,
      timestamp: new Date().toISOString(),
      source: 'manual',
      confirmationStatus: 'confirmed'
    });

    soundEffects.playSuccess();
    if (showCreditModal.type === 'payment_received') {
      soundEffects.triggerCelebration();
    }
    setAmountInput(0);
    setDescInput('');
    setShowCreditModal(null);
    onRefresh();
  };

  // Delete customer confirmation
  const handleDeleteCustomer = (customerId: string, name: string) => {
    if (window.confirm(`Kya aap sach mein customer "${name}" aur unka ledger delete karna chahte hain?`)) {
      storageService.deleteCustomer(customerId, currentUser.id);
      soundEffects.playMicStop();
      onRefresh();
      if (selectedCustomer?.customer.id === customerId) {
        setSelectedCustomer(null);
      }
    }
  };

  // Format currency
  const formatRupee = (val: number) => `₹${val.toLocaleString('en-IN')}`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="doodle-card-yellow p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-[#102D7A]">
              Customer Udhaar Khata (वही-खाता)
            </h2>
            <DoodleStar size={24} color="#173FA8" />
          </div>
          <p className="text-xs font-kalam font-bold text-gray-800 mt-1">
            Track customer credit, repayments and send WhatsApp reminders with zero hassle
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="bg-white p-3 rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] text-right flex-1 sm:flex-initial">
            <span className="text-[10px] font-black uppercase text-gray-600 block">Total Udhaar Baaki</span>
            <span className="text-xl font-black font-heading text-red-600">{formatRupee(totalOutstandingAll)}</span>
          </div>

          <button
            onClick={() => setShowAddCustomerModal(true)}
            className="bg-[#173FA8] hover:bg-[#102D7A] text-white font-black text-xs sm:text-sm py-3 px-4 rounded-2xl border-2 border-[#151515] shadow-[3px_3px_0px_#151515] flex items-center gap-2 active:translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-[#FFD928]" strokeWidth={3} />
            <span>Naya Grahak</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-5 h-5 text-gray-500 absolute left-4 top-3.5" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by customer name or mobile number (e.g. Ramesh, 987...)"
          className="w-full pl-11 pr-4 py-3 bg-white border-2 border-[#151515] rounded-2xl text-sm font-semibold outline-none shadow-[3px_3px_0px_#151515] focus:ring-2 focus:ring-[#173FA8]"
        />
      </div>

      {/* Customer Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSummaries.map((summary) => {
          const { customer, totalCredit, totalPaid, pendingBalance } = summary;
          const hasPending = pendingBalance > 0;

          return (
            <div
              key={customer.id}
              className="doodle-card p-5 bg-white flex flex-col justify-between hover:border-[#173FA8] transition"
            >
              <div>
                {/* Customer Card Top */}
                <div className="flex items-start justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#FFF2CF] border-2 border-[#151515] flex items-center justify-center font-black font-heading text-sm text-[#173FA8] shadow-[2px_2px_0px_#151515]">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-heading font-black text-base text-[#151515]">
                        {customer.name}
                      </h4>
                      {customer.phone && (
                        <p className="text-xs font-semibold text-gray-600 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#173FA8]" />
                          {customer.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditCustomer(customer)}
                      title="Edit customer details"
                      className="text-gray-400 hover:text-[#173FA8] p-1 rounded-lg transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(customer.id, customer.name)}
                      title="Delete customer"
                      className="text-gray-400 hover:text-red-600 p-1 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Financial Breakdown */}
                <div className="grid grid-cols-3 gap-2 my-3.5 text-center">
                  <div className="p-2 bg-[#FFF2CF] rounded-xl border border-[#151515]">
                    <span className="text-[10px] font-bold text-gray-600 block">Total Credit</span>
                    <span className="font-heading font-black text-xs text-[#151515]">{formatRupee(totalCredit)}</span>
                  </div>
                  <div className="p-2 bg-[#E8F8F3] rounded-xl border border-[#151515]">
                    <span className="text-[10px] font-bold text-gray-600 block">Paid</span>
                    <span className="font-heading font-black text-xs text-green-700">{formatRupee(totalPaid)}</span>
                  </div>
                  <div className={`p-2 rounded-xl border border-[#151515] ${hasPending ? 'bg-[#FFE8E8]' : 'bg-gray-100'}`}>
                    <span className="text-[10px] font-bold text-gray-600 block">Pending</span>
                    <span className={`font-heading font-black text-xs ${hasPending ? 'text-red-600' : 'text-gray-600'}`}>
                      {formatRupee(pendingBalance)}
                    </span>
                  </div>
                </div>

                {customer.notes && (
                  <p className="text-xs font-kalam font-bold text-gray-600 mb-3 bg-[#FFF2CF]/60 p-1.5 rounded-lg border border-dashed border-[#151515]">
                    📝 {customer.notes}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreditModal({ customer, type: 'credit_given' })}
                    className="py-1.5 px-2 bg-[#FFF2CF] hover:bg-[#FFD928] text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5 text-red-600" />
                    <span>+ Udhaar Den</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCreditModal({ customer, type: 'payment_received' })}
                    className="py-1.5 px-2 bg-[#20CFA0] hover:bg-[#1db88e] text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                  >
                    <ArrowDownRight className="w-3.5 h-3.5 text-[#102D7A]" />
                    <span>Payment Mila</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(summary)}
                    className="flex-1 py-1.5 px-2 bg-white hover:bg-gray-100 text-[#173FA8] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>History</span>
                  </button>

                  {hasPending && (
                    <a
                      href={`https://wa.me/91${customer.phone || '9876543210'}?text=${encodeURIComponent(
                        `Namaste ${customer.name} ji, ${currentUser.businessName} se aapka ₹${pendingBalance} ka udhaar balance baaki hai. Kripya samay par payment karein. Dhanyawad!`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-1.5 px-3 bg-[#25D366] text-white hover:bg-[#20ba59] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center justify-center gap-1 active:translate-y-0.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-white" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= MODAL: ADD NEW CUSTOMER ================= */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515]">
            <button
              onClick={() => setShowAddCustomerModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <h3 className="font-heading font-black text-lg text-[#173FA8] mb-1">
              Naya Grahak Jodein
            </h3>
            <p className="text-xs font-kalam font-bold text-gray-700 mb-4">
              Enter customer details for your shop credit register
            </p>

            <form onSubmit={handleCreateCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Customer Name: *
                </label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Mobile Number (Optional):
                </label>
                <input
                  type="tel"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="10-digit mobile number for WhatsApp reminders"
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Notes (Address / Landmark):
                </label>
                <input
                  type="text"
                  value={newCustNotes}
                  onChange={(e) => setNewCustNotes(e.target.value)}
                  placeholder="e.g. Lane 3, buys monthly ration"
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                <Check className="w-4 h-4 text-[#173FA8]" strokeWidth={3} />
                <span>Save Customer</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT CUSTOMER ================= */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515]">
            <button
              onClick={() => setEditingCustomer(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <h3 className="font-heading font-black text-lg text-[#173FA8] mb-1">
              Edit Grahak Details
            </h3>
            <p className="text-xs font-kalam font-bold text-gray-700 mb-4">
              Update name, phone number or shop location notes
            </p>

            <form onSubmit={handleUpdateCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Customer Name: *
                </label>
                <input
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Mobile Number:
                </label>
                <input
                  type="tel"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Notes / Landmark:
                </label>
                <input
                  type="text"
                  value={newCustNotes}
                  onChange={(e) => setNewCustNotes(e.target.value)}
                  placeholder="e.g. Lane 3, regular monthly buyer"
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                <Check className="w-4 h-4 text-[#173FA8]" strokeWidth={3} />
                <span>Save Changes</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CREDIT / PAYMENT ================= */}
      {showCreditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515]">
            <button
              onClick={() => setShowCreditModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <h3 className="font-heading font-black text-lg text-[#173FA8] mb-1">
              {showCreditModal.type === 'credit_given' ? 'Record Udhaar (Credit Given)' : 'Record Payment Received'}
            </h3>
            <p className="text-xs font-kalam font-bold text-gray-800 mb-4">
              Grahak: <span className="underline font-black">{showCreditModal.customer.name}</span>
            </p>

            <form onSubmit={handleSaveCustomerTransaction} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Amount (₹ Rupees): *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-black text-lg text-[#151515]">₹</span>
                  <input
                    type="number"
                    value={amountInput || ''}
                    onChange={(e) => setAmountInput(parseFloat(e.target.value) || 0)}
                    placeholder="Enter amount"
                    required
                    className="w-full pl-8 pr-3 py-2.5 bg-white border-2 border-[#151515] rounded-xl font-heading font-black text-lg text-[#173FA8] outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Item Details / Description:
                </label>
                <input
                  type="text"
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder={showCreditModal.type === 'credit_given' ? 'e.g. 5kg Atta, Oil tin' : 'e.g. Cash payment on counter'}
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <button
                type="submit"
                className={`w-full py-3 mt-3 font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5 ${
                  showCreditModal.type === 'credit_given'
                    ? 'bg-[#FFD928] hover:bg-[#FFE358] text-[#151515]'
                    : 'bg-[#20CFA0] hover:bg-[#1bb88d] text-[#151515]'
                }`}
              >
                <Check className="w-4 h-4 text-[#102D7A]" strokeWidth={3} />
                <span>Confirm & Save</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CUSTOMER TRANSACTION HISTORY ================= */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515] max-h-[85vh] flex flex-col">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <div>
              <h3 className="font-heading font-black text-xl text-[#173FA8]">
                {selectedCustomer.customer.name}'s Khata
              </h3>
              <p className="text-xs font-semibold text-gray-700 mt-0.5">
                Outstanding Balance: <span className="font-bold text-red-600">{formatRupee(selectedCustomer.pendingBalance)}</span>
              </p>
            </div>

            <div className="flex-1 overflow-y-auto my-4 space-y-2 pr-1">
              {allTransactions
                .filter(t => 
                  (t.customerId && t.customerId === selectedCustomer.customer.id) ||
                  (t.customerName && t.customerName.toLowerCase() === selectedCustomer.customer.name.toLowerCase())
                )
                .map(t => (
                  <div
                    key={t.id}
                    className="p-3 bg-white border-2 border-[#151515] rounded-xl flex items-center justify-between shadow-[2px_2px_0px_#151515]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border border-[#151515] ${
                          t.type === 'credit_given' ? 'bg-[#FFF2CF] text-[#151515]' : 'bg-[#20CFA0] text-[#151515]'
                        }`}>
                          {t.type === 'credit_given' ? 'Credit Given' : 'Payment Received'}
                        </span>
                        <span className="text-[11px] text-gray-500 font-semibold">
                          {new Date(t.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-gray-800 mt-1">
                        {t.description}
                      </p>
                    </div>

                    <span className={`font-heading font-black text-sm ${
                      t.type === 'credit_given' ? 'text-red-600' : 'text-green-700'
                    }`}>
                      {t.type === 'credit_given' ? '-' : '+'}{formatRupee(t.amount)}
                    </span>
                  </div>
                ))}
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="w-full py-2.5 bg-white hover:bg-gray-100 text-[#151515] font-black text-xs rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515]"
            >
              Close Ledger
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
