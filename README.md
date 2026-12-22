# Santa Relay

45秒間の共同配達ゲーム。1軒につき1人として数えます。途中で失敗しても、登録済みの配達は残ります。

## ローカル起動

Node.js 26.15 で確認済み。ゲームとAPIは外部パッケージなしで起動できます。

```powershell
npm.cmd start
```

http://127.0.0.1:8787 を開きます。ローカルの集計は santa.sqlite に保存され、本番のD1には転送されません。画面だけを静的ホスティングしても共有集計は動きません。

ソリの照準が金色の帯に入ったとき、タップまたはスペースを押して高度を決めます。煙突から入ったら長押しでツリーまで進みます。子供が起きたら離します。赤いゲージが満杯になると発見されます。毎回の配達で次の家用のアイテムが1つ自動で有効になります。金の煙突は約5%で出現し、お守りを必ず獲得できます。

## Cloudflare Workers と D1 に公開

Cloudflare アカウントとインターネット接続のある端末でプロジェクト直下から実行します。

```powershell
npx.cmd wrangler@4 login
npx.cmd wrangler@4 d1 create santa-relay
```

作成された D1 の UUID を wrangler.toml の REPLACE_WITH_D1_UUID に設定します。バインディング名は DB のままにし、同じバインディングを二重に追加しないでください。

```powershell
npx.cmd wrangler@4 d1 execute santa-relay --remote --file=./schema.sql
npx.cmd wrangler@4 deploy
```

公開先の /api/world を開き、開催年、状態、累計を確認します。2端末で同じURLを開き、片方で1軒配達したあと別端末の再読み込みで反映を確認します。自動更新は表示中30秒間隔です。開発用データは別のD1を用意してください。

- [D1 の導入手順](https://developers.cloudflare.com/d1/get-started/)
- [Workers の上限](https://developers.cloudflare.com/workers/platform/limits/) と [D1 の料金・上限](https://developers.cloudflare.com/d1/platform/pricing/)

無料枠の目安は Workers が1日10万リクエスト、D1 が1日500万行読み取り、10万行書き込みです。1配達だけでも使用済み記録、次の券、合計、インデックスなど複数の書き込みが発生します。開始、定期取得、清掃にも負荷がかかります。今回の開催期間に1,000万人を無料枠のみで処理することはできません。公開時に利用量を監視し、大規模運用前に予算、プラン、負荷試験を検討してください。

## 設定

- worker.js の config で対象年 year と日時 start、end を管理します。初期期間は日本時間の2026年12月1日0時以上、12月26日0時未満。翌年は3項目を更新して再デプロイします。期間外は練習できます。showAfter が false の場合、終了後の合計を非表示にします。
- resetYearly が true のとき年ごとに集計します。false のとき shared という共通の集計を使います。運用途中で年別集計から切り替えて引き継ぐ場合は、配達停止中に該当年の totals.pool を shared に移行してください。過去の集計は自動削除されません。
- minute と day は同じIPの直近60秒と24時間の登録上限。初期値は12件と500件。1分1件にするには minute を1にしますが、複数軒の登録が制限されます。starts は1分の開始上限。IPとトークンは tickets に保持し、開始時に確率的に24時間と有効期間を超えた行を清掃します。イベント終了後は管理者が期限経過後に tickets を清掃してください。
- 開始時のトークンは90秒有効。各配達でトークンを消費し、同じ開始時刻の次の券を発行します。初回は最低6秒、以後は1軒ごとに累積で5.5秒以上必要です。条件付き更新とトリガーで加算を一体化しています。再送は同じ受領情報を返します。プレイ操作自体の完全な検証は行いません。
- 送信中の結果は同じタブの sessionStorage に保持します。通信エラー時は期限内に再送してください。開始時に認証を取得できなかったプレイは端末のみです。IP変更や期限切れの後は新しいプレイを開始してください。
- Turnstile は初期状態で無効です。有効化する場合は公開先ホスト用のウィジェットを作成し、config.turnstileSiteKey を設定して npx.cmd wrangler@4 secret put TURNSTILE_SECRET で秘密鍵を登録後、再デプロイします。認証が完了する前に開始した場合は練習になります。
- public/rules.js の thresholds が称号の軒数、duration がプレイ秒数です。時間やアイテム速度の変更時にはサーバーの firstMs、minMs、maxHouses、ttl も調整してください。翻訳は public/ja.json と public/en.json にあります。

## テスト

```powershell
npm.cmd test
```

SQLite を使ったAPI、実HTTPでの同時再送、描画環境を代替したゲーム進行・失敗・言語・Xのテストを実行します。テスト用DBはメモリ内です。

Chrome のある環境では次の手順で実ブラウザーのテストを行えます。必要に応じて環境変数 BROWSER_PATH に Chromium 実行ファイルを指定してください。

```powershell
npm.cmd install
npm.cmd run browser
```

デスクトップ、スマートフォン、屋内、結果画面のPNGを出力し、再読み込み後の人数を検査します。
