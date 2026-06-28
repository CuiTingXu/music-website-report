// 音乐数据模块 - 模拟后端数据库
const MusicData = {
    // 音乐数据（使用免费音频）
    songs: [
        { id: 1, title: "晴天", artist: "周杰伦", album: "叶惠美", duration: "4:29", cover: "https://picsum.photos/200?random=1", url: "https://www.bensound.com/bensound-music/bensound-ukulele.mp3" },
        { id: 2, title: "稻香", artist: "周杰伦", album: "魔杰座", duration: "3:42", cover: "https://picsum.photos/200?random=2", url: "https://www.bensound.com/bensound-music/bensound-sunny.mp3" },
        { id: 3, title: "七里香", artist: "周杰伦", album: "七里香", duration: "4:59", cover: "https://picsum.photos/200?random=3", url: "https://www.bensound.com/bensound-music/bensound-creativeminds.mp3" },
        { id: 4, title: "青花瓷", artist: "周杰伦", album: "我很忙", duration: "3:59", cover: "https://picsum.photos/200?random=4", url: "https://www.bensound.com/bensound-music/bensound-acoustic.mp3" },
        { id: 5, title: "夜曲", artist: "周杰伦", album: "十一月的萧邦", duration: "4:23", cover: "https://picsum.photos/200?random=5", url: "https://www.bensound.com/bensound-music/bensound-jazzyfrenchy.mp3" },
        { id: 6, title: "告白气球", artist: "周杰伦", album: "周杰伦的床边故事", duration: "3:35", cover: "https://picsum.photos/200?random=6", url: "https://www.bensound.com/bensound-music/bensound-littleidea.mp3" },
        { id: 7, title: "起风了", artist: "买辣椒也用券", album: "起风了", duration: "5:14", cover: "https://picsum.photos/200?random=7", url: "https://www.bensound.com/bensound-music/bensound-happyrock.mp3" },
        { id: 8, title: "漠河舞厅", artist: "柳爽", album: "漠河舞厅", duration: "4:45", cover: "https://picsum.photos/200?random=8", url: "https://www.bensound.com/bensound-music/bensound-slowmotion.mp3" },
        { id: 9, title: "孤勇者", artist: "陈奕迅", album: "孤勇者", duration: "4:16", cover: "https://picsum.photos/200?random=9", url: "https://www.bensound.com/bensound-music/bensound-summer.mp3" },
        { id: 10, title: "富士山下", artist: "陈奕迅", album: "What's Going On...?", duration: "4:20", cover: "https://picsum.photos/200?random=10", url: "https://www.bensound.com/bensound-music/bensound-energy.mp3" },
        { id: 11, title: "十年", artist: "陈奕迅", album: "黑白灰", duration: "3:25", cover: "https://picsum.photos/200?random=11", url: "https://www.bensound.com/bensound-music/bensound-ukulele.mp3" },
        { id: 12, title: "浮夸", artist: "陈奕迅", album: "U87", duration: "4:28", cover: "https://picsum.photos/200?random=12", url: "https://www.bensound.com/bensound-music/bensound-sunny.mp3" },
        { id: 13, title: "光年之外", artist: "邓紫棋", album: "光年之外", duration: "3:56", cover: "https://picsum.photos/200?random=13", url: "https://www.bensound.com/bensound-music/bensound-creativeminds.mp3" },
        { id: 14, title: "泡沫", artist: "邓紫棋", album: "Xposed", duration: "4:22", cover: "https://picsum.photos/200?random=14", url: "https://www.bensound.com/bensound-music/bensound-acoustic.mp3" },
        { id: 15, title: "句号", artist: "邓紫棋", album: "摩天动物园", duration: "4:05", cover: "https://picsum.photos/200?random=15", url: "https://www.bensound.com/bensound-music/bensound-jazzyfrenchy.mp3" },
        { id: 16, title: "平凡之路", artist: "朴树", album: "猎户星座", duration: "4:46", cover: "https://picsum.photos/200?random=16", url: "https://www.bensound.com/bensound-music/bensound-littleidea.mp3" },
        { id: 17, title: "生如夏花", artist: "朴树", album: "生如夏花", duration: "5:00", cover: "https://picsum.photos/200?random=17", url: "https://www.bensound.com/bensound-music/bensound-happyrock.mp3" },
        { id: 18, title: "那些花儿", artist: "朴树", album: "我去2000年", duration: "5:30", cover: "https://picsum.photos/200?random=18", url: "https://www.bensound.com/bensound-music/bensound-slowmotion.mp3" },
        { id: 19, title: "后来", artist: "刘若英", album: "我等你", duration: "5:37", cover: "https://picsum.photos/200?random=19", url: "https://www.bensound.com/bensound-music/bensound-summer.mp3" },
        { id: 20, title: "成都", artist: "赵雷", album: "无法长大", duration: "5:28", cover: "https://picsum.photos/200?random=20", url: "https://www.bensound.com/bensound-music/bensound-energy.mp3" },
        { id: 21, title: "南山南", artist: "马頔", album: "南山南", duration: "5:41", cover: "https://picsum.photos/200?random=21", url: "https://www.bensound.com/bensound-music/bensound-ukulele.mp3" },
        { id: 22, title: "像我这样的人", artist: "毛不易", album: "平凡的一天", duration: "4:28", cover: "https://picsum.photos/200?random=22", url: "https://www.bensound.com/bensound-music/bensound-sunny.mp3" },
        { id: 23, title: "消愁", artist: "毛不易", album: "平凡的一天", duration: "4:56", cover: "https://picsum.photos/200?random=23", url: "https://www.bensound.com/bensound-music/bensound-creativeminds.mp3" },
        { id: 24, title: "可能否", artist: "木小雅", album: "可能否", duration: "3:51", cover: "https://picsum.photos/200?random=24", url: "https://www.bensound.com/bensound-music/bensound-acoustic.mp3" },
        { id: 25, title: "童话镇", artist: "陈一发儿", album: "童话镇", duration: "4:27", cover: "https://picsum.photos/200?random=25", url: "https://www.bensound.com/bensound-music/bensound-jazzyfrenchy.mp3" },
        { id: 26, title: "海阔天空", artist: "Beyond", album: "乐与怒", duration: "5:26", cover: "https://picsum.photos/200?random=26", url: "https://www.bensound.com/bensound-music/bensound-littleidea.mp3" },
        { id: 27, title: "真的爱你", artist: "Beyond", album: "Beyond IV", duration: "4:19", cover: "https://picsum.photos/200?random=27", url: "https://www.bensound.com/bensound-music/bensound-happyrock.mp3" },
        { id: 28, title: "光辉岁月", artist: "Beyond", album: "命运派对", duration: "4:54", cover: "https://picsum.photos/200?random=28", url: "https://www.bensound.com/bensound-music/bensound-slowmotion.mp3" },
        { id: 29, title: "喜欢你", artist: "Beyond", album: "秘密警察", duration: "4:55", cover: "https://picsum.photos/200?random=29", url: "https://www.bensound.com/bensound-music/bensound-summer.mp3" },
        { id: 30, title: "红日", artist: "李克勤", album: "红日", duration: "4:02", cover: "https://picsum.photos/200?random=30", url: "https://www.bensound.com/bensound-music/bensound-energy.mp3" }
    ],

    // 获取热门音乐
    getHotMusic: function() {
        return this.songs.slice(0, 8);
    },

    // 获取新歌
    getNewMusic: function() {
        return this.songs.slice(6, 14);
    },

    // 获取排行榜
    getRanking: function() {
        return this.songs.slice(0, 20);
    },

    // 获取所有新歌
    getAllNewSongs: function() {
        return this.songs.slice(10, 25);
    },

    // 根据ID获取歌曲
    getSongById: function(id) {
        return this.songs.find(song => song.id === parseInt(id));
    },

    // 搜索歌曲
    searchSongs: function(keyword) {
        keyword = keyword.toLowerCase();
        return this.songs.filter(song => 
            song.title.toLowerCase().includes(keyword) || 
            song.artist.toLowerCase().includes(keyword) ||
            song.album.toLowerCase().includes(keyword)
        );
    }
};

// 本地存储工具
const Storage = {
    get: function(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    
    set: function(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    remove: function(key) {
        localStorage.removeItem(key);
    }
};

// 初始化默认数据
function initDefaultData() {
    // 初始化用户数据
    if (!Storage.get('users')) {
        Storage.set('users', []);
    }
    
    // 初始化收藏数据
    if (!Storage.get('favorites')) {
        Storage.set('favorites', {});
    }
    
    // 初始化歌单数据
    if (!Storage.get('playlists')) {
        Storage.set('playlists', {});
    }
    
    // 初始化评论数据
    if (!Storage.get('comments')) {
        Storage.set('comments', {});
    }
    
    // 初始化播放历史
    if (!Storage.get('history')) {
        Storage.set('history', {});
    }
}

initDefaultData();
