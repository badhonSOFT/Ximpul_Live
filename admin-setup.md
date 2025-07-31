# Admin User Management Setup

This document provides instructions on how to set up the admin user management system in Supabase.

## Database Setup

1. Navigate to the Supabase SQL Editor
2. Run the SQL script located at `supabase/migrations/20250701000000_add_admin_users.sql`
3. This will create the necessary tables and default admin user

## Default Admin Credentials

- **Email**: admin@ximpul.com
- **Password**: admin123

## User Roles

The system supports two roles:

1. **admin**: Full access to all features
2. **editor**: Can edit products and manage orders, but has limited access to other features

## Creating New Users

New users can be created by admins through the admin panel:

1. Log in as an admin
2. Click on your profile in the top-right corner
3. Select "Add New User"
4. Fill in the user details and select a role
5. Click "Create User"

## Changing Password

To change your password:

1. Log in to the admin panel
2. Click on your profile in the top-right corner
3. Select "Change Password"
4. Enter your current password and new password
5. Click "Update Password"

## Image Upload for Products

The product management system supports image uploads:

1. Go to the Products page
2. Click "Add Product" or edit an existing product
3. In the product form, click "Upload Image"
4. Select an image file from your computer
5. The image will be uploaded to Supabase Storage
6. You can also enter an image URL directly if you prefer

## Supabase Storage Setup

To ensure image uploads work correctly:

1. In the Supabase dashboard, go to Storage
2. Create a new bucket called "product-images"
3. Set the bucket's privacy to "Public"
4. Add the following policy to allow authenticated uploads:
   - Go to the "Policies" tab for the bucket
   - Click "Add Policy"
   - Select "INSERT" operation
   - Set "Auth type" to "Authenticated users"
   - Set the policy definition to `true`
   - Save the policy

## Troubleshooting

If you encounter issues with image uploads:
- Check that the Supabase storage bucket is properly configured
- Ensure the user has the necessary permissions
- Check the browser console for any error messages
- Verify that the image file size is not too large (recommended max: 5MB)