import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  AlertTriangle, 
  Check, 
  X, 
  Trash2, 
  Edit3,
  TrendingUp
} from 'lucide-react';
import { User, Product } from '../types';
import { storageService } from '../services/storageService';
import { soundEffects } from '../utils/sound';
import { DoodleStar, DoodleSparkle } from '../utils/doodles';

interface InventoryViewProps {
  currentUser: User;
  onRefresh: () => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ currentUser, onRefresh }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState<number>(10);
  const [unit, setUnit] = useState<'kg' | 'packet' | 'liter' | 'piece' | 'dozen'>('kg');
  const [purchasePrice, setPurchasePrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [threshold, setThreshold] = useState<number>(5);

  const products = storageService.getProducts(currentUser.id);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockCount = products.filter(p => p.quantity <= p.lowStockThreshold).length;

  // Handle Quick Adjust Quantity (+ / -)
  const adjustQuantity = (prod: Product, delta: number) => {
    const updated = { ...prod, quantity: Math.max(0, prod.quantity + delta) };
    storageService.updateProduct(updated);
    soundEffects.playMicStart();
    onRefresh();
  };

  // Handle Save
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingProduct) {
      storageService.updateProduct({
        ...editingProduct,
        name: name.trim(),
        quantity,
        unit,
        purchasePrice,
        sellingPrice,
        lowStockThreshold: threshold
      });
      setEditingProduct(null);
    } else {
      storageService.addProduct({
        userId: currentUser.id,
        name: name.trim(),
        quantity,
        unit,
        purchasePrice,
        sellingPrice,
        lowStockThreshold: threshold
      });
      setShowAddModal(false);
    }

    soundEffects.playSuccess();
    setName('');
    setQuantity(10);
    setPurchasePrice(0);
    setSellingPrice(0);
    setThreshold(5);
    onRefresh();
  };

  const handleDelete = (id: string, prodName: string) => {
    if (window.confirm(`Kya aap "${prodName}" ko stock se delete karna chahte hain?`)) {
      storageService.deleteProduct(id, currentUser.id);
      soundEffects.playMicStop();
      onRefresh();
    }
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setQuantity(p.quantity);
    setUnit(p.unit);
    setPurchasePrice(p.purchasePrice);
    setSellingPrice(p.sellingPrice);
    setThreshold(p.lowStockThreshold);
  };

  const formatRupee = (v: number) => `₹${v.toLocaleString('en-IN')}`;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

      {/* Header Banner */}
      <div className="doodle-card-yellow p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-[#102D7A]">
              Dukaan Stock & Inventory
            </h2>
            <DoodleStar size={24} color="#173FA8" />
          </div>
          <p className="text-xs font-kalam font-bold text-gray-800 mt-1">
            Track daily stock, items running low, purchase cost and margins
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {lowStockCount > 0 && (
            <div className="bg-[#FFE8E8] text-red-700 px-3 py-2 rounded-xl border-2 border-[#151515] text-xs font-black flex items-center gap-1.5 shadow-[2px_2px_0px_#151515]">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>{lowStockCount} Low Stock</span>
            </div>
          )}

          <button
            onClick={() => {
              setEditingProduct(null);
              setName('');
              setQuantity(10);
              setPurchasePrice(0);
              setSellingPrice(0);
              setThreshold(5);
              setShowAddModal(true);
            }}
            className="bg-[#173FA8] hover:bg-[#102D7A] text-white font-black text-xs sm:text-sm py-2.5 px-3.5 rounded-xl border-2 border-[#151515] shadow-[2px_2px_0px_#151515] flex items-center gap-1.5 active:translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-[#FFD928]" strokeWidth={3} />
            <span>+ Naya Samaan</span>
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
          placeholder="Search items in shop (e.g. Rice, Sugar, Oil, Salt...)"
          className="w-full pl-11 pr-4 py-3 bg-white border-2 border-[#151515] rounded-2xl text-sm font-semibold outline-none shadow-[3px_3px_0px_#151515] focus:ring-2 focus:ring-[#173FA8]"
        />
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((p) => {
          const isLow = p.quantity <= p.lowStockThreshold;
          const profitMargin = p.sellingPrice > p.purchasePrice ? p.sellingPrice - p.purchasePrice : 0;

          return (
            <div
              key={p.id}
              className={`doodle-card p-5 bg-white flex flex-col justify-between hover:border-[#173FA8] transition ${
                isLow ? 'bg-[#FFF8F8] border-red-500' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between pb-2 border-b border-gray-100">
                  <div>
                    <h4 className="font-heading font-black text-base text-[#151515]">
                      {p.name}
                    </h4>
                    <span className="text-[10px] font-bold text-gray-500 uppercase">
                      Unit: {p.unit}
                    </span>
                  </div>

                  {isLow && (
                    <span className="bg-[#FFE8E8] text-red-600 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-400">
                      Low Stock!
                    </span>
                  )}
                </div>

                {/* Quantity Box with Fast Adjust Buttons */}
                <div className="my-3 p-3 bg-[#FFF2CF] rounded-xl border border-[#151515] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase text-gray-600 block">Available Qty</span>
                    <span className="font-heading font-black text-xl text-[#102D7A]">
                      {p.quantity} <span className="text-xs font-bold">{p.unit}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => adjustQuantity(p, -1)}
                      className="w-8 h-8 rounded-lg bg-white border-2 border-[#151515] font-black text-sm hover:bg-gray-100 shadow-[1px_1px_0px_#151515] active:translate-y-0.5"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => adjustQuantity(p, 1)}
                      className="w-8 h-8 rounded-lg bg-[#FFD928] border-2 border-[#151515] font-black text-sm hover:bg-[#FFE358] shadow-[1px_1px_0px_#151515] active:translate-y-0.5"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => adjustQuantity(p, 5)}
                      className="w-8 h-8 rounded-lg bg-[#20CFA0] border-2 border-[#151515] font-black text-xs hover:bg-[#1bb88d] shadow-[1px_1px_0px_#151515] active:translate-y-0.5"
                    >
                      +5
                    </button>
                  </div>
                </div>

                {/* Price Details */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-1.5 rounded-lg border border-gray-200">
                    <span className="text-[10px] text-gray-500 block">Buy</span>
                    <span className="font-bold">{formatRupee(p.purchasePrice)}</span>
                  </div>
                  <div className="bg-white p-1.5 rounded-lg border border-gray-200">
                    <span className="text-[10px] text-gray-500 block">Sell</span>
                    <span className="font-bold text-[#173FA8]">{formatRupee(p.sellingPrice)}</span>
                  </div>
                  <div className="bg-[#E8F8F3] p-1.5 rounded-lg border border-[#20CFA0]">
                    <span className="text-[10px] text-green-700 block">Margin</span>
                    <span className="font-bold text-green-800">+{formatRupee(profitMargin)}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-1.5 pt-3 mt-3 border-t border-gray-100">
                <button
                  onClick={() => handleOpenEdit(p)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 transition"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id, p.name)}
                  className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= MODAL: ADD / EDIT PRODUCT ================= */}
      {(showAddModal || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-[#FFF2CF] border-[3px] border-[#151515] rounded-3xl p-6 shadow-[8px_8px_0px_#151515]">
            <button
              onClick={() => { setShowAddModal(false); setEditingProduct(null); }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-[#151515] flex items-center justify-center hover:bg-[#FFD928]"
            >
              <X className="w-4 h-4 text-[#151515]" />
            </button>

            <h3 className="font-heading font-black text-lg text-[#173FA8] mb-1">
              {editingProduct ? 'Edit Samaan' : 'Naya Item Stock Mein Jodein'}
            </h3>
            <p className="text-xs font-kalam font-bold text-gray-700 mb-4">
              Add product name, quantity and prices
            </p>

            <form onSubmit={handleSaveProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Product Name: *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. India Gate Basmati Rice"
                  required
                  className="w-full px-3.5 py-2.5 bg-white border-2 border-[#151515] rounded-xl text-sm font-semibold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Quantity: *
                  </label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                    required
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-sm font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Unit:
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value as any)}
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  >
                    <option value="kg">kg (Kilogram)</option>
                    <option value="packet">packet (Packet)</option>
                    <option value="liter">liter (Litre)</option>
                    <option value="piece">piece (Piece)</option>
                    <option value="dozen">dozen (Darjan)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Purchase Price (₹):
                  </label>
                  <input
                    type="number"
                    value={purchasePrice || ''}
                    onChange={(e) => setPurchasePrice(parseFloat(e.target.value) || 0)}
                    placeholder="Buy price"
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-[#151515] mb-1">
                    Selling Price (₹):
                  </label>
                  <input
                    type="number"
                    value={sellingPrice || ''}
                    onChange={(e) => setSellingPrice(parseFloat(e.target.value) || 0)}
                    placeholder="Sell price"
                    className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-[#151515] mb-1">
                  Low Stock Alert Threshold:
                </label>
                <input
                  type="number"
                  value={threshold}
                  onChange={(e) => setThreshold(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2 bg-white border-2 border-[#151515] rounded-xl text-xs font-bold outline-none shadow-[2px_2px_0px_#151515]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-3 bg-[#FFD928] hover:bg-[#FFE358] text-[#151515] font-black font-heading text-sm rounded-xl border-2 border-[#151515] shadow-[4px_4px_0px_#151515] flex items-center justify-center gap-2 active:translate-y-0.5"
              >
                <Check className="w-4 h-4 text-[#173FA8]" strokeWidth={3} />
                <span>Save Product</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
