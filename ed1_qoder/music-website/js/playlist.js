// 播放列表模块 - 后端模块3
// 功能：歌单创建、编辑、删除、歌曲添加移除

const PlaylistModule = {
    // 创建歌单
    createPlaylist: function(name, description = '') {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        if (!name || name.trim() === '') {
            return { success: false, message: '请输入歌单名称' };
        }

        if (name.length > 50) {
            return { success: false, message: '歌单名称不能超过50个字符' };
        }

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) {
            playlists[user.id] = [];
        }

        // 检查是否有同名歌单
        if (playlists[user.id].find(p => p.name === name)) {
            return { success: false, message: '已存在同名歌单' };
        }

        const newPlaylist = {
            id: Date.now(),
            name: name.trim(),
            description: description.trim(),
            songs: [],
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };

        playlists[user.id].push(newPlaylist);
        Storage.set('playlists', playlists);

        return { success: true, message: '歌单创建成功', playlist: newPlaylist };
    },

    // 删除歌单
    deletePlaylist: function(playlistId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) {
            return { success: false, message: '歌单不存在' };
        }

        const index = playlists[user.id].findIndex(p => p.id === playlistId);
        if (index === -1) {
            return { success: false, message: '歌单不存在' };
        }

        playlists[user.id].splice(index, 1);
        Storage.set('playlists', playlists);

        return { success: true, message: '歌单已删除' };
    },

    // 更新歌单信息
    updatePlaylist: function(playlistId, updates) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) {
            return { success: false, message: '歌单不存在' };
        }

        const playlist = playlists[user.id].find(p => p.id === playlistId);
        if (!playlist) {
            return { success: false, message: '歌单不存在' };
        }

        if (updates.name) {
            if (updates.name.length > 50) {
                return { success: false, message: '歌单名称不能超过50个字符' };
            }
            playlist.name = updates.name.trim();
        }

        if (updates.description !== undefined) {
            playlist.description = updates.description.trim();
        }

        playlist.updateTime = new Date().toISOString();
        Storage.set('playlists', playlists);

        return { success: true, message: '歌单已更新' };
    },

    // 添加歌曲到歌单
    addSongToPlaylist: function(playlistId, songId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) {
            return { success: false, message: '歌单不存在' };
        }

        const playlist = playlists[user.id].find(p => p.id === playlistId);
        if (!playlist) {
            return { success: false, message: '歌单不存在' };
        }

        if (playlist.songs.includes(songId)) {
            return { success: false, message: '歌曲已在歌单中' };
        }

        playlist.songs.push(songId);
        playlist.updateTime = new Date().toISOString();
        Storage.set('playlists', playlists);

        return { success: true, message: '已添加到歌单' };
    },

    // 从歌单移除歌曲
    removeSongFromPlaylist: function(playlistId, songId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) {
            return { success: false, message: '歌单不存在' };
        }

        const playlist = playlists[user.id].find(p => p.id === playlistId);
        if (!playlist) {
            return { success: false, message: '歌单不存在' };
        }

        const index = playlist.songs.indexOf(songId);
        if (index === -1) {
            return { success: false, message: '歌曲不在歌单中' };
        }

        playlist.songs.splice(index, 1);
        playlist.updateTime = new Date().toISOString();
        Storage.set('playlists', playlists);

        return { success: true, message: '已从歌单移除' };
    },

    // 获取用户所有歌单
    getUserPlaylists: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return [];

        const playlists = Storage.get('playlists') || {};
        return playlists[user.id] || [];
    },

    // 获取歌单详情
    getPlaylistById: function(playlistId) {
        const user = UserModule.getCurrentUser();
        if (!user) return null;

        const playlists = Storage.get('playlists') || {};
        if (!playlists[user.id]) return null;

        const playlist = playlists[user.id].find(p => p.id === playlistId);
        if (!playlist) return null;

        // 获取歌曲详细信息
        const songs = playlist.songs.map(id => MusicData.getSongById(id)).filter(s => s);

        return {
            ...playlist,
            songDetails: songs
        };
    },

    // 获取歌单歌曲数量
    getPlaylistSongCount: function(playlistId) {
        const playlist = this.getPlaylistById(playlistId);
        return playlist ? playlist.songs.length : 0;
    }
};

