import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, Order } from '../types';
import { 
  Package, 
  Clock, 
  MapPin, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle,
  TrendingUp,
  ExternalLink,
  ShoppingBag
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const OrdersView: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { user, userOrders, loadingOrders, cancelUserOrder } = useStore();
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId(prev => prev === orderId ? null : orderId);
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm("Are you sure you want to cancel this order? This will restock the inventory items immediately.")) {
      return;
    }
    setCancellingId(orderId);
    try {
      await cancelUserOrder(orderId);
    } catch (err) {
      console.error("Order cancel failed:", err);
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-amber-50 text-amber-800 border-ink';
      case OrderStatus.PROCESSING:
        return 'bg-blue-50 text-blue-800 border-ink';
      case OrderStatus.SHIPPED:
        return 'bg-purple-50 text-purple-800 border-ink';
      case OrderStatus.DELIVERED:
        return 'bg-emerald-50 text-emerald-850 border-ink';
      case OrderStatus.CANCELLED:
        return 'bg-neutral-50 text-neutral-400 border-ink';
      default:
        return 'bg-neutral-50 text-neutral-600 border-ink';
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4 bg-white border border-ink p-8 rounded-sm">
        <Package className="w-10 h-10 text-neutral-400 mx-auto" />
        <h3 className="font-serif text-lg italic text-[#1C1C1C]">Please Sign In to Track Orders</h3>
        <p className="font-sans text-xs text-neutral-500">
          We need to verify your credentials to pull active purchase logs of your account securely.
        </p>
      </div>
    );
  }

  if (loadingOrders) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] gap-2">
        <div className="w-6 h-6 border-2 border-neutral-200 border-t-black rounded-full animate-spin" />
        <p className="font-sans text-xs text-neutral-400">Syncing active order streams...</p>
      </div>
    );
  }

  return (
    <div className="py-4 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl font-normal leading-tight tracking-tight text-ink-dark">Active Timelines</h1>
        <p className="font-sans text-xs text-neutral-500">Track purchase dispatch timelines, billing records, and curation lifecycles.</p>
      </div>

      {userOrders.length === 0 ? (
        <div className="border border-ink bg-white rounded-sm p-12 text-center max-w-sm mx-auto space-y-4">
          <div className="w-12 h-12 bg-[#FAF9F6] border border-ink text-neutral-400 rounded-full flex items-center justify-center mx-auto">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-base text-ink-dark">No Purchase History Found</h3>
            <p className="font-sans text-xs text-neutral-500 mt-1">
              You haven't requested any pieces yet. Browse our hardware storefront.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('catalog')}
            className="bg-black hover:bg-neutral-800 text-white transition-colors py-2.5 px-5 rounded-none text-micro font-bold cursor-pointer"
          >
            Go to Catalog
          </button>
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {userOrders.map((order) => {
            const isExpanded = expandedOrderId === order.id;

            // Extract real shipping name and details from recipient string
            let recipientPart = order.customerName;
            let addressPart = '';
            if (order.customerName.includes('|')) {
              const splitted = order.customerName.split('|');
              recipientPart = splitted[0].trim();
              addressPart = splitted.find(part => part.includes('Address:'))?.replace('Address:', '')?.trim() || '';
            }

            return (
              <div 
                key={order.id}
                className="bg-white border border-ink rounded-sm shadow-xs overflow-hidden transition-all"
              >
                
                {/* Order Summary Trigger Row */}
                <div 
                  onClick={() => toggleExpand(order.id)}
                  className="p-5 flex flex-col sm:flex-row justify-between sm:items-center gap-4 cursor-pointer hover:bg-[#FAF9F6]/40 transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="p-2.5 bg-[#FAF9F6] border border-ink rounded-none">
                      <Package className="w-4 h-4 text-neutral-700" />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-serif italic font-normal text-xs text-neutral-900">{order.id}</span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider py-0.5 px-2 border rounded-none ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-micro text-neutral-400 font-bold uppercase">
                        <Clock className="w-3 h-3" />
                        <span>Curated {formatTimestamp(order.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-ink">
                    <div className="flex flex-col sm:items-end">
                      <span className="text-micro text-neutral-400 font-bold uppercase tracking-widest leading-none">Total Value</span>
                      <span className="font-serif italic text-ink-dark text-lg mt-1">${order.total.toFixed(2)}</span>
                    </div>

                    <div className="text-neutral-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>

                </div>

                {/* Subheader and items expand block */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      className="overflow-hidden border-t border-ink"
                    >
                      <div className="p-5 bg-[#FAF9F6]/70 space-y-6">
                        
                        {/* Shipping details */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans border-b border-ink pb-4">
                          <div className="space-y-1">
                            <span className="text-micro text-neutral-400 font-bold uppercase tracking-widest">Recipient Information</span>
                            <p className="font-bold text-neutral-800">{recipientPart}</p>
                            <p className="text-neutral-500">{order.customerEmail}</p>
                          </div>
                          {addressPart && (
                            <div className="space-y-1">
                              <span className="text-micro text-neutral-400 font-bold uppercase tracking-widest">Fulfillment Destination</span>
                              <p className="text-neutral-750 flex items-start gap-1">
                                <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                                {addressPart}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Items details list */}
                        <div className="space-y-3">
                          <span className="block text-micro text-neutral-400 font-bold uppercase tracking-widest">Selected Hardware Selection</span>
                          <div className="divide-y divide-ink border border-ink overflow-hidden bg-white rounded-none">
                            {order.items.map((item) => (
                              <div key={item.productId} className="p-3 flex items-center justify-between gap-4 text-xs">
                                <div className="flex items-center gap-3">
                                  {item.image && (
                                    <div className="w-10 h-10 rounded-none border border-ink overflow-hidden bg-neutral-50 shrink-0">
                                      <img src={item.image} alt={item.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                    </div>
                                  )}
                                  <div>
                                    <h5 className="font-serif italic font-semibold text-neutral-800 text-sm">{item.name}</h5>
                                    <p className="font-sans text-neutral-400 text-[10px]">Qty {item.quantity} • ${item.price.toFixed(2)} each</p>
                                  </div>
                                </div>
                                <span className="font-serif italic text-sm text-neutral-800">
                                  ${(item.price * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Optional action triggers (Cancel Order) */}
                        {order.status === OrderStatus.PENDING && (
                          <div className="flex justify-end pt-2">
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              disabled={cancellingId === order.id}
                              className="bg-white hover:bg-neutral-50 border border-rose-300 text-rose-700 transition-all font-sans text-xs py-2 px-4 rounded-none cursor-pointer flex items-center gap-1 active:scale-95 duration-100"
                            >
                              <XCircle className="w-4 h-4 text-rose-500" />
                              {cancellingId === order.id ? 'Processing...' : 'Cancel Selection'}
                            </button>
                          </div>
                        )}

                        {order.status === OrderStatus.DELIVERED && (
                          <div className="flex justify-end items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" /> Hand-delivered on signature catalog confirmation.
                          </div>
                        )}

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
