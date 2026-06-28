// 本地音乐模块
const LocalMusicModule = {
    localSongs: [],
    
    // 处理本地音乐文件
    handleFiles: function(files) {
        if (!files || files.length === 0) {
            showToast('未选择文件');
            return;
        }
        
        console.log('导入音乐文件数量:', files.length);
        let addedCount = 0;
        
        Array.from(files).forEach((file, index) => {
            if (file.type.startsWith('audio/')) {
                const url = URL.createObjectURL(file);
                const fileName = file.name.replace(/\.[^/.]+$/, ''); // 去除扩展名
                
                // 尝试解析文件名（格式：歌手 - 歌曲名）
                let title = fileName;
                let artist = '未知歌手';
                
                if (fileName.includes(' - ')) {
                    const parts = fileName.split(' - ');
                    artist = parts[0].trim();
                    title = parts[1].trim();
                } else if (fileName.includes('-')) {
                    const parts = fileName.split('-');
                    artist = parts[0].trim();
                    title = parts[1].trim();
                }
                
                const localSong = {
                    id: 'local_' + Date.now() + '_' + index,
                    title: title,
                    artist: artist,
                    album: '本地音乐',
                    duration: '--:--',
                    cover: 'https://picsum.photos/200?random=' + (100 + index),
                    url: url,
                    isLocal: true,
                    file: file
                };
                
                this.localSongs.push(localSong);
                addedCount++;
                
                // 获取音频时长
                this.getAudioDuration(file, localSong);
            }
        });
        
        if (addedCount > 0) {
            showToast(`成功导入 ${addedCount} 首本地音乐`);
            this.saveToStorage();
            this.renderLocalMusic();
            showPage('localMusic');
        } else {
            showToast('未找到有效的音频文件');
        }
    },
    
    // 获取音频时长
    getAudioDuration: function(file, song) {
        const audio = new Audio();
        audio.src = URL.createObjectURL(file);
        
        audio.addEventListener('loadedmetadata', () => {
            const duration = audio.duration;
            const mins = Math.floor(duration / 60);
            const secs = Math.floor(duration % 60);
            song.duration = mins + ':' + (secs < 10 ? '0' : '') + secs;
            this.renderLocalMusic();
        });
    },
    
    // 保存到本地存储
    saveToStorage: function() {
        const songsData = this.localSongs.map(song => ({
            id: song.id,
            title: song.title,
            artist: song.artist,
            album: song.album,
            duration: song.duration,
            cover: song.cover,
            isLocal: true
        }));
        Storage.set('localSongs', songsData);
    },
    
    // 从本地存储加载
    loadFromStorage: function() {
        const songsData = Storage.get('localSongs');
        if (songsData && songsData.length > 0) {
            console.log('从存储加载本地音乐:', songsData.length, '首');
        }
    },
    
    // 渲染本地音乐列表
    renderLocalMusic: function() {
        const container = document.getElementById('localMusicList');
        
        if (this.localSongs.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>还没有导入本地音乐<br>点击右上角"📂 导入音乐"按钮添加</p></div>';
            return;
        }
        
        container.innerHTML = this.localSongs.map((song, index) => `
            <div class="music-item" data-song-id="${song.id}">
                <span class="index">${index + 1}</span>
                <img src="${song.cover}" alt="${song.title}">
                <div class="info">
                    <div class="title">${song.title}</div>
                    <div class="artist">${song.artist}</div>
                </div>
                <span class="duration">${song.duration}</span>
                <div class="actions">
                    <button onclick="playLocalSong('${song.id}')" title="播放">▶</button>
                    <button onclick="removeLocalSong('${song.id}')" title="删除">✕</button>
                </div>
            </div>
        `).join('');
    },
    
    // 播放本地音乐
    playLocalSong: function(songId) {
        const song = this.localSongs.find(s => s.id === songId);
        if (song) {
            MusicModule.playSong(song, this.localSongs, this.localSongs.indexOf(song));
        }
    },
    
    // 删除本地音乐
    removeLocalSong: function(songId) {
        const index = this.localSongs.findIndex(s => s.id === songId);
        if (index > -1) {
            // 释放URL对象
            if (this.localSongs[index].url) {
                URL.revokeObjectURL(this.localSongs[index].url);
            }
            this.localSongs.splice(index, 1);
            this.saveToStorage();
            this.renderLocalMusic();
            showToast('已删除');
        }
    }
};

// 处理本地音乐文件
function handleLocalMusic(files) {
    LocalMusicModule.handleFiles(files);
}

// 播放本地音乐
function playLocalSong(songId) {
    LocalMusicModule.playLocalSong(songId);
}

// 删除本地音乐
function removeLocalSong(songId) {
    if (confirm('确定要删除这首歌吗？')) {
        LocalMusicModule.removeLocalSong(songId);
    }
}

// 页面加载时初始化
window.addEventListener('load', function() {
    LocalMusicModule.loadFromStorage();
});
