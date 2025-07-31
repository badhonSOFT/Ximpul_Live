import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOrders, Order } from '@/hooks/useOrders';
import { 
  User, Mail, Phone, Package, Search, RefreshCw, 
  Calendar, MapPin, ShoppingBag, ChevronRight, Eye
} from 'lucide-react';

interface Customer {
  name: string;
  phone: string;
  email: string | null;
  address: string;
  orders: Order[];
  totalSpent: number;
  lastOrderDate: string;
}

export const AdminCustomers = () => {
  const { orders, isLoading, fetchOrders } = useOrders();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Process orders to get unique customers
  useEffect(() => {
    if (!orders.length) return;

    const customerMap = new Map<string, Customer>();
    
    orders.forEach(order => {
      const phone = order.customer_phone;
      
      if (customerMap.has(phone)) {
        // Add order to existing customer
        const customer = customerMap.get(phone)!;
        customer.orders.push(order);
        customer.totalSpent += order.total_amount;
        
        // Update last order date if this order is more recent
        const orderDate = new Date(order.created_at);
        const lastOrderDate = new Date(customer.lastOrderDate);
        if (orderDate > lastOrderDate) {
          customer.lastOrderDate = order.created_at;
        }
      } else {
        // Create new customer
        customerMap.set(phone, {
          name: order.customer_name,
          phone: order.customer_phone,
          email: order.customer_email,
          address: order.customer_address,
          orders: [order],
          totalSpent: order.total_amount,
          lastOrderDate: order.created_at
        });
      }
    });
    
    // Convert map to array and sort by most recent order
    const customersArray = Array.from(customerMap.values());
    customersArray.sort((a, b) => new Date(b.lastOrderDate).getTime() - new Date(a.lastOrderDate).getTime());
    
    setCustomers(customersArray);
  }, [orders]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Filter customers based on search term
  const filteredCustomers = customers.filter(customer => {
    const searchLower = searchTerm.toLowerCase();
    return (
      customer.name.toLowerCase().includes(searchLower) ||
      customer.phone.includes(searchTerm) ||
      (customer.email && customer.email.toLowerCase().includes(searchLower)) ||
      customer.address.toLowerCase().includes(searchLower)
    );
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <RefreshCw className="h-8 w-8 text-primary animate-spin mb-2" />
          <p className="text-lg font-medium">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 mt-1">View and manage your customer base</p>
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

      {/* Customer Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-sm hover:shadow transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Total Customers</p>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm hover:shadow transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Total Orders</p>
                <p className="text-2xl font-bold">{orders.length}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm hover:shadow transition-shadow">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Total Revenue</p>
                <p className="text-2xl font-bold">
                  {orders.reduce((sum, order) => sum + order.total_amount, 0).toLocaleString()} BDT
                </p>
              </div>
              <div className="p-2 bg-primary/10 rounded-full">
                <ShoppingBag className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="shadow-sm hover:shadow transition-shadow">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers by name, phone, email, or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
      <Card className="shadow-sm hover:shadow transition-shadow overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle>Customer List</CardTitle>
            <CardDescription>
              {filteredCustomers.length} of {customers.length} customers
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCustomers.length === 0 ? (
              <div className="text-center py-12">
                <User className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900">No customers found</h3>
                <p className="text-gray-500 mt-1">Try adjusting your search to find what you're looking for.</p>
              </div>
            ) : (
              filteredCustomers.map((customer, index) => (
                <div key={index} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 font-medium">
                          {customer.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-medium text-lg">{customer.name}</h3>
                          <p className="text-sm text-gray-500">{customer.orders.length} order{customer.orders.length !== 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="flex items-center gap-1 text-gray-500 mb-1">
                            <User className="h-3.5 w-3.5" />
                            <span>Contact</span>
                          </div>
                          <p className="flex items-center gap-1">
                            <Phone className="h-3.5 w-3.5 text-gray-400" />
                            <span>{customer.phone}</span>
                          </p>
                          {customer.email && (
                            <p className="flex items-center gap-1">
                              <Mail className="h-3.5 w-3.5 text-gray-400" />
                              <span>{customer.email}</span>
                            </p>
                          )}
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-1 text-gray-500 mb-1">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Address</span>
                          </div>
                          <p className="text-sm line-clamp-2">{customer.address}</p>
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-1 text-gray-500 mb-1">
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Purchase History</span>
                          </div>
                          <p className="font-medium">{customer.totalSpent.toLocaleString()} BDT</p>
                          <p className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="h-3 w-3" />
                            Last order: {new Date(customer.lastOrderDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedCustomer(customer)}>
                            <Eye className="w-4 h-4 mr-2" /> View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl">
                          <DialogHeader>
                            <DialogTitle>Customer Details</DialogTitle>
                            <DialogDescription>View complete customer information and order history</DialogDescription>
                          </DialogHeader>
                          {selectedCustomer && (
                            <Tabs defaultValue="info">
                              <TabsList className="grid grid-cols-2 mb-4">
                                <TabsTrigger value="info">Customer Info</TabsTrigger>
                                <TabsTrigger value="orders">Order History</TabsTrigger>
                              </TabsList>
                              
                              <TabsContent value="info">
                                <Card>
                                  <CardHeader>
                                    <div className="flex items-center gap-3">
                                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 font-medium text-lg">
                                        {selectedCustomer.name.charAt(0)}
                                      </div>
                                      <div>
                                        <CardTitle>{selectedCustomer.name}</CardTitle>
                                        <CardDescription>
                                          Customer since {new Date(selectedCustomer.orders[selectedCustomer.orders.length - 1].created_at).toLocaleDateString()}
                                        </CardDescription>
                                      </div>
                                    </div>
                                  </CardHeader>
                                  <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                      <div className="space-y-4">
                                        <div>
                                          <h4 className="text-sm font-medium text-gray-500 mb-2">Contact Information</h4>
                                          <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                              <Phone className="h-4 w-4 text-gray-400" />
                                              <span>{selectedCustomer.phone}</span>
                                            </div>
                                            {selectedCustomer.email && (
                                              <div className="flex items-center gap-2">
                                                <Mail className="h-4 w-4 text-gray-400" />
                                                <span>{selectedCustomer.email}</span>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                        
                                        <div>
                                          <h4 className="text-sm font-medium text-gray-500 mb-2">Shipping Address</h4>
                                          <div className="flex items-start gap-2 bg-gray-50 p-3 rounded">
                                            <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                                            <span className="whitespace-pre-wrap">{selectedCustomer.address}</span>
                                          </div>
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-4">
                                        <div>
                                          <h4 className="text-sm font-medium text-gray-500 mb-2">Purchase Summary</h4>
                                          <div className="bg-gray-50 p-4 rounded space-y-2">
                                            <div className="flex justify-between">
                                              <span>Total Orders:</span>
                                              <span className="font-medium">{selectedCustomer.orders.length}</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span>Total Spent:</span>
                                              <span className="font-medium">{selectedCustomer.totalSpent.toLocaleString()} BDT</span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span>Average Order Value:</span>
                                              <span className="font-medium">
                                                {(selectedCustomer.totalSpent / selectedCustomer.orders.length).toLocaleString()} BDT
                                              </span>
                                            </div>
                                            <div className="flex justify-between">
                                              <span>Last Order Date:</span>
                                              <span className="font-medium">
                                                {new Date(selectedCustomer.lastOrderDate).toLocaleDateString()}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                        
                                        <div>
                                          <h4 className="text-sm font-medium text-gray-500 mb-2">Most Recent Purchase</h4>
                                          {selectedCustomer.orders.length > 0 && (
                                            <div className="bg-gray-50 p-4 rounded space-y-2">
                                              <div className="flex justify-between">
                                                <span>Product:</span>
                                                <span className="font-medium">{selectedCustomer.orders[0].selected_edition} Edition</span>
                                              </div>
                                              <div className="flex justify-between">
                                                <span>Color:</span>
                                                <span className="font-medium">{selectedCustomer.orders[0].selected_color}</span>
                                              </div>
                                              <div className="flex justify-between">
                                                <span>Amount:</span>
                                                <span className="font-medium">{selectedCustomer.orders[0].total_amount.toLocaleString()} BDT</span>
                                              </div>
                                              <div className="flex justify-between">
                                                <span>Date:</span>
                                                <span className="font-medium">
                                                  {new Date(selectedCustomer.orders[0].created_at).toLocaleDateString()}
                                                </span>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </TabsContent>
                              
                              <TabsContent value="orders">
                                <Card>
                                  <CardHeader>
                                    <CardTitle className="text-lg">Order History</CardTitle>
                                    <CardDescription>
                                      {selectedCustomer.orders.length} order{selectedCustomer.orders.length !== 1 ? 's' : ''} placed by this customer
                                    </CardDescription>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="space-y-4">
                                      {selectedCustomer.orders.map((order, idx) => (
                                        <div key={order.id} className="border rounded p-4 hover:bg-gray-50 transition-colors">
                                          <div className="flex justify-between items-start">
                                            <div>
                                              <div className="flex items-center gap-2 mb-2">
                                                <span className="font-medium">Order #{idx + 1}</span>
                                                <span className="text-xs text-gray-500">{order.id.slice(0, 8)}...</span>
                                              </div>
                                              <p className="text-sm">
                                                <span className="font-medium">{order.selected_edition} Edition</span> - {order.selected_color}
                                              </p>
                                              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                                                <Calendar className="h-3 w-3" />
                                                {new Date(order.created_at).toLocaleDateString('en-US', { 
                                                  year: 'numeric', 
                                                  month: 'short', 
                                                  day: 'numeric'
                                                })}
                                              </div>
                                            </div>
                                            <div className="text-right">
                                              <p className="font-medium">{order.total_amount.toLocaleString()} BDT</p>
                                              <p className="text-xs mt-1 px-2 py-1 rounded-full bg-gray-100 inline-block">
                                                {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                                              </p>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </CardContent>
                                  <CardFooter className="flex justify-center border-t pt-4">
                                    <Button variant="outline" size="sm" className="w-full max-w-xs">
                                      View All Orders <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                  </CardFooter>
                                </Card>
                              </TabsContent>
                            </Tabs>
                          )}
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
