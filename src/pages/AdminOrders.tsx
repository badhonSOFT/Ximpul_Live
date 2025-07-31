import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { useOrders, Order } from '@/hooks/useOrders';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { 
  Eye, Copy, RefreshCw, Search, Filter, Calendar, 
  Package, Truck, CheckCircle, AlertTriangle, Clock, 
  CreditCard, MapPin, FileText, User, Phone, Mail, 
  X, ArrowUpRight, Trash2
} from 'lucide-react';
import { toast } from 'sonner';

export const AdminOrders = () => {
  const { orders, isLoading, updateOrderStatus, updatePaymentStatus, updateTrackingInfo, fetchOrders, deleteOrder } = useOrders();
  const { adminUser } = useAdminAuth();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusUpdateNotes, setStatusUpdateNotes] = useState('');
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [pendingStatusUpdate, setPendingStatusUpdate] = useState<{orderId: string, newStatus: string} | null>(null);
  const [paymentStatusNotes, setPaymentStatusNotes] = useState('');
  const [isPaymentStatusDialogOpen, setIsPaymentStatusDialogOpen] = useState(false);
  const [pendingPaymentStatusUpdate, setPendingPaymentStatusUpdate] = useState<{orderId: string, newStatus: string} | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);


  // Order statistics
  const orderStats = {
    total: orders.length,
    pending: orders.filter(order => order.order_status === 'pending').length,
    processing: orders.filter(order => order.order_status === 'processing').length,
    shipped: orders.filter(order => order.order_status === 'shipped').length,
    delivered: orders.filter(order => order.order_status === 'delivered').length,
    cancelled: orders.filter(order => order.order_status === 'cancelled').length,
  };

  // Filter orders based on status and search term
  const filteredOrders = orders.filter(order => {
    const matchesStatus = statusFilter === 'all' || order.order_status === statusFilter;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      order.customer_name.toLowerCase().includes(searchLower) ||
      order.customer_phone.includes(searchTerm) ||
      String(order.order_id).toLowerCase().includes(searchLower) ||
      (order.customer_email && order.customer_email.toLowerCase().includes(searchLower));
    return matchesStatus && matchesSearch;
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    setPendingStatusUpdate({ orderId, newStatus });
    setIsStatusDialogOpen(true);
  };

  const confirmStatusUpdate = async () => {
    if (adminUser && pendingStatusUpdate) {
      await updateOrderStatus(pendingStatusUpdate.orderId, pendingStatusUpdate.newStatus, adminUser.id, statusUpdateNotes);
      setStatusUpdateNotes('');
      setIsStatusDialogOpen(false);
      setPendingStatusUpdate(null);
    }
  };

  const handlePaymentStatusChange = (orderId: string, newStatus: string) => {
    setPendingPaymentStatusUpdate({ orderId, newStatus });
    setIsPaymentStatusDialogOpen(true);
  };

  const confirmPaymentStatusUpdate = async () => {
    if (adminUser && pendingPaymentStatusUpdate) {
      await updatePaymentStatus(pendingPaymentStatusUpdate.orderId, pendingPaymentStatusUpdate.newStatus, adminUser.id, paymentStatusNotes);
      setPaymentStatusNotes('');
      setIsPaymentStatusDialogOpen(false);
      setPendingPaymentStatusUpdate(null);
    }
  };

  const handleDeleteOrder = (order: Order) => {
    setOrderToDelete(order);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteOrder = async () => {
    if (orderToDelete) {
      await deleteOrder(orderToDelete.id);
      setIsDeleteDialogOpen(false);
      setOrderToDelete(null);
    }
  };



  const copyOrderId = async (orderId: string) => {
    try {
      await navigator.clipboard.writeText(orderId);
      toast.success('Order ID copied to clipboard');
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = orderId;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Order ID copied to clipboard');
    }
  };

  const OrderStatusBadge = ({ status }: { status: string }) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      pending_payment: 'bg-orange-100 text-orange-800 border border-orange-200',
      processing: 'bg-blue-100 text-blue-800 border border-blue-200',
      shipped: 'bg-purple-100 text-purple-800 border border-purple-200',
      delivered: 'bg-green-100 text-green-800 border border-green-200',
      cancelled: 'bg-red-100 text-red-800 border border-red-200'
    };
    
    const icons = {
      pending: <Clock className="w-3 h-3 mr-1" />,
      pending_payment: <CreditCard className="w-3 h-3 mr-1" />,
      processing: <Package className="w-3 h-3 mr-1" />,
      shipped: <Truck className="w-3 h-3 mr-1" />,
      delivered: <CheckCircle className="w-3 h-3 mr-1" />,
      cancelled: <X className="w-3 h-3 mr-1" />
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800 border border-gray-200'}`}>
        {icons[status]}
        {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
      </span>
    );
  };

  const PaymentStatusBadge = ({ status }: { status: string }) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      completed: 'bg-green-100 text-green-800 border border-green-200',
      failed: 'bg-red-100 text-red-800 border border-red-200',
      refunded: 'bg-gray-100 text-gray-800 border border-gray-200'
    };
    
    const icons = {
      pending: <Clock className="w-3 h-3 mr-1" />,
      completed: <CheckCircle className="w-3 h-3 mr-1" />,
      failed: <AlertTriangle className="w-3 h-3 mr-1" />,
      refunded: <ArrowUpRight className="w-3 h-3 mr-1" />
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800 border border-gray-200'}`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <RefreshCw className="h-8 w-8 text-primary animate-spin mb-2" />
          <p className="text-lg font-medium">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          <p className="text-gray-500 mt-1">View and manage customer orders</p>
        </div>
        <Button 
          onClick={handleRefresh} 
          variant="outline" 
          className="flex items-center gap-2"
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Order Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-2xl font-bold">{orderStats.total}</p>
              </div>
              <div className="p-2 bg-gray-100 rounded-full">
                <Package className="h-5 w-5 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{orderStats.pending}</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-full">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Processing</p>
                <p className="text-2xl font-bold text-blue-600">{orderStats.processing}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Shipped</p>
                <p className="text-2xl font-bold text-purple-600">{orderStats.shipped}</p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Delivered</p>
                <p className="text-2xl font-bold text-green-600">{orderStats.delivered}</p>
              </div>
              <div className="p-2 bg-green-100 rounded-full">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white shadow-sm hover:shadow transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Cancelled</p>
                <p className="text-2xl font-bold text-red-600">{orderStats.cancelled}</p>
              </div>
              <div className="p-2 bg-red-100 rounded-full">
                <X className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-sm hover:shadow transition-shadow">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, phone, email, or order ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="pending_payment">Pending Payment</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Tabs */}
      <Card className="shadow-sm hover:shadow transition-shadow overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle>Orders Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({orderStats.pending})</TabsTrigger>
              <TabsTrigger value="processing">Processing ({orderStats.processing})</TabsTrigger>
              <TabsTrigger value="shipped">Shipped ({orderStats.shipped})</TabsTrigger>
              <TabsTrigger value="delivered">Delivered ({orderStats.delivered})</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled ({orderStats.cancelled})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-6">
              <div className="space-y-4">
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-900">No orders found</h3>
                    <p className="text-gray-500 mt-1">Try adjusting your search to find what you're looking for.</p>
                  </div>
                ) : (
                  filteredOrders.map((order) => (
                <div key={order.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors shadow-sm">
                  <div className="flex flex-col gap-4">
                    {/* Header with Order ID and Customer */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b">
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-xl text-gray-900">{order.customer_name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-600">Order ID:</span>
                          <button 
                            onClick={() => copyOrderId(order.order_id)}
                            className="text-primary hover:text-primary/80 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-flex items-center gap-1 hover:bg-gray-200 transition-colors"
                          >
                            {order.order_id}
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        
                        {/* Status Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-600 min-w-[80px]">Order Status:</span>
                            <div className="flex items-center gap-2">
                              <OrderStatusBadge status={order.order_status} />
                              <Select onValueChange={(value) => handleStatusChange(order.id, value)}>
                                <SelectTrigger className="w-32 h-8">
                                  <SelectValue placeholder="Update" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="processing">Processing</SelectItem>
                                  <SelectItem value="shipped">Shipped</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-gray-600 min-w-[90px]">Payment Status:</span>
                            <div className="flex items-center gap-2">
                              <PaymentStatusBadge status={order.payment_status} />
                              <Select onValueChange={(value) => handlePaymentStatusChange(order.id, value)}>
                                <SelectTrigger className="w-32 h-8">
                                  <SelectValue placeholder="Update" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="failed">Failed</SelectItem>
                                  <SelectItem value="refunded">Refunded</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                              <Eye className="w-4 h-4 mr-2" /> View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl">
                            <DialogHeader>
                              <DialogTitle>Order Details</DialogTitle>
                              <DialogDescription>Order ID: {order.order_id}</DialogDescription>
                            </DialogHeader>
                            {selectedOrder && (
                              <Tabs defaultValue="details">
                                <TabsList className="grid grid-cols-3 mb-4">
                                  <TabsTrigger value="details">Order Details</TabsTrigger>
                                  <TabsTrigger value="customer">Customer Info</TabsTrigger>
                                  <TabsTrigger value="actions">Actions</TabsTrigger>
                                </TabsList>
                                
                                <TabsContent value="details" className="space-y-4">
                                  <div className="grid grid-cols-2 gap-6">
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">Order Information</CardTitle>
                                      </CardHeader>
                                      <CardContent className="text-sm space-y-2">
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Order ID:</span>
                                          <span className="font-mono text-xs">{selectedOrder.order_id}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Status:</span>
                                          <OrderStatusBadge status={selectedOrder.order_status} />
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Payment Status:</span>
                                          <PaymentStatusBadge status={selectedOrder.payment_status} />
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Date:</span>
                                          <span>{new Date(selectedOrder.created_at).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Payment Method:</span>
                                          <span>{selectedOrder.payment_method}</span>
                                        </div>
                                        {selectedOrder.payment_transaction_id && (
                                          <div className="flex justify-between">
                                            <span className="text-gray-500">Transaction ID:</span>
                                            <span className="font-mono text-xs">{selectedOrder.payment_transaction_id}</span>
                                          </div>
                                        )}
                                        {selectedOrder.tracking_number && (
                                          <div className="flex justify-between">
                                            <span className="text-gray-500">Tracking Number:</span>
                                            <span className="font-mono text-xs">{selectedOrder.tracking_number}</span>
                                          </div>
                                        )}
                                        {selectedOrder.estimated_delivery && (
                                          <div className="flex justify-between">
                                            <span className="text-gray-500">Est. Delivery:</span>
                                            <span>{selectedOrder.estimated_delivery}</span>
                                          </div>
                                        )}
                                      </CardContent>
                                    </Card>
                                    
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">Product Details</CardTitle>
                                      </CardHeader>
                                      <CardContent className="text-sm space-y-2">
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Edition:</span>
                                          <span>{selectedOrder.selected_edition}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-gray-500">Color:</span>
                                          <span>{selectedOrder.selected_color}</span>
                                        </div>
                                        {selectedOrder.selected_accessories && selectedOrder.selected_accessories.length > 0 && (
                                          <div>
                                            <span className="text-gray-500">Accessories:</span>
                                            <ul className="list-disc list-inside mt-1 pl-2">
                                              {selectedOrder.selected_accessories.map((acc, idx) => (
                                                <li key={idx}>{acc}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}
                                        <div>
                                          <span className="text-gray-500">Engraving:</span>
                                          {selectedOrder.engraving_text ? (
                                            <div className="mt-1 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                              <div className="flex items-center gap-2 mb-2">
                                                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded font-bold">ENGRAVED</span>
                                              </div>
                                              <p className="font-bold text-gray-900 text-lg">"{selectedOrder.engraving_text}"</p>
                                            </div>
                                          ) : (
                                            <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                              <p className="text-gray-500 italic">No engraving requested</p>
                                            </div>
                                          )}
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>
                                  
                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm font-medium">Order Summary</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="space-y-1">
                                        <div className="flex justify-between text-sm">
                                          <span>Subtotal:</span>
                                          <span>{selectedOrder.subtotal.toLocaleString()} BDT</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                          <span>Delivery Fee:</span>
                                          <span>{selectedOrder.delivery_fee.toLocaleString()} BDT</span>
                                        </div>
                                        <div className="border-t mt-2 pt-2 flex justify-between font-medium">
                                          <span>Total:</span>
                                          <span>{selectedOrder.total_amount.toLocaleString()} BDT</span>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                  
                                  {selectedOrder.admin_notes && (
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">Admin Notes</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <p className="text-sm bg-gray-50 p-3 rounded">{selectedOrder.admin_notes}</p>
                                      </CardContent>
                                    </Card>
                                  )}
                                </TabsContent>
                                
                                <TabsContent value="customer">
                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm font-medium">Customer Information</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-gray-400" />
                                            <span className="font-medium">{selectedOrder.customer_name}</span>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-gray-400" />
                                            <span>{selectedOrder.customer_phone}</span>
                                          </div>
                                          {selectedOrder.customer_email && (
                                            <div className="flex items-center gap-2">
                                              <Mail className="h-4 w-4 text-gray-400" />
                                              <span>{selectedOrder.customer_email}</span>
                                            </div>
                                          )}
                                        </div>
                                        
                                        <div>
                                          <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                                            <span className="whitespace-pre-wrap">{selectedOrder.customer_address}</span>
                                          </div>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </TabsContent>
                                
                                <TabsContent value="actions">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">Update Order Status</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-4">
                                          <div>
                                            <Label className="mb-2 block">Current Status:</Label>
                                            <OrderStatusBadge status={selectedOrder.order_status} />
                                          </div>
                                          <div>
                                            <Label className="mb-2 block">Change Status To:</Label>
                                            <Select onValueChange={(value) => handleStatusChange(selectedOrder.id, value)}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select new status" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="processing">Processing</SelectItem>
                                                <SelectItem value="shipped">Shipped</SelectItem>
                                                <SelectItem value="delivered">Delivered</SelectItem>
                                                <SelectItem value="cancelled">Cancelled</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>
                                        </div>
                                      </CardContent>
                                    </Card>
                                    
                                    <Card>
                                      <CardHeader className="pb-2">
                                        <CardTitle className="text-sm font-medium">Update Payment Status</CardTitle>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-4">
                                          <div>
                                            <Label className="mb-2 block">Current Status:</Label>
                                            <PaymentStatusBadge status={selectedOrder.payment_status} />
                                          </div>
                                          <div>
                                            <Label className="mb-2 block">Change Status To:</Label>
                                            <Select onValueChange={(value) => handlePaymentStatusChange(selectedOrder.id, value)}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select new status" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="pending">Pending</SelectItem>
                                                <SelectItem value="completed">Completed</SelectItem>
                                                <SelectItem value="failed">Failed</SelectItem>
                                                <SelectItem value="refunded">Refunded</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>
                                </TabsContent>
                              </Tabs>
                            )}
                          </DialogContent>
                        </Dialog>
                        
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => handleDeleteOrder(order)}
                          className="flex items-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                      
                    {/* Order Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-600 font-medium">
                          <Calendar className="h-4 w-4" />
                          <span>Order Date</span>
                        </div>
                        <p className="text-gray-900 font-medium">
                          {new Date(order.created_at).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-600 font-medium">
                          <User className="h-4 w-4" />
                          <span>Customer Info</span>
                        </div>
                        <div className="space-y-1">
                          <p className="flex items-center gap-2 text-gray-900">
                            <Phone className="h-3.5 w-3.5 text-gray-400" />
                            <span>{order.customer_phone}</span>
                          </p>
                          {order.customer_email && (
                            <p className="flex items-center gap-2 text-gray-900">
                              <Mail className="h-3.5 w-3.5 text-gray-400" />
                              <span className="text-sm">{order.customer_email}</span>
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-600 font-medium">
                          <Package className="h-4 w-4" />
                          <span>Product Details</span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-gray-900"><span className="font-medium">Edition:</span> {order.selected_edition}</p>
                          <p className="text-gray-900"><span className="font-medium">Color:</span> {order.selected_color}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-600 font-medium">
                          <CreditCard className="h-4 w-4" />
                          <span>Payment Info</span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-gray-900"><span className="font-medium">Method:</span> {order.payment_method}</p>
                          <p className="font-bold text-xl text-primary">{order.total_amount.toLocaleString()} BDT</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                  ))
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="pending" className="mt-6">
              <div className="space-y-4">
                {orders.filter(order => order.order_status === 'pending').map((order) => (
                  <div key={order.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors shadow-sm">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-xl text-gray-900">{order.customer_name}</h3>
                            <div className="flex gap-2">
                              <OrderStatusBadge status={order.order_status} />
                              <PaymentStatusBadge status={order.payment_status} />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-600">Order ID:</span>
                            <button 
                              onClick={() => copyOrderId(order.id)}
                              className="text-primary hover:text-primary/80 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-flex items-center gap-1 hover:bg-gray-200 transition-colors"
                            >
                              {order.id}
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col md:flex-row gap-2">
                          <Select onValueChange={(value) => handleStatusChange(order.id, value)}>
                            <SelectTrigger className="w-full md:w-40">
                              <SelectValue placeholder="Update Order Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <Select onValueChange={(value) => handlePaymentStatusChange(order.id, value)}>
                            <SelectTrigger className="w-full md:w-40">
                              <SelectValue placeholder="Update Payment Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="failed">Failed</SelectItem>
                              <SelectItem value="refunded">Refunded</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-gray-600 font-medium">
                            <Calendar className="h-4 w-4" />
                            <span>Order Date</span>
                          </div>
                          <p className="text-gray-900 font-medium">
                            {new Date(order.created_at).toLocaleDateString('en-US', { 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-gray-600 font-medium">
                            <User className="h-4 w-4" />
                            <span>Customer Info</span>
                          </div>
                          <div className="space-y-1">
                            <p className="flex items-center gap-2 text-gray-900">
                              <Phone className="h-3.5 w-3.5 text-gray-400" />
                              <span>{order.customer_phone}</span>
                            </p>
                            {order.customer_email && (
                              <p className="flex items-center gap-2 text-gray-900">
                                <Mail className="h-3.5 w-3.5 text-gray-400" />
                                <span className="text-sm">{order.customer_email}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-gray-600 font-medium">
                            <Package className="h-4 w-4" />
                            <span>Product Details</span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-gray-900"><span className="font-medium">Edition:</span> {order.selected_edition}</p>
                            <p className="text-gray-900"><span className="font-medium">Color:</span> {order.selected_color}</p>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-gray-600 font-medium">
                            <CreditCard className="h-4 w-4" />
                            <span>Payment Info</span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-gray-900"><span className="font-medium">Method:</span> {order.payment_method}</p>
                            <p className="font-bold text-xl text-primary">{order.total_amount.toLocaleString()} BDT</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            {['processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
              <TabsContent key={status} value={status} className="mt-6">
                <div className="space-y-4">
                  {orders.filter(order => order.order_status === status).map((order) => (
                    <div key={order.id} className="border rounded-lg p-6 hover:bg-gray-50 transition-colors shadow-sm">
                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b">
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                              <h3 className="font-semibold text-xl text-gray-900">{order.customer_name}</h3>
                              <div className="flex gap-2">
                                <OrderStatusBadge status={order.order_status} />
                                <PaymentStatusBadge status={order.payment_status} />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-600">Order ID:</span>
                              <button 
                                onClick={() => copyOrderId(order.id)}
                                className="text-primary hover:text-primary/80 font-mono text-sm bg-gray-100 px-2 py-1 rounded inline-flex items-center gap-1 hover:bg-gray-200 transition-colors"
                              >
                                {order.id}
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <div className="flex flex-col md:flex-row gap-2">
                            <Select onValueChange={(value) => handleStatusChange(order.id, value)}>
                              <SelectTrigger className="w-full md:w-40">
                                <SelectValue placeholder="Update Order Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="processing">Processing</SelectItem>
                                <SelectItem value="shipped">Shipped</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Select onValueChange={(value) => handlePaymentStatusChange(order.id, value)}>
                              <SelectTrigger className="w-full md:w-40">
                                <SelectValue placeholder="Update Payment Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="failed">Failed</SelectItem>
                                <SelectItem value="refunded">Refunded</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-600 font-medium">
                              <Calendar className="h-4 w-4" />
                              <span>Order Date</span>
                            </div>
                            <p className="text-gray-900 font-medium">
                              {new Date(order.created_at).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-600 font-medium">
                              <User className="h-4 w-4" />
                              <span>Customer Info</span>
                            </div>
                            <div className="space-y-1">
                              <p className="flex items-center gap-2 text-gray-900">
                                <Phone className="h-3.5 w-3.5 text-gray-400" />
                                <span>{order.customer_phone}</span>
                              </p>
                              {order.customer_email && (
                                <p className="flex items-center gap-2 text-gray-900">
                                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                                  <span className="text-sm">{order.customer_email}</span>
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-600 font-medium">
                              <Package className="h-4 w-4" />
                              <span>Product Details</span>
                            </div>
                            <div className="space-y-1">
                              <p className="text-gray-900"><span className="font-medium">Edition:</span> {order.selected_edition}</p>
                              <p className="text-gray-900"><span className="font-medium">Color:</span> {order.selected_color}</p>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-gray-600 font-medium">
                              <CreditCard className="h-4 w-4" />
                              <span>Payment Info</span>
                            </div>
                            <div className="space-y-1">
                              <p className="text-gray-900"><span className="font-medium">Method:</span> {order.payment_method}</p>
                              <p className="font-bold text-xl text-primary">{order.total_amount.toLocaleString()} BDT</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Status Update Dialog */}
      <Dialog 
        open={isStatusDialogOpen} 
        onOpenChange={(open) => {
          setIsStatusDialogOpen(open);
          if (!open) {
            // Force cleanup of any stray elements
            document.body.style.pointerEvents = '';
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Order Status</DialogTitle>
            <DialogDescription>Change the status of this order and add optional notes</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2">
              <Label>New Status:</Label>
              {pendingStatusUpdate && <OrderStatusBadge status={pendingStatusUpdate.newStatus} />}
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about this status change..."
                value={statusUpdateNotes}
                onChange={(e) => setStatusUpdateNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsStatusDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmStatusUpdate}>Confirm Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Status Update Dialog */}
      <Dialog 
        open={isPaymentStatusDialogOpen} 
        onOpenChange={(open) => {
          setIsPaymentStatusDialogOpen(open);
          if (!open) {
            document.body.style.pointerEvents = '';
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Payment Status</DialogTitle>
            <DialogDescription>Change the payment status of this order and add optional notes</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2">
              <Label>New Payment Status:</Label>
              {pendingPaymentStatusUpdate && <PaymentStatusBadge status={pendingPaymentStatusUpdate.newStatus} />}
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentNotes">Notes (Optional)</Label>
              <Textarea
                id="paymentNotes"
                placeholder="Add any notes about this payment status change..."
                value={paymentStatusNotes}
                onChange={(e) => setPaymentStatusNotes(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentStatusDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmPaymentStatusUpdate}>Confirm Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={isDeleteDialogOpen} 
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open);
          if (!open) {
            setOrderToDelete(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {orderToDelete && (
            <div className="py-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="font-medium text-red-800">Order Details</span>
                </div>
                <div className="space-y-1 text-sm text-red-700">
                  <p><strong>Order ID:</strong> {orderToDelete.order_id}</p>
                  <p><strong>Customer:</strong> {orderToDelete.customer_name}</p>
                  <p><strong>Amount:</strong> {orderToDelete.total_amount.toLocaleString()} BDT</p>
                  <p><strong>Status:</strong> {orderToDelete.order_status}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteOrder}>
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Permanently
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
};
