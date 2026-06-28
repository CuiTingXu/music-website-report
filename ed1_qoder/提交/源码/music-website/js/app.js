// 主应用入口 - 前端页面控制
// 功能：页面切换、初始化、数据渲染

// 应用初始化
window.addEventListener('load', function() {
    console.log('App loading...');
    // 初始化各模块
    UserModule.init();
    MusicModule.init();

    // 渲染首页数据
    renderHomePage();

    // 设置默认页面
    showPage('home');
    console.log('App loaded successfully');
});

// 页面切换
function showPage(pageName) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // 更新菜单状态
    document.querySelectorAll('.menu-section li').forEach(li => {
        li.classList.remove('active');
    });

    // 显示目标页面并渲染数据
    switch (pageName) {
        case 'home':
            document.getElementById('homePage').classList.add('active');
            renderHomePage();
            break;
        case 'ranking':
            document.getElementById('rankingPage').classList.add('active');
            renderRanking();
            break;
        case 'newSongs':
            document.getElementById('newSongsPage').classList.add('active');
            renderNewSongs();
            break;
        case 'favorites':
            document.getElementById('favoritesPage').classList.add('active');
            renderFavorites();
            break;
        case 'playlist':
            document.getElementById('playlistPage').classList.add('active');
            renderPlaylists();
            break;
        case 'history':
            document.getElementById('historyPage').classList.add('active');
            renderHistory();
            break;
        case 'search':
            document.getElementById('searchPage').classList.add('active');
            break;
        case 'songDetail':
            document.getElementById('songDetailPage').classList.add('active');
            break;
        case 'lyric':
            document.getElementById('lyricPage').classList.add('active');
            break;
        case 'localMusic':
            document.getElementById('localMusicPage').classList.add('active');
            LocalMusicModule.renderLocalMusic();
            break;
    }
}

// 渲染首页
function renderHomePage() {
    // 渲染热门推荐
    const hotMusic = MusicData.getHotMusic();
    renderMusicGrid('hotMusic', hotMusic);

    // 渲染新歌速递
    const newMusic = MusicData.getNewMusic();
    renderMusicGrid('newMusic', newMusic);
}

// 渲染音乐网格
function renderMusicGrid(containerId, songs) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.error('未找到容器:', containerId);
        return;
    }

    console.log('渲染音乐网格:', containerId, '歌曲数量:', songs.length);
    
    container.innerHTML = songs.map(song => `
        <div class="music-card" onclick="showSongDetail(${song.id})">
            <img src="${song.cover}" alt="${song.title}">
            <div class="info">
                <div class="title">${song.title}</div>
                <div class="artist">${song.artist}</div>
            </div>
        </div>
    `).join('');
}

// 渲染音乐列表
function renderMusicList(containerId, songs, showIndex = true) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (songs.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>暂无数据</p></div>';
        return;
    }

    container.innerHTML = songs.map((song, index) => {
        const isFav = MusicModule.isFavorited(song.id);
        return `
            <div class="music-item" data-song-id="${song.id}">
                ${showIndex ? `<span class="index">${index + 1}</span>` : ''}
                <img src="${song.cover}" alt="${song.title}">
                <div class="info" onclick="showSongDetail(${song.id})">
                    <div class="title">${song.title}</div>
                    <div class="artist">${song.artist}</div>
                </div>
                <span class="duration">${song.duration}</span>
                <div class="actions">
                    <button onclick="playSongById(${song.id})" title="播放">▶</button>
                    <button class="fav-btn ${isFav ? 'liked' : ''}" 
                            onclick="toggleFavorite(${song.id})" title="收藏">
                        ${isFav ? '❤' : '♡'}
                    </button>
                    <button onclick="addToPlaylist(${song.id})" title="添加到歌单">+</button>
                </div>
            </div>
        `;
    }).join('');
}

// 渲染排行榜
function renderRanking() {
    const songs = MusicData.getRanking();
    renderMusicList('rankingList', songs);
}

// 渲染新歌速递
function renderNewSongs() {
    const songs = MusicData.getAllNewSongs();
    renderMusicList('newSongsList', songs);
}

// 渲染收藏列表
function renderFavorites() {
    if (!UserModule.isLoggedIn()) {
        document.getElementById('favoritesList').innerHTML = 
            '<div class="empty-state"><p>请先登录查看收藏</p></div>';
        return;
    }

    const songs = MusicModule.getFavorites();
    
    if (songs.length === 0) {
        document.getElementById('favoritesList').innerHTML = 
            '<div class="empty-state"><p>还没有收藏任何歌曲</p></div>';
        return;
    }

    renderMusicList('favoritesList', songs);
}

