// 音乐管理模块 - 后端模块2
// 功能：音乐播放控制、收藏管理、播放历史

const MusicModule = {
    // 当前播放状态
    currentSong: null,
    currentIndex: -1,
    playlist: [],
    isPlaying: false,
    audioPlayer: null,
    simulationInterval: null,
    simulationProgress: 0,

    // 初始化播放器
    init: function() {
        this.audioPlayer = document.getElementById('audioPlayer');
        this.setupAudioEvents();
        this.setVolume(80);
    },

    // 设置音频事件监听
    setupAudioEvents: function() {
        const self = this;
        
        // 时间更新
        this.audioPlayer.addEventListener('timeupdate', function() {
            self.updateProgress();
        });

        // 播放结束
        this.audioPlayer.addEventListener('ended', function() {
            self.nextSong();
        });

        // 可以播放
        this.audioPlayer.addEventListener('canplay', function() {
            if (self.isPlaying) {
                self.audioPlayer.play();
            }
        });
    },

    // 播放歌曲
    playSong: function(song, playlist = null, index = -1) {
        if (!song) return;

        console.log('播放歌曲:', song.title);
        
        this.currentSong = song;
        if (playlist) {
            this.playlist = playlist;
            this.currentIndex = index;
        } else {
            // 如果没有提供播放列表，使用所有歌曲
            this.playlist = MusicData.songs;
            this.currentIndex = this.playlist.findIndex(s => s.id === song.id);
        }

        // 更新播放器UI
        this.updatePlayerUI();

        // 添加到播放历史（不需要登录也能播放）
        this.addToHistory(song);

        // 真实播放音频
        if (song.url && song.url !== '') {
            console.log('准备播放在线音乐:', song.url);
            this.stopSimulation();
            this.audioPlayer.src = song.url;
            
            // 设置较长的超时等待
            const playPromise = this.audioPlayer.play();
            
            if (playPromise !== undefined) {
                playPromise.then(() => {
                    this.isPlaying = true;
                    this.updatePlayButton();
                    console.log('播放成功:', song.title);
                    showToast('▶ 正在播放：' + song.title + ' - ' + song.artist);
                }).catch(error => {
                    console.error('音频播放失败:', error.message);
                    console.error('URL:', song.url);
                    showToast('⚠ 播放失败，请检查网络或刷新页面');
                    // 不再降级到模拟模式，让用户知道真实原因
                });
            }
        } else {
            // 模拟播放
            console.log('使用模拟模式');
            this.isPlaying = true;
            this.updatePlayButton();
            this.startSimulation();
            showToast('▶ 正在播放：' + song.title + ' - ' + song.artist);
        }
    },

    // 切换播放/暂停
    togglePlay: function() {
        if (!this.currentSong) {
            showToast('请先选择一首歌曲');
            return;
        }

        if (this.audioPlayer.src && this.audioPlayer.src !== '') {
            // 有真实音频
            if (this.isPlaying) {
                this.audioPlayer.pause();
                this.isPlaying = false;
                showToast('‖ 已暂停');
            } else {
                this.audioPlayer.play();
                this.isPlaying = true;
                showToast('▶ 继续播放');
            }
        } else {
            // 模拟模式
            this.isPlaying = !this.isPlaying;
            if (this.isPlaying) {
                showToast('▶ 继续播放 (模拟模式)');
            } else {
                showToast('‖ 已暂停 (模拟模式)');
            }
        }
        
        this.updatePlayButton();
        
        // 更新歌词页面旋转状态
        if (typeof LyricModule !== 'undefined') {
            LyricModule.updateRotation(this.isPlaying);
        }
    },

    // 上一首
    prevSong: function() {
        if (this.playlist.length === 0) return;

        this.currentIndex--;
        if (this.currentIndex < 0) {
            this.currentIndex = this.playlist.length - 1;
        }
        this.playSong(this.playlist[this.currentIndex], null, -1);
    },

    // 下一首
    nextSong: function() {
        if (this.playlist.length === 0) return;

        this.currentIndex++;
        if (this.currentIndex >= this.playlist.length) {
            this.currentIndex = 0;
        }
        this.playSong(this.playlist[this.currentIndex], null, -1);
    },

    // 更新播放器UI
    updatePlayerUI: function() {
        if (!this.currentSong) {
            console.log('没有当前歌曲');
            return;
        }

        console.log('更新播放器UI:', this.currentSong.title);
        document.getElementById('playerCover').src = this.currentSong.cover;
        document.getElementById('playerSongName').textContent = this.currentSong.title;
        document.getElementById('playerArtist').textContent = this.currentSong.artist;
        document.getElementById('totalTime').textContent = this.currentSong.duration;
    },

    // 更新播放按钮
    updatePlayButton: function() {
        const playBtn = document.getElementById('playBtn');
        playBtn.textContent = this.isPlaying ? '⏸' : '▶';
    },

    // 更新进度条
    updateProgress: function() {
        const progress = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100 || 0;
        document.getElementById('progressBar').value = progress;
        document.getElementById('currentTime').textContent = this.formatTime(this.audioPlayer.currentTime);
    },

    // 跳转到指定位置
    seekTo: function(percent) {
        if (this.audioPlayer.src && this.audioPlayer.duration) {
            const seekTime = (percent / 100) * this.audioPlayer.duration;
            this.audioPlayer.currentTime = seekTime;
            console.log('跳转到:', seekTime.toFixed(2), '秒');
        }
    },

    // 设置音量
    setVolume: function(volume) {
        if (this.audioPlayer) {
            this.audioPlayer.volume = volume / 100;
        }
    },

    // 格式化时间
    formatTime: function(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    },

    // 添加到播放历史
    addToHistory: function(song) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            console.log('未登录，不记录播放历史');
            return;
        }

        const history = Storage.get('history') || {};
        if (!history[user.id]) {
            history[user.id] = [];
        }

        // 移除重复项
        history[user.id] = history[user.id].filter(s => s.id !== song.id);
        
        // 添加到开头
        history[user.id].unshift({
            ...song,
            playTime: new Date().toISOString()
        });

        // 限制历史记录数量
        if (history[user.id].length > 100) {
            history[user.id] = history[user.id].slice(0, 100);
        }

        Storage.set('history', history);
        console.log('已添加到播放历史');
    },

    // 获取播放历史
    getHistory: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return [];

        const history = Storage.get('history') || {};
        return history[user.id] || [];
    },

    // 清空播放历史
    clearHistory: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return;

        const history = Storage.get('history') || {};
        history[user.id] = [];
        Storage.set('history', history);
    },

    // 收藏/取消收藏歌曲
    toggleFavorite: function(songId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            showToast('请先登录');
            return false;
        }

        const favorites = Storage.get('favorites') || {};
        if (!favorites[user.id]) {
            favorites[user.id] = [];
        }

        const index = favorites[user.id].indexOf(songId);
        let isFavorited;

        if (index > -1) {
            favorites[user.id].splice(index, 1);
            isFavorited = false;
            showToast('已取消收藏');
        } else {
            favorites[user.id].push(songId);
            isFavorited = true;
            showToast('收藏成功');
        }

        Storage.set('favorites', favorites);
        return isFavorited;
    },

    // 检查是否已收藏
    isFavorited: function(songId) {
        const user = UserModule.getCurrentUser();
        if (!user) return false;

        const favorites = Storage.get('favorites') || {};
        const userFavorites = favorites[user.id] || [];
        return userFavorites.includes(songId);
    },

    // 获取收藏列表
    getFavorites: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return [];

        const favorites = Storage.get('favorites') || {};
        const userFavorites = favorites[user.id] || [];
        
        return userFavorites.map(id => MusicData.getSongById(id)).filter(song => song);
    },

    // 开始模拟播放
    startSimulation: function() {
        this.stopSimulation();
        this.simulationProgress = 0;
        
        // 播放背景音乐（使用Web Audio API生成音调）
        this.playBackgroundTone();
        
        // 解析歌曲时长（格式：mm:ss）
        const duration = this.currentSong.duration;
        let totalSeconds = 0;
        
        if (duration && duration !== '--:--') {
            const parts = duration.split(':');
            totalSeconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
        } else {
            totalSeconds = 180; // 默认3分钟
        }
        
        // 每秒更新一次进度
        this.simulationInterval = setInterval(() => {
            if (this.isPlaying) {
                this.simulationProgress++;
                const progress = (this.simulationProgress / totalSeconds) * 100;
                document.getElementById('progressBar').value = progress;
                
                const currentMins = Math.floor(this.simulationProgress / 60);
                const currentSecs = this.simulationProgress % 60;
                document.getElementById('currentTime').textContent = 
                    currentMins + ':' + (currentSecs < 10 ? '0' : '') + currentSecs;
                
                // 播放完成
                if (this.simulationProgress >= totalSeconds) {
                    this.stopBackgroundTone();
                    this.nextSong();
                }
            }
        }, 1000);
    },

    // 播放背景音调
    playBackgroundTone: function() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            // 创建振荡器
            this.oscillator = this.audioContext.createOscillator();
            this.gainNode = this.audioContext.createGain();
            
            this.oscillator.connect(this.gainNode);
            this.gainNode.connect(this.audioContext.destination);
            
            // 根据歌曲ID设置不同音调
            const baseFreq = 200 + (this.currentSong.id * 30);
            this.oscillator.frequency.value = baseFreq;
            this.oscillator.type = 'sine';
            
            // 音量
            this.gainNode.gain.value = 0.1;
            
            this.oscillator.start();
        } catch(e) {
            console.log('无法生成背景音');
        }
    },

    // 停止背景音调
    stopBackgroundTone: function() {
        try {
            if (this.oscillator) {
                this.oscillator.stop();
                this.oscillator = null;
            }
        } catch(e) {
            console.log('停止背景音失败');
        }
    },

    // 停止模拟播放
    stopSimulation: function() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
        this.simulationProgress = 0;
        this.stopBackgroundTone();
    }
};

