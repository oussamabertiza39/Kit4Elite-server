const getPasswordResetTemplate = (resetUrl) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;700&display=swap');
      body { margin: 0; padding: 0; background-color: #000000; font-family: 'Oswald', sans-serif; }
      .container { max-width: 600px; margin: 0 auto; background-color: #0a0a0a; border: 1px solid #333; color: #ffffff; }
      .header { padding: 40px 20px; text-align: center; border-bottom: 1px solid #222; }
      .logo { font-size: 32px; font-weight: 700; letter-spacing: 2px; font-style: italic; color: #ffffff; text-decoration: none; text-transform: uppercase; }
      .content { padding: 40px 30px; text-align: center; }
      .title { font-size: 24px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px; }
      .text { font-family: sans-serif; color: #aaaaaa; line-height: 1.6; margin-bottom: 30px; font-size: 14px; }
      .btn { display: inline-block; padding: 16px 32px; background-color: #ffffff; color: #000000; text-decoration: none; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; font-size: 14px; margin: 20px 0; }
      .footer { padding: 30px; text-align: center; font-size: 12px; color: #555; border-top: 1px solid #222; font-family: sans-serif; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <span class="logo">Kit4Elite</span>
      </div>
      <div class="content">
        <h1 class="title">Password Reset Request</h1>
        <p class="text">You are receiving this email because you (or someone else) have requested the reset of the password for your account.</p>
        
        <a href="${resetUrl}" class="btn">Reset Password</a>
        
        <p class="text">If you did not request this, please ignore this email and your password will remain unchanged. This link expires in 10 minutes.</p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Kit4Elite. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
};


const getOrderConfirmationTemplate = (order, user) => {
  // Format order items
  const orderItemsHtml = order.orderItems.map(item => `
    <tr style="border-bottom: 1px solid #222;">
      <td style="padding: 15px 10px;">
        <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border: 1px solid #333;">
      </td>
      <td style="padding: 15px 10px; color: #ffffff;">
        <strong>${item.name}</strong><br>
        <span style="color: #888; font-size: 12px;">Size: ${item.selectedSize || 'N/A'}</span>
        ${item.customization?.hasPrinting ? `<br><span style="color: #888; font-size: 12px;">Custom: ${item.customization.name || ''} ${item.customization.number || ''}</span>` : ''}
      </td>
      <td style="padding: 15px 10px; text-align: center; color: #aaaaaa;">x${item.qty}</td>
      <td style="padding: 15px 10px; text-align: right; color: #ffffff; font-weight: 700;">${item.price} MAD</td>
    </tr>
  `).join('');

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;700&display=swap');
      body { margin: 0; padding: 0; background-color: #000000; font-family: 'Oswald', sans-serif; }
      .container { max-width: 600px; margin: 0 auto; background-color: #0a0a0a; border: 1px solid #333; color: #ffffff; }
      .header { padding: 40px 20px; text-align: center; border-bottom: 1px solid #222; }
      .logo { font-size: 32px; font-weight: 700; letter-spacing: 2px; font-style: italic; color: #ffffff; text-decoration: none; text-transform: uppercase; }
      .content { padding: 40px 30px; }
      .title { font-size: 24px; margin-bottom: 20px; text-transform: uppercase; letter-spacing: 1px; text-align: center; }
      .text { font-family: sans-serif; color: #aaaaaa; line-height: 1.6; margin-bottom: 20px; font-size: 14px; }
      .order-info { background-color: #111; border: 1px solid #222; padding: 20px; margin: 20px 0; }
      .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #222; }
      .info-label { color: #888; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; }
      .info-value { color: #ffffff; font-weight: 700; }
      table { width: 100%; border-collapse: collapse; margin: 20px 0; background-color: #111; }
      .total-row { background-color: #0a0a0a; font-size: 18px; }
      .footer { padding: 30px; text-align: center; font-size: 12px; color: #555; border-top: 1px solid #222; font-family: sans-serif; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <span class="logo">Kit4Elite</span>
      </div>
      <div class="content">
        <h1 class="title">Order Confirmation</h1>
        <p class="text">Hi ${user.name},</p>
        <p class="text">Thank you for your order! We've received your order and will process it shortly.</p>
        
        <div class="order-info">
          <div class="info-row">
            <span class="info-label">Order Number</span>
            <span class="info-value">#${order._id.toString().slice(-8).toUpperCase()}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Order Date</span>
            <span class="info-value">${new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Status</span>
            <span class="info-value">${order.status}</span>
          </div>
          <div class="info-row" style="border-bottom: none;">
            <span class="info-label">Payment Method</span>
            <span class="info-value">${order.paymentMethod}</span>
          </div>
        </div>

        <h2 style="font-size: 18px; text-transform: uppercase; letter-spacing: 1px; margin-top: 30px;">Order Items</h2>
        <table>
          ${orderItemsHtml}
          <tr class="total-row">
            <td colspan="3" style="padding: 20px 10px; text-align: right; text-transform: uppercase; letter-spacing: 1px;">Total:</td>
            <td style="padding: 20px 10px; text-align: right; color: #ffffff; font-weight: 700;">${order.totalPrice} MAD</td>
          </tr>
        </table>

        <h2 style="font-size: 18px; text-transform: uppercase; letter-spacing: 1px; margin-top: 30px;">Shipping Address</h2>
        <div class="order-info">
          <p class="text" style="margin: 0;">
            ${order.shippingAddress.address}<br>
            ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}<br>
            ${order.shippingAddress.country}
          </p>
        </div>

        <p class="text" style="margin-top: 30px;">We'll send you another email when your order ships. If you have any questions, please don't hesitate to contact us.</p>
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} Kit4Elite. All rights reserved.
      </div>
    </div>
  </body>
  </html>
  `;
};

module.exports = { 
  getPasswordResetTemplate,
  getOrderConfirmationTemplate 
};