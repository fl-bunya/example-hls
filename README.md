
# HLS（HTTP Live Streaming） デモ

<div style="text-align: center;">
  <img src="ffmpeg.jpg" width="300">
</div>

## セグメントファイルの作成

### 単体でのセグメント分割

```
ffmpeg -y -i magicmovie.MOV \
  -c:v h264 -profile:v main -level 4.0 -preset veryfast -crf 22 \
  -c:a aac -b:a 128k -ac 2 -ar 48000 \
  -force_key_frames "expr:gte(t,n_forced*2)" \
  -hls_time 2 -hls_list_size 0 -hls_flags independent_segments \
  -f hls hls/playlist.m3u8
```

### 各画質のセグメントファイルの作成

```
ffmpeg -y -fflags +genpts -ignore_editlist 1 -i magicmovie.MOV \
  -filter_complex '
    [0:v]split=5[v1080][v720][v480][v360][v240];
    [v1080]scale=-2:1080[v1080s];
    [v720] scale=-2:720 [v720s];
    [v480] scale=-2:480 [v480s];
    [v360] scale=-2:360 [v360s];
    [v240] scale=-2:240 [v240s]
  ' \
  -map "[v1080s]" -map a:0 -c:v:0 h264 -b:v:0 5000k -maxrate:v:0 5350k -bufsize:v:0 7500k -c:a:0 aac -b:a:0 192k \
  -map "[v720s]"  -map a:0 -c:v:1 h264 -b:v:1 2800k -maxrate:v:1 2996k -bufsize:v:1 4200k -c:a:1 aac -b:a:1 160k \
  -map "[v480s]"  -map a:0 -c:v:2 h264 -b:v:2 1400k -maxrate:v:2 1498k -bufsize:v:2 2100k -c:a:2 aac -b:a:2 128k \
  -map "[v360s]"  -map a:0 -c:v:3 h264 -b:v:3 800k  -maxrate:v:3 880k  -bufsize:v:3 1200k -c:a:3 aac -b:a:3 96k  \
  -map "[v240s]"  -map a:0 -c:v:4 h264 -b:v:4 400k  -maxrate:v:4 440k  -bufsize:v:4 600k  -c:a:4 aac -b:a:4 64k   \
  -r:v:0 30 -r:v:1 30 -r:v:2 30 -r:v:3 30 -r:v:4 30 \
  -g 60 -sc_threshold 0 \
  -force_key_frames "expr:gte(t,n_forced*2)" \
  -hls_time 2 -hls_flags independent_segments \
  -hls_playlist_type vod -hls_list_size 0 \
  -master_pl_name master.m3u8 \
  -var_stream_map "v:0,a:0,name:1080p v:1,a:1,name:720p v:2,a:2,name:480p v:3,a:3,name:360p v:4,a:4,name:240p" \
  -hls_segment_filename "out/%v/seg_%06d.ts" \
  -f hls "out/%v/playlist.m3u8"
```

## 動作確認

```
npx http-server
```

下記にアクセス

http://127.0.0.1:8080/

下記を読み込み

http://127.0.0.1:8080/hls/playlist.m3u8  
http://127.0.0.1:8080/out/master.m3u8