// Netlify Function: receives the contact form and forwards it to Telegram.
//
// Required environment variables (Netlify → Site configuration → Environment variables):
//   TELEGRAM_BOT_TOKEN  – token from @BotFather
//   TELEGRAM_CHAT_IDS   – comma-separated chat IDs that receive the request

const MAX_FIELD_LENGTH = 1000;

function clean(value) {
  return String(value || '').trim().slice(0, MAX_FIELD_LENGTH);
}

// Escape characters that Telegram's HTML parse mode treats as markup.
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { ok: false, error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = (process.env.TELEGRAM_CHAT_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  if (!token || chatIds.length === 0) {
    return json(500, { ok: false, error: 'Server is not configured' });
  }

  let data;
  try {
    data = JSON.parse(event.body || '{}');
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' });
  }

  const firstName = clean(data.firstName);
  const lastName = clean(data.lastName);
  const contact = clean(data.contact);
  const dressType = clean(data.dressType);
  const message = clean(data.message);

  if (!firstName || !lastName || !contact || !message) {
    return json(400, { ok: false, error: 'Missing required fields' });
  }

  // The message is in Romanian because it is read by the salon owner.
  const text =
    '🌸 <b>Cerere nouă – Casa Miresei</b>\n\n' +
    '👤 <b>Nume:</b> ' + escapeHtml(firstName + ' ' + lastName) + '\n' +
    '📞 <b>Contact:</b> ' + escapeHtml(contact) + '\n' +
    '👗 <b>Tipul rochiei:</b> ' + escapeHtml(dressType) + '\n' +
    '💬 <b>Mesaj:</b> ' + escapeHtml(message) + '\n\n' +
    '⏰ ' + new Date().toLocaleString('ro-RO', { timeZone: 'Europe/Chisinau' });

  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const results = await Promise.all(
    chatIds.map((chatId) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
      })
        .then((response) => response.json())
        .catch(() => ({ ok: false }))
    )
  );

  const delivered = results.some((result) => result.ok);
  return json(delivered ? 200 : 502, { ok: delivered });
};
