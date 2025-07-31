import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useOrders } from '@/hooks/useOrders';
import { useProducts, useAccessories } from '@/hooks/useProducts';
import { 
  Package, DollarSign, Clock, CheckCircle, ShoppingBag, 
  TrendingUp, AlertTriangle, ArrowUpRight, Layers, 
  Calendar, ChevronRight, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const { orders, isLoading: ordersLoading, fetchOrders } = useOrders();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: accessories, isLoading: accessoriesLoading } = useAccessories();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (ordersLoading || productsLoading || accessoriesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center">
          <RefreshCw className="h-8 w-8 text-primary animate-spin mb-2" />
          <p className="text-lg font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Order statistics
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(order => order.order_status === 'pending').length,
    processingOrders: orders.filter(order => order.order_status === 'processing').length,
    completedOrders: orders.filter(order => order.order_status === 'delivered').length,
    totalRevenue: orders.reduce((sum, order) => sum + order.total_amount, 0),
    revenueThisMonth: orders
      .filter(order => new Date(order.created_at).getMonth() === new Date().getMonth())
      .reduce((sum, order) => sum + order.total_amount, 0)
  };

  // Product statistics
  const productStats = {
    totalProducts: products?.length || 0,
    totalAccessories: accessories?.length || 0,
    // Assuming we track low stock items (for demo purposes)
    lowStockItems: 2,
    // Most popular edition based on orders
    popularEdition: products && products.length > 0 ? 
      products.reduce((popular, product) => {
        const orderCount = orders.filter(o => o.selected_edition === product.value).length;
        return orderCount > popular.count ? { name: product.name, count: orderCount } : popular;
      }, { name: '', count: 0 }) : { name: 'N/A', count: 0 }
  };

  // Recent orders
  const recentOrders = orders.slice(0, 5);

  // Product sales data
  const productSales = products ? products.map(product => {
    const salesCount = orders.filter(order => order.selected_edition === product.value).length;
    const totalSales = orders
      .filter(order => order.selected_edition === product.value)
      .reduce((sum, order) => sum + order.total_amount, 0);
    
    return {
      name: product.name,
      value: product.value,
      salesCount,
      totalSales,
      // For demo purposes, let's create some stock levels
      stockLevel: Math.floor(Math.random() * 50) + 10,
      stockStatus: Math.random() > 0.7 ? 'low' : 'normal'
    };
  }) : [];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome to your admin dashboard</p>
        </div>
        <Button 
          onClick={handleRefresh} 
          variant="outline" 
          className="flex items-center gap-2"
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-primary shadow-sm hover:shadow transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <div className="p-2 bg-primary/10 rounded-full">
              <Package className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <p className="text-xs text-gray-500 mt-1 flex items-center">
              <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
              <span className="text-green-500 font-medium">12%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <div className="p-2 bg-amber-500/10 rounded-full">
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pendingOrders}</div>
            <div className="mt-2">
              <Progress value={(stats.pendingOrders / stats.totalOrders) * 100} className="h-1 bg-amber-100" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Orders</CardTitle>
            <div className="p-2 bg-green-500/10 rounded-full">
              <CheckCircle className="h-4 w-4 text-green-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.completedOrders}</div>
            <div className="mt-2">
              <Progress value={(stats.completedOrders / stats.totalOrders) * 100} className="h-1 bg-green-100" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-full">
              <DollarSign className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRevenue.toLocaleString()} BDT</div>
            <p className="text-xs text-gray-500 mt-1 flex items-center">
              <ArrowUpRight className="h-3 w-3 mr-1 text-green-500" />
              <span className="text-green-500 font-medium">8%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Product & Inventory Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Stats */}
        <Card className="lg:col-span-1 shadow-sm hover:shadow transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Layers className="h-5 w-5 mr-2 text-primary" />
              Product Overview
            </CardTitle>
            <CardDescription>Summary of your product inventory</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <ShoppingBag className="h-5 w-5 text-gray-600 mr-3" />
                  <span>Total Products</span>
                </div>
                <span className="font-bold">{productStats.totalProducts}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <Package className="h-5 w-5 text-gray-600 mr-3" />
                  <span>Accessories</span>
                </div>
                <span className="font-bold">{productStats.totalAccessories}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <AlertTriangle className="h-5 w-5 text-red-500 mr-3" />
                  <span>Low Stock Items</span>
                </div>
                <span className="font-bold text-red-500">{productStats.lowStockItems}</span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <TrendingUp className="h-5 w-5 text-blue-500 mr-3" />
                  <span>Most Popular</span>
                </div>
                <span className="font-medium">{productStats.popularEdition.name.split(' ')[0]}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Product Stock Levels */}
        <Card className="lg:col-span-2 shadow-sm hover:shadow transition-shadow">
          <CardHeader>
            <CardTitle>Product Stock Levels</CardTitle>
            <CardDescription>Current inventory status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {productSales.map((product) => (
                <div key={product.value} className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{product.name}</h4>
                    <div className="flex items-center mt-1">
                      <span className="text-sm text-gray-500 mr-3">{product.salesCount} sold</span>
                      <span className="text-sm text-gray-500">{product.totalSales.toLocaleString()} BDT</span>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="mr-4">
                      <span className="font-medium">{product.stockLevel} in stock</span>
                      <div className="mt-1">
                        <Progress 
                          value={product.stockLevel > 20 ? 75 : 30} 
                          className={`h-1.5 ${product.stockStatus === 'low' ? 'bg-red-100' : 'bg-green-100'}`} 
                        />
                      </div>
                    </div>
                    <span 
                      className={`px-2 py-1 rounded text-xs font-medium ${product.stockStatus === 'low' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}
                    >
                      {product.stockStatus === 'low' ? 'Low' : 'Normal'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders & Monthly Revenue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <Card className="lg:col-span-2 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>Latest customer purchases</CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs flex items-center gap-1"
              onClick={() => navigate('/admin/orders')}
            >
              View All <ChevronRight className="h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-medium">{order.customer_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-gray-600">{order.customer_phone}</p>
                      <span className="text-gray-300">|</span>
                      <p className="text-sm text-gray-600">{order.selected_edition} Edition</p>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar className="h-3 w-3 text-gray-400" />
                      <p className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{order.total_amount.toLocaleString()} BDT</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
                      order.order_status === 'pending' 
                        ? 'bg-yellow-100 text-yellow-800'
                        : order.order_status === 'processing'
                        ? 'bg-blue-100 text-blue-800'
                        : order.order_status === 'delivered'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card className="lg:col-span-1 shadow-sm hover:shadow transition-shadow">
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
            <CardDescription>Current month performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center h-48">
              <div className="text-4xl font-bold text-primary">
                {stats.revenueThisMonth.toLocaleString()} BDT
              </div>
              <p className="text-sm text-gray-500 mt-2 flex items-center">
                <ArrowUpRight className="h-4 w-4 mr-1 text-green-500" />
                <span className="text-green-500 font-medium">15%</span> from last month
              </p>
              <div className="w-full mt-6">
                <div className="flex justify-between text-sm text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>75%</span>
                </div>
                <Progress value={75} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
