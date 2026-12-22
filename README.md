# Iseng VC Bot 🎙️

Bot Discord iseng yang **cuma** bisa 2 hal:

- `@namabot join` → bot masuk voice channel tempat kamu berada
- `@namabot leave` → bot keluar dari voice channel

Bot gak dengerin apa-apa, gak ada audio player, gak akan leave sendiri. Dia stay di voice sampai kamu suruh keluar.

## Setup

### 1. Bikin bot di Discord Developer Portal

1. Buka <https://discord.com/developers/applications> → **New Application**.
2. Tab **Bot** → **Reset Token** → simpan token-nya (ini yang nanti kamu tempel di `.env`).
3. Di tab **Bot** → bagian **Privileged Gateway Intents**, nyalain **Message Content Intent** → **Save Changes**.

   > Kenapa wajib? Di Discord, mention ke *role* otomatis bot (`@BotAFK` dengan ikon `@`) itu beda dengan mention ke *akun* bot (yang ada badge **BOT**). Tanpa intent ini, kalau yang ke-tag role-nya, Discord ngirim `content` kosong dan bot diem aja. Kalau intent-nya ada di kode tapi lupa dinyalain di portal, bot gagal login dengan error `Used disallowed intents` (close code 4014).
4. Tab **OAuth2 → URL Generator**:
   - Scopes: `bot`
   - Bot Permissions: **View Channels**, **Send Messages**, **Connect** (Speak gak wajib)
   - Copy URL-nya, invite ke server kamu.

### 2. Isi token

```powershell
copy .env.example .env
```

Buka `.env`, tempel token kamu:

```
DISCORD_TOKEN=paste_token_disini
```

### 3. Jalanin

```powershell
npm install
npm start
```

Kalau sukses, console bakal nampilin:

```
[OK] Login sebagai NamamuBot#1234
[OK] Command aktif: join, leave
```

## Cara pakai

1. Masuk voice channel dulu.
2. Ketik: `@NamamuBot join` — boleh tag **akun bot** (yang ada badge BOT) atau **role bot**-nya, dua-duanya jalan.
3. Mau pindah channel? Masuk channel baru, terus `@NamamuBot join` lagi — bot pindah.
4. Mau keluar: `@NamamuBot leave`

Selain `join` dan `leave`, mention lainnya bakal diabaikan.

## Deploy ke Railway

1. Push repo ke GitHub, terus di Railway: **New Project → Deploy from GitHub repo**.
2. Buka service → tab **Variables** → tambahin:
   - `DISCORD_TOKEN` = token bot kamu
3. Gak perlu setting start command — Railway otomatis jalanin `npm start` (`node index.js`).
4. Jangan pakai flag `--env-file-if-exists` di start script: itu butuh Node 22.9+ dan Node default di Railway bisa lebih lama (`node: bad option`). Sekarang `.env` dibaca sendiri sama `load-env.js`, dan di Railway env var di-inject langsung jadi `.env` gak dibutuhkan.

> ⚠️ **Catatan:** beberapa platform (termasuk Railway) dikenal memblokir **UDP keluar**, padahal voice Discord butuh UDP buat IP discovery. Kalau log macet di `[VOICE] signalling -> connecting` terus gak pernah `ready`, kemungkinan itu penyebabnya — solusinya pakai VPS yang UDP-nya bebas, atau jalanin di PC sendiri.

## Catatan teknis

- Pakai `discord.js` v14 + `@discordjs/voice` **>= 0.19.2**.
- Discord sekarang mewajibkan **DAVE (E2EE voice)** di voice channel. `@discordjs/voice` 0.18.x belum support DAVE, jadi join-nya bakal nyangkut dan timeout `AbortError` walau bot-nya kelihatan masuk channel. Versi 0.19.x udah bawa `@snazzah/davey` (prebuilt buat Windows) — **jangan downgrade ke 0.18**.
- Koneksi voice dibuat `selfDeaf: true` — bot literally gak bisa denger apa-apa.
- Gak ada `@discordjs/opus` / `sodium` karena bot gak pernah ngirim/nerima audio, jadi gak ada build native yang bisa gagal di Windows selain `@snazzah/davey` (yang udah prebuilt).
- Kalau bot ke-kick dari voice sama orang lain, koneksi lama otomatis dibersihin waktu kamu `join` lagi.
