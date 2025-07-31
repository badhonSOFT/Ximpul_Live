# Email Server Setup

This is a simple email server for sending emails from Ximpul Shop.

## Setup

1. Install dependencies:
   ```
   npm install express cors body-parser nodemailer
   ```

2. Start the server:
   ```
   node email-server.js
   ```

3. The server will run on port 3001 by default.

## Testing

1. Make sure the server is running.
2. Go to `/admin/test-notifications` in the Ximpul Shop app.
3. Enter an email address and click "Send Test Email".
4. Check your inbox for the test email.

## Troubleshooting

If emails are not being sent:

1. Check if the email server is running.
2. Check the console output for any errors.
3. Make sure the Gmail account credentials are correct.
4. Check if the Gmail account has "Less secure app access" enabled or is using an app password.
5. Check your spam folder for the emails.

## Gmail App Password

If you're using Gmail, you may need to create an app password:

1. Go to your Google Account settings.
2. Select "Security".
3. Under "Signing in to Google", select "App passwords".
4. Generate a new app password for "Mail" and "Other (Custom name)".
5. Use this password in the email server configuration.