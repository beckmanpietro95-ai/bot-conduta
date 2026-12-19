const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

let warns = {};
let mutados = [];
let soAdm = true;

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
});

client.on('qr', qr => { qrcode.generate(qr, { small: true }); });
client.on('ready', () => console.log('Makima pronta!'));

client.on('message_create', async msg => {
  try {
    if (!msg.from.endsWith('@g.us')) return;
    const chat = await msg.getChat();
    const sender = await msg.getContact();
    const mentioned = await msg.getMentions();
    const target = mentioned[0];
    const body = msg.body.trim();

    // Apaga msg de mutado
    if (mutados.includes(sender.id._serialized)) {
      await msg.delete(true); return;
    }

    // Verifica se é ADM
    let isAdm = false;
    for (let p of chat.participants) {
      if (p.id._serialized === sender.id._serialized && p.isAdmin) isAdm = true;
    }

    // !soadm - liga/desliga modo só ADM usa comando
    if (body === '!soadm') {
      if (!isAdm) return;
      soAdm = !soAdm;
      return msg.reply(soAdm ? 'Modo SOADM ligado! Só ADM usa comando.' : 'Modo SOADM desligado! Todo mundo pode usar.');
    }

    // Se soAdm ligado, só ADM usa comando
    if (soAdm && !isAdm) return;

    // !adv
    if (body.startsWith('!adv')) {
      if (!target) return msg.reply('Marca quem tu quer dar adv! Ex: !adv @fulano');
      let id = target.id._serialized;
      warns[id] = (warns[id] || 0) + 1;
      if (warns[id] >= 5) {
        await chat.removeParticipants([id]);
        warns[id] = 0;
        return msg.reply('Banido! Chegou em 5 advs.');
      }
      return msg.reply(`Adv aplicado! @${target.id.user} agora tem ${warns[id]}/5 advs.`);
    }

    // !rmadv
    if (body.startsWith('!rmadv')) {
      if (!target) return msg.reply('Marca quem tu quer tirar adv!');
      warns[target.id._serialized] = 0;
      return msg.reply('Adv zerado!');
    }

    // !listaadv
    if (body === '!listaadv') {
      let txt = 'Lista de Advs:\n';
      for (let id in warns) if (warns[id] > 0) txt += `@${id.split('@')[0]}: ${warns[id]}/5\n`;
      return msg.reply(txt === 'Lista de Advs:\n' ? 'Ninguém tem adv!' : txt);
    }

    // !ban
    if (body.startsWith('!ban')) {
      if (!target) return msg.reply('Marca quem tu quer banir!');
      await chat.removeParticipants([target.id._serialized]);
      return msg.reply('Banido!');
    }

    // !mute
    if (body.startsWith('!mute')) {
      if (!target) return msg.reply('Marca quem tu quer mutar!');
      mutados.push(target.id._serialized);
      await msg.delete(true);
      return msg.reply('Mutado! As msgs dele vão ser apagadas.');
    }

    // !desmute
    if (body.startsWith('!desmute')) {
      if (!target) return msg.reply('Marca quem tu quer desmutar!');
      mutados = mutados.filter(x => x !== target.id._serialized);
      return msg.reply('Desmutado!');
    }

    // !promover
    if (body.startsWith('!promover')) {
      if (!target) return msg.reply('Marca quem tu quer promover!');
      await chat.promoteParticipants([target.id._serialized]);
      return msg.reply('Promovido a ADM!');
    }

    // !rebaixar
    if (body.startsWith('!rebaixar')) {
      if (!target) return msg.reply('Marca quem tu quer rebaixar!');
      await chat.demoteParticipants([target.id._serialized]);
      return msg.reply('Rebaixado!');
    }

    // !t / T - menciona todos
    if (body === '!t' || body === 'T') {
      let text = 'Chamando todo mundo!\n';
      let mentions = [];
      for (let p of chat.participants) { text += `@${p.id.user} `; mentions.push(p.id._serialized); }
      return chat.sendMessage(text, { mentions });
    }

    // A - abrir
    if (body === 'A') { await chat.setMessagesAdminsOnly(false); return msg.reply('Grupo aberto!'); }
    // F - fechar
    if (body === 'F') { await chat.setMessagesAdminsOnly(true); return msg.reply('Grupo fechado!'); }

    // Linkgp
    if (body === 'Linkgp') { let link = await chat.getInviteCode(); return msg.reply('https://chat.whatsapp.com/' + link); }

    // !tk - rouba figurinha
    if (body === '!tk') {
      if (!msg.hasQuotedMsg) return msg.reply('Responde uma figurinha com !tk!');
      let quoted = await msg.getQuotedMessage();
      if (!quoted.hasMedia) return msg.reply('Tem que ser uma figurinha!');
      let media = await quoted.downloadMedia();
      await chat.sendMessage(media, {
        sendMediaAsSticker: true,
        stickerName: 'Makima',
        stickerAuthor: '@' + sender.id.user
      });
      return;
    }

    // !hbx
    if (body === '!hbx') { for (let i = 0; i < 5; i++) await msg.reply('HBX'); }

  } catch (e) { console.log(e); }
});

client.initialize();
