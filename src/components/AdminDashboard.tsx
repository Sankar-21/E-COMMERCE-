import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, OrderStatus, Order } from '../types';
import { 
  Package, 
  Plus, 
  Trash2, 
  Edit, 
  Settings, 
  Clock, 
  TrendingUp, 
  CheckCircle, 
  ShoppingBag, 
  Loader2, 
  MapPin, 
  ChevronRight, 
  X,
  PlusSquare,
  ClipboardList
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    products, 
    allOrders, 
    createProduct, 
    updateProduct, 
    deleteProduct, 
    updateOrderStatus,
    seedDefaultCatalog
  } = useStore();

  const [adminTab, setAdminTab] = useState<'inventory' | 'orders'>('inventory');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Form states
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pImage, setPImage] = useState('');

  // Submit product creation or edit
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice || !pStock || !pCategory.trim()) return;

    const priceNum = parseFloat(pPrice);
    const stockNum = parseInt(pStock);
    if (isNaN(priceNum) || priceNum < 0) return;
    if (isNaN(stockNum) || stockNum < 0) return;

    // Default image if empty
    const imgUrl = pImage.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';

    const pPayload = {
      name: pName.trim(),
      description: pDesc.trim(),
      price: priceNum,
      stock: stockNum,
      category: pCategory.trim(),
      image: imgUrl
    };

    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, pPayload);
      } else {
        await createProduct(pPayload);
      }
      resetForm();
    } catch (err) {
      console.error("Product submit failed:", err);
    }
  };

  const handleEditInit = (product: Product) => {
    setEditingProduct(product);
    setPName(product.name);
    setPDesc(product.description);
    setPPrice(String(product.price));
    setPStock(String(product.stock));
    setPCategory(product.category);
    setPImage(product.image);
    setShowProductForm(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setPName('');
    setPDesc('');
    setPPrice('');
    setPStock('');
    setPCategory('');
    setPImage('');
    setShowProductForm(false);
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to permanently delete "${name}" from the catalog?`)) {
      try {
        await deleteProduct(id);
      } catch (err) {
        console.error("Delete product failed:", err);
      }
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatus(orderId, status);
    } catch (err) {
      console.error("Status update failed:", err);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="py-4 space-y-6">
      
      {/* Admin Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink pb-5">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-ink-dark flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#1C1C1C]" />
            Curation Workspace Panel
          </h1>
          <p className="font-sans text-xs text-neutral-500">
            Secure inventory database pipelines, fulfillment management, and catalog indexing.
          </p>
        </div>

        {/* View toggler */}
        <div className="flex bg-[#FAF9F6] border border-ink p-1 rounded-none shrink-0 self-start sm:self-center">
          <button
            onClick={() => setAdminTab('inventory')}
            className={`flex items-center gap-1.5 text-micro font-bold px-4 py-2 rounded-none cursor-pointer transition-all ${
              adminTab === 'inventory' 
                ? 'bg-black text-white' 
                : 'text-neutral-500 hover:text-black'
            }`}
          >
            <PlusSquare className="w-3.5 h-3.5" />
            Catalog Inventory
          </button>
          <button
            onClick={() => setAdminTab('orders')}
            className={`flex items-center gap-1.5 text-micro font-bold px-4 py-2 rounded-none cursor-pointer transition-all ${
              adminTab === 'orders' 
                ? 'bg-black text-white' 
                : 'text-neutral-500 hover:text-black'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Orders Panel ({allOrders.length})
          </button>
        </div>
      </div>

      {adminTab === 'inventory' ? (
        <div className="space-y-6">
          
          {/* Create Button triggers form */}
          <div className="flex justify-between items-center bg-[#FAF9F6] rounded-none p-4 border border-ink">
            <div>
              <p className="font-serif italic text-base text-ink-dark">Curation Portfolio</p>
              <p className="font-sans text-xs text-neutral-400">Launch immediate stock to the global catalog.</p>
            </div>
            {!showProductForm && (
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    setSeeding(true);
                    try {
                      await seedDefaultCatalog();
                    } finally {
                      setSeeding(false);
                    }
                  }}
                  disabled={seeding}
                  className="flex items-center gap-1.5 bg-white hover:bg-[#FAF9F6] text-black border border-ink transition-colors py-2 px-4 rounded-none text-micro font-bold cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  {seeding ? 'Seeding...' : 'Seed Premium Curations'}
                </button>
                <button
                  onClick={() => { resetForm(); setShowProductForm(true); }}
                  className="flex items-center gap-1.5 bg-black hover:bg-neutral-800 text-white transition-colors py-2 px-4 rounded-none text-micro font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Register Object
                </button>
              </div>
            )}
          </div>

          {/* Form Overlay Area inside dashboard */}
          {showProductForm && (
            <div className="bg-white border border-ink rounded-none p-6 shadow-xs max-w-2xl space-y-5">
              <div className="flex justify-between items-center">
                <h3 className="font-serif italic text-md text-[#1C1C1C]">
                  {editingProduct ? 'Modify Curated Selection' : 'Register New Object'}
                </h3>
                <button onClick={resetForm} className="p-1 hover:bg-[#FAF9F6] rounded-none border border-ink">
                  <X className="w-4 h-4 text-ink-dark" />
                </button>
              </div>

              <form onSubmit={handleSubmitProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                
                {/* Product Name */}
                <div className="space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Object Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Minimalist Brass Dial"
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Category selection */}
                <div className="space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Exhibition Category *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Instruments, Brass, Desk"
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Unit Price */}
                <div className="space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Price (USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    placeholder="e.g. 520.00"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Stock limitation */}
                <div className="space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Consigned Pieces in Stock *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="e.g. 5"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Cover High-Res Image Url */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Cover Image URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="e.g. https://images.unsplash.com/..."
                    value={pImage}
                    onChange={(e) => setPImage(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Product Description */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="block text-micro font-bold text-gray-400">Aesthetic Overview & Description</label>
                  <textarea
                    rows={3}
                    placeholder="Provide description of the catalog piece accessory structural values, materials and dimensions."
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    className="w-full text-xs py-2 px-3 rounded-none border border-ink bg-white outline-none focus:border-black"
                  />
                </div>

                {/* Controls submissions */}
                <div className="sm:col-span-2 flex justify-end gap-3 pt-3 border-t border-ink">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="bg-white hover:bg-[#FAF9F6] border border-ink text-neutral-600 transition-colors py-2 px-4 rounded-none text-micro font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-black hover:bg-neutral-800 text-white transition-colors py-2.5 px-5 rounded-none text-micro font-bold cursor-pointer"
                  >
                    {editingProduct ? 'Commit Curation' : 'Confirm Registration'}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Current catalog records table */}
          <div className="border border-ink rounded-none overflow-hidden bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse divide-y divide-ink">
                <thead className="bg-[#FAF9F6] text-neutral-800 font-serif text-[10px] uppercase tracking-widest font-semibold border-b border-ink">
                  <tr>
                    <th className="p-4">Item Ref</th>
                    <th className="p-4">Exhibition Category</th>
                    <th className="p-4 text-right">Standard Price</th>
                    <th className="p-4 text-center">In Curation Stock</th>
                    <th className="p-4 text-right">Catalog Administration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-neutral-400 font-serif italic text-sm">
                        No product offerings currently indexing in curation databases.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#FAF9F6]/20 transition-all">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 border border-ink rounded-none bg-neutral-50 shrink-0 overflow-hidden">
                              <img src={product.image} alt={product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-serif italic font-semibold text-neutral-800 truncate max-w-[150px]">{product.name}</h4>
                              <p className="font-mono text-[9px] text-neutral-400">{product.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-neutral-500 py-0.5 px-2 bg-[#E8E6E1]/50 border border-ink rounded-none">
                            {product.category}
                          </span>
                        </td>
                        <td className="p-4 text-right font-serif italic text-sm text-neutral-950 font-normal">
                          ${product.price.toFixed(2)}
                        </td>
                        <td className="p-4 text-center">
                          <span className={`font-serif italic text-sm font-semibold ${
                            product.stock === 0 ? 'text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5' :
                            product.stock <= 3 ? 'text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5' :
                            'text-[#1C1C1C]'
                          }`}>
                            {product.stock} pcs
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditInit(product)}
                              className="p-1 px-2 border border-ink text-neutral-700 hover:text-black hover:bg-neutral-100 rounded-none transition-colors cursor-pointer"
                              title="Edit product info"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id, product.name)}
                              className="p-1 px-2 border border-rose-200 hover:border-rose-400 text-rose-600 hover:bg-rose-50 rounded-none transition-colors cursor-pointer"
                              title="Delete product item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-6">
          {/* Fulfillment Center orders list */}
          <div className="border border-ink bg-white shadow-xs rounded-none overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs border-collapse divide-y divide-ink">
                <thead className="bg-[#FAF9F6] text-neutral-800 font-serif text-[10px] uppercase tracking-widest font-semibold border-b border-ink">
                  <tr>
                    <th className="p-4">Selection Reference</th>
                    <th className="p-4">Customer Consignee</th>
                    <th className="p-4">Acquired Items List</th>
                    <th className="p-4 text-right font-semibold">Total Price</th>
                    <th className="p-4 text-right">Fulfillment Timelines</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink">
                  {allOrders.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-neutral-400 font-serif italic text-sm">
                        No purchase invoices logged in systems yet.
                      </td>
                    </tr>
                  ) : (
                    allOrders.map((order) => {
                      let recipientName = order.customerName;
                      let detailsPart = '';
                      if (order.customerName.includes('|')) {
                        const splitted = order.customerName.split('|');
                        recipientName = splitted[0].trim();
                        detailsPart = splitted.find(part => part.includes('Address:'))?.replace('Address:', '')?.trim() || '';
                      }

                      return (
                        <tr key={order.id} className="hover:bg-[#FAF9F6]/20 transition-all font-sans">
                          <td className="p-4">
                            <div className="space-y-1">
                              <span className="font-serif italic font-semibold text-neutral-900">{order.id}</span>
                              <div className="flex items-center gap-1 text-micro text-neutral-400 leading-none font-bold uppercase">
                                <Clock className="w-3 h-3 text-neutral-400" />
                                <span>{formatTimestamp(order.createdAt)}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-0.5">
                              <h4 className="font-serif italic font-semibold text-neutral-800 text-sm leading-tight">{recipientName}</h4>
                              <p className="text-neutral-500 text-[10px] font-mono leading-none">{order.customerEmail}</p>
                              {detailsPart && (
                                <p className="text-neutral-400 text-micro flex items-center gap-0.5 mt-1 font-bold uppercase leading-none">
                                  <MapPin className="w-3 h-3 text-neutral-300" />
                                  {detailsPart}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="p-4 max-w-[280px]">
                            <div className="space-y-1 text-neutral-600">
                              {order.items.map((item, idx) => (
                                <p key={idx} className="truncate text-xs">
                                  • {item.name} <span className="font-serif italic font-semibold text-[10px] text-neutral-400">(x{item.quantity})</span>
                                </p>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 text-right font-serif italic text-sm text-neutral-900 font-normal">
                            ${order.total.toFixed(2)}
                          </td>
                          <td className="p-4 text-right">
                            {/* Dropdown Select workflow */}
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                              className={`text-[10px] font-sans font-bold uppercase py-1 px-2.5 rounded-none border outline-none cursor-pointer ${
                                order.status === OrderStatus.PENDING ? 'bg-amber-50 text-amber-800 border-amber-300' :
                                order.status === OrderStatus.PROCESSING ? 'bg-blue-50 text-blue-800 border-blue-300' :
                                order.status === OrderStatus.SHIPPED ? 'bg-purple-50 text-purple-800 border-purple-300' :
                                order.status === OrderStatus.DELIVERED ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                'bg-neutral-100 text-neutral-500 border-neutral-300'
                              }`}
                            >
                              <option value={OrderStatus.PENDING}>Pending</option>
                              <option value={OrderStatus.PROCESSING}>Processing</option>
                              <option value={OrderStatus.SHIPPED}>Dispatched</option>
                              <option value={OrderStatus.DELIVERED}>Delivered</option>
                              <option value={OrderStatus.CANCELLED}>Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