// 创建歌单表单处理
function createPlaylist(event) {
    event.preventDefault();
    const name = document.getElementById('playlistName').value;
    const desc = document.getElementById('playlistDesc').value;
    
    const result = PlaylistModule.createPlaylist(name, desc);
    
    if (result.success) {
        closeModal('createPlaylistModal');
        showToast('歌单创建成功');
        document.getElementById('playlistName').value = '';
        document.getElementById('playlistDesc').value = '';
        renderPlaylists();
    } else {
        showToast(result.message);
    }
}

// 显示创建歌单弹窗
function showCreatePlaylistModal() {
    if (!UserModule.isLoggedIn()) {
        showToast('请先登录');
        return;
    }
    document.getElementById('createPlaylistModal').style.display = 'flex';
}

// 删除歌单
function deletePlaylist(playlistId) {
    if (confirm('确定要删除这个歌单吗？')) {
        const result = PlaylistModule.deletePlaylist(playlistId);
        if (result.success) {
            showToast('歌单已删除');
            renderPlaylists();
        } else {
            showToast(result.message);
        }
    }
}

// 渲染歌单列表
function renderPlaylists() {
    const container = document.getElementById('playlistContainer');
    const playlists = PlaylistModule.getUserPlaylists();
    
    if (!UserModule.isLoggedIn()) {
        container.innerHTML = '<div class="empty-state"><p>请先登录查看我的歌单</p></div>';
        return;
    }
    
    if (playlists.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>还没有创建歌单，点击上方按钮创建一个吧</p></div>';
        return;
    }
    
    container.innerHTML = playlists.map(playlist => `
        <div class="playlist-card" onclick="showPlaylistDetail(${playlist.id})">
            <h3>${playlist.name}</h3>
            <p>${playlist.description || '暂无简介'}</p>
            <span>${playlist.songs.length} 首歌曲</span>
            <button onclick="event.stopPropagation(); deletePlaylist(${playlist.id})" 
                    style="float:right; background:#e94560; border:none; color:#fff; padding:5px 10px; border-radius:5px; cursor:pointer;">
                删除
            </button>
        </div>
    `).join('');
}

// 显示歌单详情
function showPlaylistDetail(playlistId) {
    const playlist = PlaylistModule.getPlaylistById(playlistId);
    if (!playlist) return;

    const container = document.getElementById('playlistContainer');
    
    let html = `
        <div style="margin-bottom: 20px;">
            <button onclick="renderPlaylists()" style="background:rgba(255,255,255,0.1); border:none; color:#fff; padding:10px 20px; border-radius:20px; cursor:pointer;">
                ← 返回歌单列表
            </button>
        </div>
        <div class="playlist-card" style="cursor:default;">
            <h3>${playlist.name}</h3>
            <p>${playlist.description || '暂无简介'}</p>
            <span>${playlist.songs.length} 首歌曲</span>
        </div>
    `;

    if (playlist.songDetails.length === 0) {
        html += '<div class="empty-state"><p>歌单里还没有歌曲</p></div>';
    } else {
        html += '<div class="music-list" style="margin-top:20px;">';
        playlist.songDetails.forEach((song, index) => {
            html += `
                <div class="music-item" data-song-id="${song.id}">
                    <span class="index">${index + 1}</span>
                    <img src="${song.cover}" alt="${song.title}">
                    <div class="info" onclick="showSongDetail(${song.id})">
                        <div class="title">${song.title}</div>
                        <div class="artist">${song.artist}</div>
                    </div>
                    <span class="duration">${song.duration}</span>
                    <div class="actions">
                        <button onclick="playSongById(${song.id})" title="播放">▶</button>
                        <button onclick="removeSongFromCurrentPlaylist(${playlistId}, ${song.id})" title="移除">✕</button>
                    </div>
                </div>
            `;
        });
        html += '</div>';
    }

    container.innerHTML = html;
}

// 从当前歌单移除歌曲
function removeSongFromCurrentPlaylist(playlistId, songId) {
    const result = PlaylistModule.removeSongFromPlaylist(playlistId, songId);
    if (result.success) {
        showToast('已从歌单移除');
        showPlaylistDetail(playlistId);
    } else {
        showToast(result.message);
    }
}

// 添加歌曲到歌单（弹出选择歌单）
function addToPlaylist(songId) {
    if (!UserModule.isLoggedIn()) {
        showToast('请先登录');
        return;
    }

    const playlists = PlaylistModule.getUserPlaylists();
    if (playlists.length === 0) {
        showToast('请先创建歌单');
        return;
    }

    // 简单起见，添加到第一个歌单
    const result = PlaylistModule.addSongToPlaylist(playlists[0].id, songId);
    showToast(result.message);
}
