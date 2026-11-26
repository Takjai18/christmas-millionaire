# 彼得團聖誕百萬富翁

團契破冰問答。一頁靜態網站，本局進度存在瀏覽器 `localStorage`（`christmas_millionaire_state_v1`）。

正式網址：https://christmas-millionaire.ymtwill.workers.dev/

靜態檔喺 `public/`：`index.html`、`assets/studio-bg.jpg`、`audio/` 18 段音效。音檔缺失時會自動改用內置合成音。Cloudflare Worker 名稱 `christmas-millionaire`，帳戶 Ymtwill（`db0374b37171e14e52b085a4b4f0d1dc`）。

主持同步經呢個網站嘅 WebSocket（`/sync`，Durable Object `SyncRoom`）。後台主電腦開「📡 主持同步」產生 QR Code，台前機用 `?cohost=` 加入。Co-Host 本機靜音，音效由主電腦播出；「✅ 正解」只出現喺 Co-Host 畫面。iPhone 唔再用 PeerJS，因為佢嘅中轉伺服器已經唔存在，同一 Wi-Fi 嘅兩部電腦先連到。

```bash
CI=1 npx --yes wrangler@4 deploy
```

正式頁冇「下載部署包」按鈕。
