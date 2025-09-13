// Telegram Bot API integration helpers
export interface TelegramBotInfo {
  id: number;
  is_bot: boolean;
  first_name: string;
  username: string;
  can_join_groups: boolean;
  can_read_all_group_messages: boolean;
  supports_inline_queries: boolean;
}

export async function validateBotToken(token: string): Promise<TelegramBotInfo | null> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const data = await response.json();
    
    if (data.ok && data.result) {
      return data.result;
    }
    return null;
  } catch (error) {
    console.error('Bot token validation error:', error);
    return null;
  }
}

export async function sendMessage(token: string, chatId: string, text: string, options: any = {}) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...options,
      }),
    });
    
    const data = await response.json();
    return data.ok ? data.result : null;
  } catch (error) {
    console.error('Send message error:', error);
    return null;
  }
}

export async function sendPhoto(token: string, chatId: string, photo: string, caption?: string, options: any = {}) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        photo,
        caption,
        ...options,
      }),
    });
    
    const data = await response.json();
    return data.ok ? data.result : null;
  } catch (error) {
    console.error('Send photo error:', error);
    return null;
  }
}

export async function sendDocument(token: string, chatId: string, document: string, caption?: string, options: any = {}) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        document,
        caption,
        ...options,
      }),
    });
    
    const data = await response.json();
    return data.ok ? data.result : null;
  } catch (error) {
    console.error('Send document error:', error);
    return null;
  }
}
