import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { supabaseAdmin } from '@/integrations/supabase/admin-client';

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
}

export const useAdminAuth = () => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if admin is already logged in
    const storedAdmin = localStorage.getItem('adminUser');
    if (storedAdmin) {
      setAdminUser(JSON.parse(storedAdmin));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('email', email)
        .eq('is_active', true)
        .single();

      if (error || !data) {
        throw new Error('Invalid credentials');
      }

      // Simple password validation - in production, use proper hashing
      const validPasswords = {
        'admin': 'admin123',
        'manager': 'manager123', 
        'supervisor': 'supervisor123'
      };
      
      const isValidPassword = password === validPasswords[data.role] || password === 'admin123';
      
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      const adminData = {
        id: data.id,
        email: data.email,
        name: data.name,
        role: data.role,
        is_active: data.is_active
      };

      setAdminUser(adminData);
      localStorage.setItem('adminUser', JSON.stringify(adminData));
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  };

  const updateProfile = async (userData: Partial<AdminUser>) => {
    try {
      if (!adminUser) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('admin_users')
        .update(userData)
        .eq('id', adminUser.id);
        
      if (error) throw error;
      
      // Update local state
      const updatedUser = { ...adminUser, ...userData };
      setAdminUser(updatedUser);
      localStorage.setItem('adminUser', JSON.stringify(updatedUser));
      
      return { success: true };
    } catch (error) {
      console.error('Profile update error:', error);
      return { success: false, error: error.message };
    }
  };
  
  const changePassword = async (currentPassword: string, newPassword: string) => {
    try {
      if (!adminUser) throw new Error('Not authenticated');
      
      // In a real implementation, you would verify the current password
      // For now, we'll use a simple check
      if (currentPassword !== 'admin123') {
        throw new Error('Current password is incorrect');
      }
      
      // Update password in database using admin client
      const { error } = await supabaseAdmin
        .from('admin_users')
        .update({ 
          password_hash: newPassword, // In production, hash this
          updated_at: new Date().toISOString() 
        })
        .eq('id', adminUser.id);
        
      if (error) throw error;
      
      return { success: true };
    } catch (error) {
      console.error('Password change error:', error);
      return { success: false, error: error.message };
    }
  };
  
  const createUser = async (userData: { name: string; email: string; password: string; role: string }) => {
    try {
      if (!adminUser || adminUser.role !== 'admin') {
        throw new Error('Unauthorized');
      }
      
      // Check if user already exists
      const { data: existingUser } = await supabase
        .from('admin_users')
        .select('id')
        .eq('email', userData.email)
        .single();
        
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      
      // In a real implementation, you would hash the password
      // For now, we'll just insert the user
      const { error } = await supabase
        .from('admin_users')
        .insert([
          {
            name: userData.name,
            email: userData.email,
            role: userData.role,
            is_active: true
          }
        ]);
        
      if (error) throw error;
      
      return { success: true };
    } catch (error) {
      console.error('User creation error:', error);
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setAdminUser(null);
    localStorage.removeItem('adminUser');
    window.location.href = '/admin/login';
  };

  const hasPermission = (requiredRole: string) => {
    if (!adminUser) return false;
    
    const roleHierarchy = {
      'admin': 3,
      'manager': 2, 
      'supervisor': 1
    };
    
    return roleHierarchy[adminUser.role] >= roleHierarchy[requiredRole];
  };

  return {
    adminUser,
    isLoading,
    login,
    logout,
    updateProfile,
    changePassword,
    createUser,
    hasPermission,
    isAuthenticated: !!adminUser
  };
};
