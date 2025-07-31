import { useEffect } from 'react';
import { toast } from 'sonner';

/**
 * A component that listens for admin notifications and displays them
 * This component should be mounted in the admin layout
 */
export const NotificationListener = () => {
  useEffect(() => {
    // Function to handle admin notifications
    const handleAdminNotification = (event: CustomEvent) => {
      console.log('NotificationListener: Received admin notification event', event.detail);
      
      if (event.detail && event.detail.notification) {
        // Show a toast notification
        toast.success(event.detail.notification.title, {
          description: event.detail.notification.message,
          action: {
            label: 'View',
            onClick: () => window.location.href = '/admin/orders'
          }
        });
      }
    };
    
    // Make toast function available globally
    window.showToast = (options) => {
      toast.success(options.title, {
        description: options.message,
        action: {
          label: 'View',
          onClick: () => window.location.href = '/admin/orders'
        }
      });
    };
    
    // Add event listener for admin notifications
    window.addEventListener('adminNotificationAdded', handleAdminNotification as EventListener);
    
    // Clean up
    return () => {
      window.removeEventListener('adminNotificationAdded', handleAdminNotification as EventListener);
      delete window.showToast;
    };
  }, []);
  
  // This component doesn't render anything
  return null;
};

// Add showToast to the Window interface
declare global {
  interface Window {
    showToast?: (options: { title: string; message: string; type?: string }) => void;
  }
}