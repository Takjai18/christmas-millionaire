# 彼得團聖誕百萬富翁

團契破冰問答。一頁靜態網站，本局進度存在瀏覽器 `localStorage`（`christmas_millionaire_state_v1`）。

正式網址：https://christmas-millionaire.ymtwill.workers.dev/

靜態檔喺 `public/`：`index.html`、`assets/studio-bg.jpg`、`audio/` 18 段音效。音檔缺失時會自動改用內置合成音。Cloudflare Worker 名稱 `christmas-millionaire`，帳戶 Ymtwill（`db0374b37171e14e52b085a4b4f0d1dc`）。冇多機同步後端。

```bash
CI=1 npx --yes wrangler@4 deploy
```

正式頁冇「下載部署包」按鈕。