// 渲染播放历史
function renderHistory() {
    if (!UserModule.isLoggedIn()) {
        document.getElementById('historyList').innerHTML = 
            '<div class="empty-state"><p>请先登录查看播放历史</p></div>';
        return;
    }

    const history = MusicModule.getHistory();
    
    if (history.length === 0) {
        document.getElementById('historyList').innerHTML = 
            '<div class="empty-state"><p>暂无播放历史</p></div>';
        return;
    }

    const container = document.getElementById('historyList');
    container.innerHTML = history.map((song, index) => {
        const isFav = MusicModule.isFavorited(song.id);
        const playTime = new Date(song.playTime).toLocaleString('zh-CN');
        return `
            <div class="music-item" data-song-id="${song.id}">
                <span class="index">${index + 1}</span>
                <img src="${song.cover}" alt="${song.title}">
                <div class="info" onclick="showSongDetail(${song.id})">
                    <div class="title">${song.title}</div>
                    <div class="artist">${song.artist} · ${playTime}</div>
                </div>
                <span class="duration">${song.duration}</span>
                <div class="actions">
                    <button onclick="playSongById(${song.id})" title="播放">▶</button>
                    <button class="fav-btn ${isFav ? 'liked' : ''}" 
                            onclick="toggleFavorite(${song.id})" title="收藏">
                        ${isFav ? '❤' : '♡'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 显示提示消息
function showToast(message) {
    // 移除已存在的toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // 创建新toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    // 自动移除
    setTimeout(() => {
        toast.remove();
    }, 2000);
}

// 键盘快捷键
document.addEventListener('keydown', function(e) {
    // 空格键 - 播放/暂停
    if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        togglePlay();
    }

    // ESC键 - 关闭弹窗
    if (e.code === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }
});

// 性能测试函数
function runPerformanceTest() {
    console.log('=== 音乐网站性能测试 ===');
    
    // 测试1：页面加载性能
    const loadStart = performance.now();
    renderHomePage();
    const loadEnd = performance.now();
    console.log(`1. 首页渲染时间: ${(loadEnd - loadStart).toFixed(2)}ms`);

    // 测试2：搜索性能
    const searchStart = performance.now();
    for (let i = 0; i < 100; i++) {
        SearchModule.search('周杰伦');
    }
    const searchEnd = performance.now();
    console.log(`2. 搜索100次平均耗时: ${((searchEnd - searchStart) / 100).toFixed(2)}ms`);

    // 测试3：数据读取性能
    const dataStart = performance.now();
    for (let i = 0; i < 1000; i++) {
        MusicData.getSongById(1);
    }
    const dataEnd = performance.now();
    console.log(`3. 数据查询1000次平均耗时: ${((dataEnd - dataStart) / 1000).toFixed(4)}ms`);

    // 测试4：存储性能
    const storageStart = performance.now();
    for (let i = 0; i < 100; i++) {
        Storage.set('test_key', { data: 'test_value_' + i });
        Storage.get('test_key');
    }
    const storageEnd = performance.now();
    Storage.remove('test_key');
    console.log(`4. 本地存储读写100次平均耗时: ${((storageEnd - storageStart) / 100).toFixed(2)}ms`);

    // 测试5：DOM操作性能
    const domStart = performance.now();
    const songs = MusicData.songs;
    for (let i = 0; i < 10; i++) {
        renderMusicList('rankingList', songs);
    }
    const domEnd = performance.now();
    console.log(`5. 列表渲染10次平均耗时: ${((domEnd - domStart) / 10).toFixed(2)}ms`);

    console.log('=== 测试完成 ===');
    
    return {
        pageLoad: (loadEnd - loadStart).toFixed(2) + 'ms',
        search: ((searchEnd - searchStart) / 100).toFixed(2) + 'ms',
        dataQuery: ((dataEnd - dataStart) / 1000).toFixed(4) + 'ms',
        storage: ((storageEnd - storageStart) / 100).toFixed(2) + 'ms',
        domRender: ((domEnd - domStart) / 10).toFixed(2) + 'ms'
    };
}

// 在控制台输出项目信息
console.log('%c云音乐 - 音乐网站设计与实现', 'color: #e94560; font-size: 24px; font-weight: bold;');
console.log('%c技术栈: HTML + CSS + JavaScript + LocalStorage', 'color: #888;');
console.log('%c输入 runPerformanceTest() 进行性能测试', 'color: #888;');
