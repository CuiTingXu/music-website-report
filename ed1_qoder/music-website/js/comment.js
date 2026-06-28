// 评论收藏模块 - 后端模块5
// 功能：歌曲评论、评论点赞、收藏管理

const CommentModule = {
    // 发表评论
    addComment: function(songId, content) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        if (!content || content.trim() === '') {
            return { success: false, message: '请输入评论内容' };
        }

        if (content.length > 500) {
            return { success: false, message: '评论内容不能超过500字' };
        }

        const comments = Storage.get('comments') || {};
        if (!comments[songId]) {
            comments[songId] = [];
        }

        const newComment = {
            id: Date.now(),
            userId: user.id,
            username: user.username,
            content: content.trim(),
            createTime: new Date().toISOString(),
            likes: 0,
            likedBy: []
        };

        comments[songId].unshift(newComment);
        Storage.set('comments', comments);

        return { success: true, message: '评论发表成功', comment: newComment };
    },

    // 删除评论
    deleteComment: function(songId, commentId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const comments = Storage.get('comments') || {};
        if (!comments[songId]) {
            return { success: false, message: '评论不存在' };
        }

        const index = comments[songId].findIndex(c => c.id === commentId);
        if (index === -1) {
            return { success: false, message: '评论不存在' };
        }

        // 检查权限（只能删除自己的评论）
        if (comments[songId][index].userId !== user.id) {
            return { success: false, message: '无权删除此评论' };
        }

        comments[songId].splice(index, 1);
        Storage.set('comments', comments);

        return { success: true, message: '评论已删除' };
    },

    // 点赞评论
    likeComment: function(songId, commentId) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const comments = Storage.get('comments') || {};
        if (!comments[songId]) {
            return { success: false, message: '评论不存在' };
        }

        const comment = comments[songId].find(c => c.id === commentId);
        if (!comment) {
            return { success: false, message: '评论不存在' };
        }

        if (!comment.likedBy) {
            comment.likedBy = [];
        }

        const likeIndex = comment.likedBy.indexOf(user.id);
        let liked;

        if (likeIndex > -1) {
            // 取消点赞
            comment.likedBy.splice(likeIndex, 1);
            comment.likes = Math.max(0, comment.likes - 1);
            liked = false;
        } else {
            // 点赞
            comment.likedBy.push(user.id);
            comment.likes = (comment.likes || 0) + 1;
            liked = true;
        }

        Storage.set('comments', comments);

        return { 
            success: true, 
            liked: liked, 
            likes: comment.likes,
            message: liked ? '点赞成功' : '取消点赞'
        };
    },

    // 获取歌曲评论
    getComments: function(songId) {
        const comments = Storage.get('comments') || {};
        return comments[songId] || [];
    },

    // 获取评论数量
    getCommentCount: function(songId) {
        const comments = this.getComments(songId);
        return comments.length;
    },

    // 加载并渲染评论
    loadComments: function(songId) {
        const comments = this.getComments(songId);
        const container = document.getElementById('commentsList');
        const user = UserModule.getCurrentUser();

        // 显示/隐藏评论表单
        const commentForm = document.getElementById('commentForm');
        if (commentForm) {
            commentForm.style.display = user ? 'block' : 'none';
        }

        if (comments.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>暂无评论，来发表第一条评论吧</p></div>';
            return;
        }

        container.innerHTML = comments.map(comment => {
            const isLiked = user && comment.likedBy && comment.likedBy.includes(user.id);
            const isOwner = user && comment.userId === user.id;
            const timeStr = this.formatTime(comment.createTime);

            return `
                <div class="comment-item" data-comment-id="${comment.id}">
                    <div class="avatar">${comment.username.charAt(0).toUpperCase()}</div>
                    <div class="comment-content">
                        <div class="username">${comment.username}</div>
                        <div class="text">${this.escapeHtml(comment.content)}</div>
                        <div class="time">
                            ${timeStr}
                            <span style="margin-left: 15px; cursor: pointer;" 
                                  onclick="likeComment(${songId}, ${comment.id})">
                                ${isLiked ? '❤' : '♡'} ${comment.likes || 0}
                            </span>
                            ${isOwner ? `<span style="margin-left: 15px; cursor: pointer; color: #e94560;" 
                                              onclick="deleteComment(${songId}, ${comment.id})">删除</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },

    // 格式化时间
    formatTime: function(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) {
            return '刚刚';
        } else if (diff < 3600000) {
            return Math.floor(diff / 60000) + '分钟前';
        } else if (diff < 86400000) {
            return Math.floor(diff / 3600000) + '小时前';
        } else if (diff < 604800000) {
            return Math.floor(diff / 86400000) + '天前';
        } else {
            return date.toLocaleDateString('zh-CN');
        }
    },

    // HTML转义
    escapeHtml: function(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// 发表评论
function submitComment() {
    const songId = window.currentDetailSongId;
    const content = document.getElementById('commentInput').value;

    if (!songId) {
        showToast('请先选择歌曲');
        return;
    }

    const result = CommentModule.addComment(songId, content);

    if (result.success) {
        document.getElementById('commentInput').value = '';
        CommentModule.loadComments(songId);
        showToast('评论发表成功');
    } else {
        showToast(result.message);
    }
}

// 点赞评论
function likeComment(songId, commentId) {
    const result = CommentModule.likeComment(songId, commentId);
    
    if (result.success) {
        CommentModule.loadComments(songId);
    } else {
        showToast(result.message);
    }
}

// 删除评论
function deleteComment(songId, commentId) {
    if (confirm('确定要删除这条评论吗？')) {
        const result = CommentModule.deleteComment(songId, commentId);
        
        if (result.success) {
            CommentModule.loadComments(songId);
            showToast('评论已删除');
        } else {
            showToast(result.message);
        }
    }
}

// 收藏管理模块扩展（在MusicModule中已有基础实现，这里添加批量操作）
const FavoriteModule = {
    // 批量添加收藏
    addMultiple: function(songIds) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const favorites = Storage.get('favorites') || {};
        if (!favorites[user.id]) {
            favorites[user.id] = [];
        }

        let addedCount = 0;
        songIds.forEach(id => {
            if (!favorites[user.id].includes(id)) {
                favorites[user.id].push(id);
                addedCount++;
            }
        });

        Storage.set('favorites', favorites);
        return { success: true, message: `已添加 ${addedCount} 首歌曲到收藏` };
    },

    // 批量取消收藏
    removeMultiple: function(songIds) {
        const user = UserModule.getCurrentUser();
        if (!user) {
            return { success: false, message: '请先登录' };
        }

        const favorites = Storage.get('favorites') || {};
        if (!favorites[user.id]) {
            return { success: true, message: '操作完成' };
        }

        favorites[user.id] = favorites[user.id].filter(id => !songIds.includes(id));
        Storage.set('favorites', favorites);

        return { success: true, message: '已取消收藏' };
    },

    // 获取收藏数量
    getCount: function() {
        const user = UserModule.getCurrentUser();
        if (!user) return 0;

        const favorites = Storage.get('favorites') || {};
        return (favorites[user.id] || []).length;
    },

    // 导出收藏列表
    exportFavorites: function() {
        const favorites = MusicModule.getFavorites();
        return favorites.map(song => ({
            title: song.title,
            artist: song.artist,
            album: song.album
        }));
    }
};
