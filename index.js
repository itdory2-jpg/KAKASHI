const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth')
  const sock = makeWASocket({ auth: state })
  sock.ev.on('creds.update', saveCreds)
  sock.ev.on('connection.update', (u) => {
    console.log(u)
  })
  sock.ev.on('messages.upsert', async (m) => {
    const msg = m.messages[0]
    if (!msg.message) return
    const text = msg.message.conversation || ''
    if (text.toLowerCase() === 'هاي') {
      await sock.sendMessage(msg.key.remoteJid, { text: 'اهلا بيك في كاكاشي' })
    }
  })
}
start()
