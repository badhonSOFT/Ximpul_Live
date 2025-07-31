# EmailJS Setup Instructions

To enable email sending functionality, follow these steps:

1. Sign up for a free EmailJS account at [https://www.emailjs.com/](https://www.emailjs.com/)

2. Install the EmailJS package:
   ```
   npm install @emailjs/browser
   ```

3. Create an email service in EmailJS:
   - Go to the EmailJS dashboard
   - Click "Add New Service"
   - Select "Gmail" or another email provider
   - Follow the instructions to connect your email account
   - Name your service "service_ximpul" or update the code to match your service ID

4. Create an email template:
   - Go to the EmailJS dashboard
   - Click "Create New Template"
   - Design your template with the following parameters:
     - `to_email`: Recipient email address
     - `subject`: Email subject
     - `message`: Email message
     - `from_name`: Sender name
     - `reply_to`: Reply-to email address
   - Name your template "template_ximpul" or update the code to match your template ID

5. Get your user ID:
   - Go to the EmailJS dashboard
   - Click on "Account" in the top right
   - Copy your "User ID"

6. Update the EmailJS initialization in `src/utils/emailjs-service.js`:
   ```javascript
   emailjs.init("YOUR_USER_ID"); // Replace with your actual EmailJS user ID
   ```

7. Update the service and template IDs if needed:
   ```javascript
   const result = await emailjs.send(
     'service_ximpul', // Replace with your actual EmailJS service ID
     'template_ximpul', // Replace with your actual EmailJS template ID
     templateParams
   );
   ```

8. Test the email functionality:
   - Go to `/admin/test-notifications`
   - Enter an email address
   - Click "Send Test Email"
   - Check your inbox for the test email

## Troubleshooting

If you're not receiving emails:
1. Check the browser console for errors
2. Verify your EmailJS account is active
3. Check your spam folder
4. Verify your service and template IDs are correct
5. Make sure your EmailJS account has enough free email credits