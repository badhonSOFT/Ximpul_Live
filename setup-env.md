# Environment Setup Guide

## For Local Development

1. **Update your `.env.local` file with actual credentials:**

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_actual_supabase_url
VITE_SUPABASE_ANON_KEY=your_actual_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key

# SSLCommerz Configuration
SSLCOMMERZ_STORE_ID=your_store_id
SSLCOMMERZ_STORE_PASSWORD=your_store_password
SSLCOMMERZ_IS_LIVE=false  # Set to true for production
```

## For Supabase Edge Functions

Set these environment variables in your Supabase project:

```bash
# Set environment variables for edge functions
supabase secrets set SSLCOMMERZ_STORE_ID=your_store_id
supabase secrets set SSLCOMMERZ_STORE_PASSWORD=your_store_password
supabase secrets set SSLCOMMERZ_IS_LIVE=true
```

## Testing Payment Flow

1. **For Sandbox Testing:**
   - Set `SSLCOMMERZ_IS_LIVE=false`
   - Use sandbox credentials
   - Test with sandbox payment methods

2. **For Production:**
   - Set `SSLCOMMERZ_IS_LIVE=true`
   - Use live credentials
   - Ensure IPN URL is accessible: `https://your-domain.com/functions/v1/sslcommerz-ipn`

## Common Issues

1. **CORS Errors:** Make sure your domain is whitelisted in SSLCommerz dashboard
2. **IPN Not Working:** Ensure the IPN URL is publicly accessible
3. **Payment Redirect Issues:** Check success/fail URLs are correct