// 播放控制函数
function togglePlay() {
    MusicModule.togglePlay();
}

function prevSong() {
    MusicModule.prevSong();
}

function nextSong() {
    MusicModule.nextSong();
}

function seekTo(value) {
    MusicModule.seekTo(value);
}

function setVolume(value) {
    MusicModule.setVolume(value);
}

// 播放指定歌曲
function playSongById(songId, playlist = null) {
    console.log('点击播放按钮, 歌曲ID:', songId);
    const song = MusicData.getSongById(songId);
    if (song) {
        const list = playlist || MusicData.songs;
        const index = list.findIndex(s => s.id === songId);
        console.log('找到歌曲:', song.title, '索引:', index);
        MusicModule.playSong(song, list, index);
    } else {
        console.error('未找到歌曲, ID:', songId);
        showToast('歌曲不存在');
    }
}

// 收藏操作
function toggleFavorite(songId) {
    const result = MusicModule.toggleFavorite(songId);
    
    // 更新按钮状态
    const btn = document.querySelector(`[data-song-id="${songId}"] .fav-btn`);
    if (btn) {
        btn.classList.toggle('liked', result);
        btn.textContent = result ? '❤' : '♡';
    }
    
    // 刷新收藏页面
    if (document.getElementById('favoritesPage').classList.contains('active')) {
        renderFavorites();
    }
}

// 显示歌曲详情
function showSongDetail(songId) {
    const song = MusicData.getSongById(songId);
    if (!song) return;

    // 保存当前歌曲ID用于评论
    window.currentDetailSongId = songId;

    const detailHtml = `
        <img src="${song.cover}" alt="${song.title}">
        <div class="detail-info">
            <h2>${song.title}</h2>
            <p class="meta">歌手：${song.artist} | 专辑：${song.album} | 时长：${song.duration}</p>
            <div class="actions">
                <button class="play-btn" onclick="playSongById(${song.id})">▶ 播放</button>
                <button class="fav-btn ${MusicModule.isFavorited(song.id) ? 'liked' : ''}" 
                        onclick="toggleFavorite(${song.id})">
                    ${MusicModule.isFavorited(song.id) ? '❤ 已收藏' : '♡ 收藏'}
                </button>
            </div>
        </div>
    `;

    document.getElementById('songDetail').innerHTML = detailHtml;
    
    // 加载评论
    CommentModule.loadComments(songId);
    
    showPage('songDetail');
}
