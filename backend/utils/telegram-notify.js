import fetch from 'node-fetch';

// Send notification via Telegram Bot (backup channel)
export const sendTelegramNotification = async (appointmentDetails) => {
  // You need to create a Telegram bot and get these values
  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
  
  if (!BOT_TOKEN || !CHAT_ID) {
    console.log('📱 Telegram not configured');
    return null;
  }
  
  const message = `
🆕 NEW BOOKING ALERT!

👤 Customer: ${appointmentDetails.customerName}
📞 Phone: ${appointmentDetails.customerPhone}
📧 Email: ${appointmentDetails.customerEmail || 'Not provided'}

✂️ Service: ${appointmentDetails.serviceName}
${appointmentDetails.fadeStyle && appointmentDetails.fadeStyle !== 'none' ? `🎨 Fade Style: ${appointmentDetails.fadeStyle}` : ''}
📅 Date: ${appointmentDetails.appointmentDate}
⏰ Time: ${appointmentDetails.appointmentTime}

💰 Total: £${appointmentDetails.servicePrice.toFixed(2)}
✅ Deposit Paid: £${(appointmentDetails.depositPaid || 10).toFixed(2)}
💳 Balance Due: £${(appointmentDetails.servicePrice - (appointmentDetails.depositPaid || 10)).toFixed(2)}

📍 Location: Unit 5, 24 Queen Street, Gravesend, DA12 2EE

⚠️ IMPORTANT: Add this to your calendar now!
  `.trim();
  
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });
    
    const result = await response.json();
    
    if (result.ok) {
      console.log('✅ Telegram notification sent');
      return result;
    } else {
      console.error('❌ Telegram error:', result);
      return null;
    }
  } catch (error) {
    console.error('❌ Telegram notification failed:', error);
    return null;
  }
};

// Setup instructions for Telegram
export const getTelegramSetupInstructions = () => {
  return `
📱 TELEGRAM NOTIFICATION SETUP:

1. Create a Telegram Bot:
   - Open Telegram and search for @BotFather
   - Send /newbot
   - Choose a name for your bot (e.g., "Uzzi Clips Bookings")
   - Choose a username ending in 'bot' (e.g., "uzziclips_booking_bot")
   - Save the BOT TOKEN you receive

2. Get Your Chat ID:
   - Start a chat with your new bot
   - Send any message to it
   - Visit: https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   - Find your chat_id in the response

3. Add to your .env file:
   TELEGRAM_BOT_TOKEN=your_bot_token_here
   TELEGRAM_CHAT_ID=your_chat_id_here

4. Benefits:
   - Instant push notifications on your phone
   - Works even if email fails
   - Free and reliable
   - Can add multiple admins to receive notifications
  `;
};