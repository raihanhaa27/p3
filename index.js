import {
  Client,
  Events,
  GatewayIntentBits,
  ActivityType,
} from 'discord.js';
import {
  joinVoiceChannel,
  getVoiceConnection,
  VoiceConnectionStatus,
  entersState,
} from '@discordjs/voice';
import { loadDotEnv } from './load-env.js';

// Lokal: baca token dari .env. Di Railway: env var di-inject platform, file .env gak ada.
loadDotEnv();

const TOKEN = process.env.DISCORD_TOKEN;

if (!TOKEN) {
  console.error('[ERROR] DISCORD_TOKEN belum diisi. Salin .env.example jadi .env lalu isi token-nya.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    // MessageContent SENGAJA gak dipakai: itu privileged intent yang harus
    // di-toggle di Developer Portal. Discord selalu ngasih isi pesan untuk
    // pesan yang me-mention bot, jadi command "@bot join" tetap kebaca.
  ],
});

const JOIN_TIMEOUT_MS = 20_000;

client.once(Events.ClientReady, (c) => {
  console.log(`[OK] Login sebagai ${c.user.tag}`);
  console.log(`[OK] Ada di ${c.guilds.cache.size} server: ${c.guilds.cache.map((g) => g.name).join(', ') || '-'}`);
  console.log('[OK] Command aktif: join, leave');
  c.user.setActivity({ name: '@bot join', type: ActivityType.Playing });
});

client.on(Events.Error, (err) => console.error('[CLIENT] error:', err));
client.on(Events.Warn, (msg) => console.warn('[CLIENT] warn:', msg));
process.on('unhandledRejection', (err) => console.error('[UNHANDLED] rejection:', err));

async function handleJoin(message) {
  const member = message.member;

  if (!member?.voice?.channelId) {
    return message.reply('Masuk voice channel dulu baru @gw join.');
  }

  const channel = member.voice.channel;
  const guild = message.guild;
  const existing = getVoiceConnection(guild.id);

  if (existing) {
    const sameChannel =
      existing.joinConfig.channelId === channel.id &&
      existing.state.status !== VoiceConnectionStatus.Destroyed &&
      existing.state.status !== VoiceConnectionStatus.Disconnected;

    if (sameChannel) {
      return message.reply('Gw udah di sini kok.');
    }
    // Dipindah channel atau koneksi basi -> bersihkan dulu biar gak numpuk.
    existing.destroy();
  }

  let connection;
  try {
    connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: false,
    });
  } catch (err) {
    console.error('[JOIN] gagal bikin koneksi:', err);
    return message.reply('Gagal join. Coba lagi ya.');
  }

  connection.on(VoiceConnectionStatus.Error, (err) => {
    console.error('[VOICE] error:', err);
  });

  connection.on('stateChange', (oldState, newState) => {
    console.log(`[VOICE] ${oldState.status} -> ${newState.status}`);
    if (newState.status === VoiceConnectionStatus.Disconnected) {
      console.error('[VOICE] disconnected:', {
        reason: newState.reason,
        closeCode: newState.closeCode,
      });
    }
  });

  try {
    await entersState(connection, VoiceConnectionStatus.Ready, JOIN_TIMEOUT_MS);
  } catch (err) {
    console.error('[JOIN] timeout/error nunggu ready:', err);
    connection.destroy();
    return message.reply('Koneksi voice-nya gagal. Coba lagi ya.');
  }

  return message.reply(`Oke gw join **${channel.name}**.`);
}

function handleLeave(message) {
  const connection = getVoiceConnection(message.guild.id);

  if (!connection) {
    return message.reply('Gw gak join di mana-mana.');
  }

  connection.destroy();
  return message.reply('Oke gw cabut.');
}

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild) return;
  if (!message.mentions.has(client.user.id)) return;

  // Diagnostic: kelihatan di log kalau pesan yang mention bot beneran nyampe,
  // dan apakah isi pesan / daftar mention-nya kebaca.
  console.log(
    `[MSG] dari ${message.author.tag} di #${message.channel.name} | ` +
      `content=${JSON.stringify(message.content)} | mentions=${message.mentions.users.size}`,
  );

  // Buang bagian mention, sisanya jadi command.
  const command = message.content
    .replace(/<@!?(\d+)>/g, '')
    .trim()
    .toLowerCase();
  console.log(`[CMD] "${command}"`);

  if (command === 'join') {
    await handleJoin(message).catch((err) => {
      console.error('[JOIN] error:', err);
      message.reply('Ada error, cek console bot-nya.').catch(() => {});
    });
    return;
  }

  if (command === 'leave') {
    handleLeave(message);
  }
  // Command lain diem aja, sesuai spec cuma ada 2 command.
});

client.login(TOKEN);
