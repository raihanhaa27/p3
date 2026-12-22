# Iseng VC Bot 🎙️

Bot Discord iseng yang **cuma** bisa 2 hal:

- `@namabot join` → bot masuk voice channel tempat kamu berada
- `@namabot leave` → bot keluar dari voice channel

Bot gak dengerin apa-apa, gak ada audio player, gak akan leave sendiri. Dia stay di voice sampai kamu suruh keluar.

## Setup

### 1. Bikin bot di Discord Developer Portal

1. Buka <https://discord.com/developers/applications> → **New Application**.
2. Tab **Bot** → **Reset Token** → simpan token-nya (ini yang nanti kamu tempel di `.env`).
3. Di tab **Bot**, nyalakan:
   - **Presence Intent** (opsional)
   - **Server Members Intent** (opsional)
   - **Message Content Intent** ← **wajib**, tanpa ini bot gak bisa baca teks `join`/`leave`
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
2. Ketik: `@NamamuBot join`
3. Mau pindah channel? Masuk channel baru, terus `@NamamuBot join` lagi — bot pindah.
4. Mau keluar: `@NamamuBot leave`

Selain `join` dan `leave`, mention lainnya bakal diabaikan.

## Catatan teknis

- Pakai `discord.js` v14 + `@discordjs/voice`.
- Koneksi voice dibuat `selfDeaf: true` — bot literally gak bisa denger apa-apa.
- Gak ada `@discordjs/opus` / `sodium` karena bot gak pernah ngirim audio, jadi gak ada build native yang bisa gagal di Windows.
- Kalau bot ke-kick dari voice sama orang lain, koneksi lama otomatis dibersihin waktu kamu `join` lagi.
