// Capsula home — приём заявок и отправка в Telegram.
// Ключи берутся из настроек Vercel (Environment Variables), в коде их нет:
//   TELEGRAM_BOT_TOKEN — ключ бота от @BotFather
//   TELEGRAM_CHAT_ID   — числовой ID получателя заявок

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function ruDate(iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end(JSON.stringify({ ok: false })); }

  var b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  function reply(code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); }
  if (!b || typeof b !== 'object') return reply(400, { ok: false, error: 'bad_request' });

  if (b.website) return reply(200, { ok: true });           // ловушка для роботов: молча «успех»

  var name = clip(b.name, 80), phone = clip(b.phone, 30), contact = clip(b.contact, 80);
  var checkin = ruDate(b.checkin), checkout = ruDate(b.checkout);
  var guests = Math.max(1, Math.min(6, parseInt(b.guests, 10) || 1));
  var message = clip(b.message, 600), source = clip(b.source, 40);
  if (name.length < 2 || phone.replace(/\D/g, '').length < 9 || !checkin || !checkout || b.checkout <= b.checkin) {
    return reply(400, { ok: false, error: 'invalid' });
  }
  var nights = Math.round((Date.parse(b.checkout) - Date.parse(b.checkin)) / 864e5);

  var token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return reply(500, { ok: false, error: 'not_configured' });

  var lines = [
    '🔔 <b>Новая заявка · Capsula home</b>', '',
    '👤 <b>Имя:</b> ' + esc(name),
    '📞 <b>Телефон:</b> ' + esc(phone)
  ];
  if (contact) lines.push('💬 <b>Instagram/Telegram:</b> ' + esc(contact));
  lines.push('📅 <b>Даты:</b> ' + checkin + ' → ' + checkout + ' (ночей: ' + nights + ')');
  lines.push('👥 <b>Гостей:</b> ' + guests);
  lines.push('🐾 <b>Питомец:</b> ' + (b.pet ? 'да (+50 BYN)' : 'нет'));
  if (message) lines.push('', '📝 ' + esc(message));
  if (source) lines.push('', '🔗 Источник: ' + esc(source));

  try {
    var r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: lines.join('\n'), parse_mode: 'HTML', disable_web_page_preview: true })
    });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok || !j.ok) return reply(502, { ok: false, error: 'telegram' });
    return reply(200, { ok: true });
  } catch (e) {
    return reply(502, { ok: false, error: 'network' });
  }
};