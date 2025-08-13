class HLSPlayer {
    constructor() {
        this.video = document.getElementById('video');
        this.urlInput = document.getElementById('urlInput');
        this.loadBtn = document.getElementById('loadBtn');
        this.playBtn = document.getElementById('playBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.status = document.getElementById('status');
        this.qualitySelect = document.getElementById('qualitySelect');
        this.hls = null;
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        this.loadBtn.addEventListener('click', () => this.loadStream());
        this.playBtn.addEventListener('click', () => this.play());
        this.pauseBtn.addEventListener('click', () => this.pause());
        
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.loadStream();
            }
        });
        
        this.qualitySelect.addEventListener('change', () => {
            this.changeQuality();
        });
        
        document.querySelectorAll('.sample-url').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const url = e.target.dataset.url;
                this.urlInput.value = url;
                this.loadStream();
            });
        });
        
        this.video.addEventListener('loadstart', () => {
            this.updateStatus('動画を読み込んでいます...', 'loading');
        });
        
        this.video.addEventListener('canplay', () => {
            this.updateStatus('読み込み完了！再生可能です。', 'success');
            this.playBtn.disabled = false;
            this.pauseBtn.disabled = false;
        });
        
        this.video.addEventListener('error', (e) => {
            this.updateStatus(`動画エラー: ${e.message || '不明なエラー'}`, 'error');
        });
        
        this.video.addEventListener('play', () => {
            this.playBtn.disabled = true;
            this.pauseBtn.disabled = false;
        });
        
        this.video.addEventListener('pause', () => {
            this.playBtn.disabled = false;
            this.pauseBtn.disabled = true;
        });
    }
    
    loadStream() {
        const url = this.urlInput.value.trim();
        
        if (!url) {
            this.updateStatus('URLを入力してください。', 'error');
            return;
        }
        
        this.updateStatus('ストリームを読み込んでいます...', 'loading');
        this.resetControls();
        this.clearQualityOptions();
        
        if (this.hls) {
            this.hls.destroy();
        }
        
        if (Hls.isSupported()) {
            this.loadWithHls(url);
        } else if (this.video.canPlayType('application/vnd.apple.mpegurl')) {
            this.loadNatively(url);
        } else {
            this.updateStatus('このブラウザはHLSをサポートしていません。', 'error');
        }
    }
    
    loadWithHls(url) {
        this.hls = new Hls({
            debug: false,
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
        });
        
        this.hls.loadSource(url);
        this.hls.attachMedia(this.video);
        
        this.hls.on(Hls.Events.MEDIA_ATTACHED, () => {
            console.log('HLS: Media attached');
        });
        
        this.hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
            console.log('HLS: Manifest parsed', data);
            this.updateStatus(`マニフェストを解析しました。品質レベル: ${data.levels.length}`, 'success');
            this.populateQualityOptions(data.levels);
        });
        
        this.hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
            console.log('HLS: Level switched to', data.level);
            const level = this.hls.levels[data.level];
            if (level) {
                this.updateStatus(`品質を変更しました: ${level.height}p (${Math.round(level.bitrate / 1000)}kbps)`, 'success');
            }
        });
        
        this.hls.on(Hls.Events.ERROR, (event, data) => {
            console.error('HLS Error:', data);
            
            if (data.fatal) {
                switch (data.type) {
                    case Hls.ErrorTypes.NETWORK_ERROR:
                        this.updateStatus('ネットワークエラー: ストリームに接続できません', 'error');
                        break;
                    case Hls.ErrorTypes.MEDIA_ERROR:
                        this.updateStatus('メディアエラー: 動画を再生できません', 'error');
                        break;
                    default:
                        this.updateStatus(`重大なエラー: ${data.details}`, 'error');
                        break;
                }
            } else {
                this.updateStatus(`警告: ${data.details}`, 'loading');
            }
        });
        
        this.hls.on(Hls.Events.FRAG_LOADED, () => {
            if (!this.video.paused && this.status.textContent.includes('読み込んでいます')) {
                this.updateStatus('ストリーミング中...', 'success');
            }
        });
    }
    
    loadNatively(url) {
        this.video.src = url;
        this.updateStatus('ネイティブHLS再生を使用しています（Safari）', 'success');
    }
    
    populateQualityOptions(levels) {
        this.qualitySelect.innerHTML = '<option value="-1">自動</option>';
        
        levels.forEach((level, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `${level.height}p (${Math.round(level.bitrate / 1000)}kbps)`;
            this.qualitySelect.appendChild(option);
        });
    }
    
    clearQualityOptions() {
        this.qualitySelect.innerHTML = '<option value="-1">自動</option>';
    }
    
    changeQuality() {
        if (!this.hls) return;
        
        const selectedLevel = parseInt(this.qualitySelect.value);
        this.hls.currentLevel = selectedLevel;
        
        if (selectedLevel === -1) {
            this.updateStatus('品質: 自動選択に設定しました', 'success');
        }
    }
    
    play() {
        this.video.play().catch(error => {
            console.error('Play error:', error);
            this.updateStatus(`再生エラー: ${error.message}`, 'error');
        });
    }
    
    pause() {
        this.video.pause();
    }
    
    resetControls() {
        this.playBtn.disabled = true;
        this.pauseBtn.disabled = true;
    }
    
    updateStatus(message, type = '') {
        this.status.textContent = message;
        this.status.className = `status ${type}`;
        
        setTimeout(() => {
            if (type === 'loading' && this.status.textContent === message) {
                this.status.className = 'status';
            }
        }, 5000);
    }
    
    destroy() {
        if (this.hls) {
            this.hls.destroy();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.hlsPlayer = new HLSPlayer();
    
    window.addEventListener('beforeunload', () => {
        if (window.hlsPlayer) {
            window.hlsPlayer.destroy();
        }
    });
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        console.log('HLS Demo loaded successfully');
    });
}