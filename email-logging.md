# Email Logging System

This system simulates email sending by logging the emails to the browser console.

## How it works

1. When an order is placed, the system logs the email details to the console
2. You can see these logs by opening your browser's developer tools (F12) and looking at the Console tab
3. The logs show the recipient, subject, and message of each email

## Testing

You can test the email logging system by:

1. Going to `/admin/test-notifications`
2. Entering an email address
3. Clicking "Log Test Email" or "Log Admin Email"
4. Opening your browser's developer tools (F12)
5. Looking at the Console tab to see the email logs

## Real Email Implementation

To implement real email sending, you would need to:

1. Set up a server-side email service (like Nodemailer, SendGrid, or Mailgun)
2. Create an API endpoint to handle email sending
3. Update the `sendEmail` function in `src/utils/emailjs-service.js` to call this API endpoint

For now, the email logging system provides a way to verify that emails would be sent at the right times with the right content.