# zerost-web-demo

NSI 발표용 **모바일 웹 시연**. 앱인토스 전체 기능이 아니라 핵심 루프만 보여줍니다.

**URL:** https://demo.zero-st.com  
**예비:** https://zerost-web-demo.zerost-official.workers.dev

## 시연 루프

출석 → 미션 인증(가짜 카메라) → 재료 → 마녀스프 → 가챠 → 마이

## 로컬

```bash
npm install
npm run dev
```

## 배포 (Cloudflare Worker + Assets)

```bash
npm run deploy
```

`wrangler.toml`에 `demo.zero-st.com` custom domain이 연결되어 있습니다.
