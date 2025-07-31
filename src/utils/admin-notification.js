// Admin-only notification service

/**
 * Add a notification for admin users
 * This will both update localStorage and dispatch an event for real-time updates
 */
export const addAdminNotification = (notification) => {
  console.log('🔔 Adding admin notification:', notification);
  
  try {
    // Create a properly formatted notification
    const newNotification = {
      id: notification.orderId || `notification-${Date.now()}`,
      title: notification.title,
      message: notification.message,
      type: 'order',
      data: { id: notification.orderId },
      read: false,
      createdAt: new Date().toISOString()
    };
    
    // Update localStorage directly
    try {
      // Get existing notifications from localStorage
      const storedNotifications = localStorage.getItem('adminNotifications') || '[]';
      const notifications = JSON.parse(storedNotifications);
      
      // Add to the beginning of the array
      notifications.unshift(newNotification);
      
      // Save back to localStorage
      localStorage.setItem('adminNotifications', JSON.stringify(notifications));
      console.log('✅ Notification saved to localStorage');
      
      // Also update the unread count in localStorage
      const unreadCount = notifications.filter(n => !n.read).length;
      localStorage.setItem('adminNotificationsUnreadCount', unreadCount.toString());
    } catch (storageError) {
      console.error('Error updating localStorage:', storageError);
    }
    
    // Show a toast notification if available
    try {
      if (window.showToast) {
        window.showToast({
          title: notification.title,
          message: notification.message,
          type: 'success'
        });
      }
    } catch (toastError) {
      console.error('Error showing toast:', toastError);
    }
    
    // Dispatch a custom event for real-time updates
    try {
      console.log('🔔 Dispatching notification event');
      const event = new CustomEvent('adminNotificationAdded', { 
        detail: { notification: newNotification } 
      });
      window.dispatchEvent(event);
      console.log('✅ Notification event dispatched');
      
      // Force refresh the UI by setting a flag in localStorage
      localStorage.setItem('adminNotificationsUpdated', Date.now().toString());
    } catch (eventError) {
      console.error('Error dispatching notification event:', eventError);
    }
    
    return true;
  } catch (error) {
    console.error('Error in addAdminNotification:', error);
    return false;
  }
};

/**
 * Get all admin notifications
 * @returns {Array} Array of notifications
 */
export const getAdminNotifications = () => {
  try {
    const storedNotifications = localStorage.getItem('adminNotifications') || '[]';
    return JSON.parse(storedNotifications);
  } catch (error) {
    console.error('Error getting admin notifications:', error);
    return [];
  }
};

/**
 * Clear all admin notifications
 */
export const clearAdminNotifications = () => {
  try {
    localStorage.setItem('adminNotifications', '[]');
    localStorage.setItem('adminNotificationsUnreadCount', '0');
    localStorage.setItem('adminNotificationsUpdated', Date.now().toString());
    
    // Dispatch event to notify listeners
    const event = new CustomEvent('adminNotificationsCleared');
    window.dispatchEvent(event);
    
    return true;
  } catch (error) {
    console.error('Error clearing admin notifications:', error);
    return false;
  }
};