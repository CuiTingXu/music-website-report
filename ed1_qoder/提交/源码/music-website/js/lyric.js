// 歌词模块
const LyricModule = {
    isLyricPageOpen: false,

    // 显示歌词页面
    showLyricPage: function() {
        const currentSong = MusicModule.currentSong;
        if (!currentSong) {
            showToast('请先播放一首歌曲');
            return;
        }

        this.isLyricPageOpen = true;
        
        // 更新歌词页面信息
        document.getElementById('lyricCover').src = currentSong.cover;
        document.getElementById('lyricTitle').textContent = currentSong.title;
        document.getElementById('lyricArtist').textContent = currentSong.artist;
        
        // 显示歌词页面
        showPage('lyric');
        
        // 如果正在播放，保持封面旋转
        if (MusicModule.isPlaying) {
            document.getElementById('lyricCover').classList.add('rotating');
        } else {
            document.getElementById('lyricCover').classList.remove('rotating');
        }
    },

    // 关闭歌词页面
    closeLyricPage: function() {
        this.isLyricPageOpen = false;
        showPage('home');
    },

    // 更新旋转状态
    updateRotation: function(isPlaying) {
        if (this.isLyricPageOpen) {
            const cover = document.getElementById('lyricCover');
            if (isPlaying) {
                cover.classList.add('rotating');
            } else {
                cover.classList.remove('rotating');
            }
        }
    }
};

// 显示歌词页面
function showLyricPage() {
    LyricModule.showLyricPage();
}

// 关闭歌词页面
function closeLyricPage() {
    LyricModule.closeLyricPage();
}
