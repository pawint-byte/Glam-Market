// Email service using Resend integration
// Customize templates per app
import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings?.settings?.api_key) {
    throw new Error('Resend not connected');
  }

  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

async function getResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return { client: new Resend(apiKey), fromEmail };
}

// GlamMarket Email Templates

export async function sendEmail(to: string, subject: string, html: string) {
  const { client, fromEmail } = await getResendClient();
  await client.emails.send({
    from: fromEmail || 'GlamMarket <notifications@glammarket.com>',
    to,
    subject,
    html
  });
}

export async function sendOrderConfirmation(to: string, orderDetails: {
  orderId: string;
  productTitle: string;
  amount: number;
  buyerName: string;
}) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #db2777;">Order Confirmed!</h1>
      <p>Hi ${orderDetails.buyerName},</p>
      <p>Thank you for your order on GlamMarket!</p>
      <div style="background: #fdf2f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
        <p><strong>Product:</strong> ${orderDetails.productTitle}</p>
        <p><strong>Total:</strong> $${orderDetails.amount.toFixed(2)}</p>
      </div>
      <p>We'll notify you when your order ships.</p>
      <p style="color: #666;">The GlamMarket Team</p>
    </div>
  `;
  
  await sendEmail(to, `Order Confirmed - ${orderDetails.orderId}`, html);
}

export async function sendSellerNotification(to: string, orderDetails: {
  orderId: string;
  productTitle: string;
  amount: number;
  commission: number;
  sellerGets: number;
  buyerName: string;
}) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #db2777;">New Order Received!</h1>
      <p>You have a new order on GlamMarket!</p>
      <div style="background: #fdf2f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
        <p><strong>Product:</strong> ${orderDetails.productTitle}</p>
        <p><strong>Buyer:</strong> ${orderDetails.buyerName}</p>
        <p><strong>Sale Amount:</strong> $${orderDetails.amount.toFixed(2)}</p>
        <p><strong>Commission:</strong> $${orderDetails.commission.toFixed(2)}</p>
        <p><strong>You Receive:</strong> $${orderDetails.sellerGets.toFixed(2)}</p>
      </div>
      <p>Please prepare the order for shipping.</p>
      <p style="color: #666;">The GlamMarket Team</p>
    </div>
  `;
  
  await sendEmail(to, `New Order - ${orderDetails.productTitle}`, html);
}

export async function sendWelcomeEmail(to: string, name: string, role: 'buyer' | 'seller') {
  const roleMessage = role === 'seller' 
    ? 'Start listing your beauty products and reach customers worldwide!'
    : 'Discover curated beauty products from independent sellers!';
    
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #db2777;">Welcome to GlamMarket!</h1>
      <p>Hi ${name},</p>
      <p>Your account has been created successfully.</p>
      <p>${roleMessage}</p>
      <div style="margin: 30px 0;">
        <a href="https://glammarket.replit.app" style="background: #db2777; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          Start Shopping
        </a>
      </div>
      <p style="color: #666;">The GlamMarket Team</p>
    </div>
  `;
  
  await sendEmail(to, 'Welcome to GlamMarket!', html);
}

export async function sendContactFormNotification(submission: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #db2777;">New Contact Form Submission</h1>
      <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>From:</strong> ${submission.name}</p>
        <p><strong>Email:</strong> ${submission.email}</p>
        <p><strong>Subject:</strong> ${submission.subject}</p>
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${submission.message}</p>
      </div>
    </div>
  `;
  
  await sendEmail('support@glammarket.com', `Contact: ${submission.subject}`, html);
}
