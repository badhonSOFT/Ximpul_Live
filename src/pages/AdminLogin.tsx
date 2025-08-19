import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { toast } from 'sonner';

export const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, isAuthenticated } = useAdminAuth();

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      toast.success('Login successful');
    } else {
      toast.error(result.error || 'Login failed');
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Ximpul Admin</h1>
          <div className="h-1 w-16 bg-primary mx-auto rounded-full"></div>
        </div>
        
        <Card className="border-0 shadow-lg overflow-hidden">
          <div className="h-2 bg-primary w-full"></div>
          <CardHeader className="text-center pt-6 pb-2">
            <CardTitle className="text-2xl font-medium text-gray-800">
              Sign In
            </CardTitle>
            <p className="text-gray-500 text-sm mt-1">Access the order management system</p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
              <h3 className="text-xs font-semibold text-blue-800 mb-2">Available Roles:</h3>
              <div className="space-y-1 text-xs text-blue-700">
                <div><strong>Admin:</strong> Full access + user management</div>
                <div><strong>Manager:</strong> Orders, reports, customers, products</div>
                <div><strong>Supervisor:</strong> Orders and basic reporting</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="h-11 rounded-md border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="text-xs text-gray-500">
                    Default: admin123, manager123, supervisor123
                  </div>
                </div>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 rounded-md border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <Button 
                type="submit" 
                className="w-full h-11 text-base font-medium transition-all duration-200 hover:shadow-md" 
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </CardContent>
        </Card>
        <p className="text-center text-xs text-gray-500 mt-6">
          &copy; {new Date().getFullYear()} Ximpul. All rights reserved.
        </p>
      </div>
    </div>
  );
};
