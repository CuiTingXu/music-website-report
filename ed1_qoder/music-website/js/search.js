// 搜索模块 - 后端模块4
// 功能：歌曲搜索、歌手搜索、多条件筛选、搜索历史

const SearchModule = {
    // 搜索歌曲
    search: function(keyword, options = {}) {
        if (!keyword || keyword.trim() === '') {
            return { success: false, message: '请输入搜索关键词', results: [] };
        }

        keyword = keyword.trim().toLowerCase();
        let results = [];

        // 获取所有歌曲
        const allSongs = MusicData.songs;

        // 根据搜索类型过滤
        const searchType = options.type || 'all';

        results = allSongs.filter(song => {
            switch (searchType) {
                case 'song':
                    return song.title.toLowerCase().includes(keyword);
                case 'artist':
                    return song.artist.toLowerCase().includes(keyword);
                case 'album':
                    return song.album.toLowerCase().includes(keyword);
                default:
                    return song.title.toLowerCase().includes(keyword) ||
                           song.artist.toLowerCase().includes(keyword) ||
                           song.album.toLowerCase().includes(keyword);
            }
        });

        // 保存搜索历史
        this.saveSearchHistory(keyword);

        // 排序
        if (options.sortBy) {
            results = this.sortResults(results, options.sortBy);
        }

        return {
            success: true,
            keyword: keyword,
            count: results.length,
            results: results
        };
    },

    // 高级搜索
    advancedSearch: function(criteria) {
        let results = [...MusicData.songs];

        // 按歌曲名筛选
        if (criteria.title) {
            results = results.filter(song => 
                song.title.toLowerCase().includes(criteria.title.toLowerCase())
            );
        }

        // 按歌手筛选
        if (criteria.artist) {
            results = results.filter(song => 
                song.artist.toLowerCase().includes(criteria.artist.toLowerCase())
            );
        }

        // 按专辑筛选
        if (criteria.album) {
            results = results.filter(song => 
                song.album.toLowerCase().includes(criteria.album.toLowerCase())
            );
        }

        return {
            success: true,
            count: results.length,
            results: results
        };
    },

    // 搜索建议（自动补全）
    getSuggestions: function(keyword) {
        if (!keyword || keyword.length < 1) {
            return [];
        }

        keyword = keyword.toLowerCase();
        const suggestions = new Set();

        MusicData.songs.forEach(song => {
            if (song.title.toLowerCase().includes(keyword)) {
                suggestions.add(song.title);
            }
            if (song.artist.toLowerCase().includes(keyword)) {
                suggestions.add(song.artist);
            }
        });

        return Array.from(suggestions).slice(0, 8);
    },

    // 热门搜索
    getHotSearches: function() {
        return ['周杰伦', '陈奕迅', '邓紫棋', 'Beyond', '朴树', '毛不易', '起风了', '晴天'];
    },

    // 排序结果
    sortResults: function(results, sortBy) {
        switch (sortBy) {
            case 'title':
                return results.sort((a, b) => a.title.localeCompare(b.title, 'zh'));
            case 'artist':
                return results.sort((a, b) => a.artist.localeCompare(b.artist, 'zh'));
            case 'duration':
                return results.sort((a, b) => {
                    const getDuration = (d) => {
                        const parts = d.split(':');
                        return parseInt(parts[0]) * 60 + parseInt(parts[1]);
                    };
                    return getDuration(a.duration) - getDuration(b.duration);
                });
            default:
                return results;
        }
    },

    // 保存搜索历史
    saveSearchHistory: function(keyword) {
        const user = UserModule.getCurrentUser();
        if (!user) return;

        const key = 'searchHistory_' + user.id;
        let history = Storage.get(key) || [];

        // 移除重复项
        history = history.filter(h => h !== keyword);

        // 添加到开头
        history.unshift(keyword);

        // 限制数量
        if (history.length > 20) {
            history = history.slice(0, 20);
        }

        Storage.set(key, history);
    },

    // 获取搜索历史
    getSearchHistory: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return [];

        const key = 'searchHistory_' + user.id;
        return Storage.get(key) || [];
    },

    // 清空搜索历史
    clearSearchHistory: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return;

        const key = 'searchHistory_' + user.id;
        Storage.remove(key);
    }
};

// 执行搜索
function searchMusic() {
    const keyword = document.getElementById('searchInput').value;
    
    if (!keyword.trim()) {
        showToast('请输入搜索内容');
        return;
    }

    const result = SearchModule.search(keyword);
    renderSearchResults(result);
    showPage('search');
}

// 渲染搜索结果
function renderSearchResults(result) {
    const container = document.getElementById('searchResults');

    if (result.results.length === 0) {
        container.innerHTML = `<div class="empty-state"><p>未找到与"${result.keyword}"相关的结果</p></div>`;
        return;
    }

    let html = `<p style="padding: 15px; color: rgba(255,255,255,0.6);">找到 ${result.count} 个结果</p>`;

    result.results.forEach((song, index) => {
        const isFav = MusicModule.isFavorited(song.id);
        html += `
            <div class="music-item" data-song-id="${song.id}">
                <span class="index">${index + 1}</span>
                <img src="${song.cover}" alt="${song.title}">
                <div class="info" onclick="showSongDetail(${song.id})">
                    <div class="title">${highlightKeyword(song.title, result.keyword)}</div>
                    <div class="artist">${highlightKeyword(song.artist, result.keyword)}</div>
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
    });

    container.innerHTML = html;
}

// 高亮关键词
function highlightKeyword(text, keyword) {
    if (!keyword) return text;
    const regex = new RegExp(`(${keyword})`, 'gi');
    return text.replace(regex, '<span style="color:#e94560;">$1</span>');
}

// 回车搜索
document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchMusic();
            }
        });
    }
});
