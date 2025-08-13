# 🎥 HLS (HTTP Live Streaming) 入門
## Web でストリーミング配信を実装してみよう！

---

## 📝 目次

1. [HLS とは何か？](#hls-とは何か)
2. [HLS の仕組み](#hls-の仕組み)
3. [他の配信方式との比較](#他の配信方式との比較)
4. [実装してみよう](#実装してみよう)
5. [デモタイム](#デモタイム)
6. [まとめ](#まとめ)

---

## 🤔 HLS とは何か？

**HTTP Live Streaming (HLS)** は Apple が開発した動画ストリーミング技術

### 特徴
- 📱 **クロスプラットフォーム**: iOS/Android/Web すべてで動作
- 🔄 **アダプティブビットレート**: 自動で画質調整
- 🌐 **HTTP ベース**: CDN やロードバランサーと相性抜群
- 📺 **ライブ配信対応**: リアルタイム配信も可能

---

## ⚙️ HLS の仕組み

### 1. 動画をセグメントに分割
```
元動画.mp4 → segment1.ts + segment2.ts + segment3.ts + ...
```

### 2. プレイリスト（.m3u8）を作成
```m3u8
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:10
#EXTINF:9.009,
segment1.ts
#EXTINF:9.009,
segment2.ts
#EXTINF:9.009,
segment3.ts
```

### 3. クライアントが順次ダウンロード
1. プレイリストを取得
2. セグメントを順番にダウンロード
3. 再生しながら次のセグメントを準備

---

## 📊 他の配信方式との比較

| 方式 | 遅延 | 実装コスト | 互換性 | 用途 |
|------|------|------------|--------|------|
| **HLS** | 🟡 中（5-30秒） | 🟢 低 | 🟢 高 | 一般的な配信 |
| **WebRTC** | 🟢 低（1秒以下） | 🔴 高 | 🟡 中 | リアルタイム通話 |
| **DASH** | 🟡 中 | 🟡 中 | 🟡 中 | 高画質配信 |
| **RTMP** | 🟢 低 | 🟡 中 | 🔴 低 | Flash 時代の遺産 |

### 🏢 実際のサービス事例

#### 主に HLS を使うサービス
- **Apple TV+**（当然HLS、CMAFベース）
- **iTunes Store** 映画/TV番組配信
- **Abema**（HLSベース）
- **ニコニコ生放送**（HLS）
- **U-NEXT**（HLS）
- **FOD**（HLS）
- **テレビ局系の公式配信サービス**（TVer、NHK+など）

#### 主に DASH （Dynamic Adaptive Streaming over HTTP） を使うサービス
（※Apple製品向けはHLS併用が多い）
- **YouTube**  
  - PCブラウザ: DASH  
  - iOSアプリ/Safari: HLS
- **Netflix**（PCブラウザはDASH、Apple端末はHLS）
- **Amazon Prime Video**（PCはDASH、AppleはHLS）
- **Disney+**（同上）
- **Hulu**（米国版も日本版もPCはDASH）
- **Twitch**（WebプレイヤーはDASH系、低遅延モードは別プロトコル）

---

## 💻 実装してみよう

### 必要なもの
- HTML5 の `<video>` 要素
- **hls.js** ライブラリ（Safari 以外）
- HLS ストリーム URL

### 基本的な実装

```html
<!-- HTML -->
<video id="video" controls></video>
<script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
```

```javascript
// JavaScript
const video = document.getElementById('video');
const hlsUrl = 'https://example.com/playlist.m3u8';

if (Hls.isSupported()) {
  // hls.js を使用（Chrome, Firefox など）
  const hls = new Hls();
  hls.loadSource(hlsUrl);
  hls.attachMedia(video);
} else if (video.canPlayType('application/vnd.apple.mpegurl')) {
  // ネイティブサポート（Safari）
  video.src = hlsUrl;
}
```

---

## 🔧 高度な機能

### 1. MediaSource API との関係

HLS.js は内部で **MediaSource Extensions (MSE)** を使用

```javascript
// MediaSource がサポートされているかチェック
if ('MediaSource' in window) {
  console.log('MSE サポートあり');
  // HLS.js が使用可能
}

// MediaSource の仕組み
// 1. MediaSource オブジェクトを作成
// 2. SourceBuffer を追加してメディアデータを処理  
// 3. セグメントを appendBuffer() でバッファに追加
// 4. HTMLVideoElement で再生
```

### 2. 品質選択機能

```javascript
// 品質レベルを取得
hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
  const levels = data.levels;
  levels.forEach((level, index) => {
    console.log(`Level ${index}: ${level.height}p, ${level.bitrate}bps`);
  });
});

// 手動で品質を変更
hls.currentLevel = 2; // 3番目の品質レベルを選択
hls.currentLevel = -1; // 自動選択に戻す
```

### 3. エラーハンドリング

```javascript
hls.on(Hls.Events.ERROR, (event, data) => {
  if (data.fatal) {
    switch(data.type) {
      case Hls.ErrorTypes.NETWORK_ERROR:
        console.error('ネットワークエラー');
        break;
      case Hls.ErrorTypes.MEDIA_ERROR:
        console.error('メディアエラー');
        break;
      default:
        console.error('その他のエラー');
        break;
    }
  }
});
```

---

## 🌟 今回作成したデモの特徴

### 実装した機能
✅ **自動品質選択**  
✅ **手動品質切り替え**  
✅ **エラーハンドリング**  
✅ **複数のテスト用 URL**  
✅ **レスポンシブデザイン**  
✅ **ライブステータス表示**  

### コード構成
```
├── index.html    # UI とレイアウト
└── app.js        # HLS プレイヤーのロジック
```

---

## 🎬 デモタイム

実際に動かしてみましょう！

### テスト用 URL
1. **Tears of Steel** - 映画予告編
2. **Sintel** - アニメーション作品  
3. **Elephant Dream** - クラシックなテスト動画

### 確認ポイント
- 🔄 自動品質切り替え
- 🎛️ 手動品質選択
- ⚠️ エラー処理
- 📱 モバイル対応

---

## 💡 実用的なTips

### パフォーマンス最適化
```javascript
const hls = new Hls({
  enableWorker: true,        // Web Worker を使用
  lowLatencyMode: true,      // 低遅延モード
  backBufferLength: 90,      // バッファ管理
  maxBufferSize: 60 * 1000 * 1000  // 最大バッファサイズ
});
```

### モバイル対応
```html
<video 
  controls 
  playsinline          <!-- iOS でインライン再生 -->
  preload="metadata"   <!-- メタデータのみプリロード -->
>
```

---

## 🚀 実際の運用で考慮すべきこと

### サーバーサイド
- **CDN の活用**: 配信コストと品質向上
- **セグメント長**: 遅延 vs バッファリング のトレードオフ
- **複数ビットレート**: 様々な回線速度への対応

### クライアントサイド  
- **フォールバック**: HLS 非対応ブラウザ対応
- **アナリティクス**: 視聴データの収集
- **DRM**: コンテンツ保護（必要に応じて）

---

## 📈 HLS の未来

### 新しい標準
- **Low Latency HLS (LL-HLS)**: 遅延を 2-6 秒まで短縮
- **AV1 コーデック**: より効率的な圧縮
- **WebAssembly**: より高速な処理

### 活用場面の拡大
- 🎮 **ゲーム配信**: Twitch, YouTube Gaming
- 📚 **教育**: オンライン学習プラットフォーム  
- 🏢 **企業**: ウェビナー、社内研修

---

## 🎯 まとめ

### HLS を選ぶべき理由
1. **📱 高い互換性** - ほぼすべてのデバイスで動作
2. **⚡ 簡単実装** - 数行のコードで開始可能
3. **🔧 豊富な機能** - アダプティブ、エラー処理など
4. **🌐 スケーラブル** - CDN との相性が良い

### 始めの一歩
1. 今回のデモコードを試してみる
2. 自分のコンテンツで HLS を生成してみる
3. 実際のプロダクトに組み込んでみる

---

## 🙋‍♂️ Q&A

### よくある質問

**Q: HLS と WebRTC、どちらを選ぶべき？**  
A: 用途次第！リアルタイム性が重要なら WebRTC、一般的な動画配信なら HLS

**Q: Safari で hls.js は必要？**  
A: 不要！Safari は HLS をネイティブサポート

**Q: MediaSource API とは何？**  
A: JavaScript で動画データを動的に制御する API。HLS.js が内部で使用している

**Q: MSE をサポートしていないブラウザは？**  
A: 古い Internet Explorer など。ただし現代のブラウザはほぼ全てサポート済み

**Q: 遅延を短くするには？**  
A: セグメント長を短くする、Low Latency HLS を使用する

---

## 📚 参考リンク

- [HLS.js 公式ドキュメント](https://github.com/video-dev/hls.js/)
- [Apple HLS 仕様](https://tools.ietf.org/html/rfc8216)
- [MediaSource Extensions API](https://developer.mozilla.org/ja/docs/Web/API/MediaSource)
- [今回のデモコード](./index.html)

---

## 🎉 ありがとうございました！

質問があればお気軽にどうぞ 🙋‍♂️

**デモファイル**  
📁 `index.html` - HLS プレイヤーデモ  
📁 `app.js` - JavaScript 実装  
📄 `LT.md` - この資料