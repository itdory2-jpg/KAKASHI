const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({
    logger: pino({ level: 'silent' }),
    printQRInTerminal: true,
    auth: state,
    browser: ['KAKASHI', 'Chrome', '1.0']
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('اتقفل .. هحاول تاني');
      if (shouldReconnect) start();
    } else if (connection === 'open') {
      console.log('كاكاشي اشتغل ✅');
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    console.log('رسالة:', text);

    const lower = text.toLowerCase();
    let reply = '';
    if (lower === 'hi' || lower === 'هاي' || lower === 'السلام عليكم') reply = 'هلا بيك في بوت كاكاشي 🥷';
    else if (lower.includes('كاكاشي')) reply = 'انا كاكاشي .. اؤمرني 🥷';
    else if (lower === 'منيو' || lower === 'menu') reply = 'اكتب : هاي - كاكاشي - منيو';
    else return;

    await sock.sendMessage(from, { text: reply });
  });
}
start();
