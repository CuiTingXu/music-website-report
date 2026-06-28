// 用户管理模块 - 后端模块1
// 功能：用户注册、登录、个人信息管理

const UserModule = {
    // 当前登录用户
    currentUser: null,

    // 初始化
    init: function() {
        const user = Storage.get('currentUser');
        if (user) {
            this.currentUser = user;
            this.updateUI();
        }
    },

    // 用户注册
    register: function(username, email, password) {
        // 参数验证
        if (!username || !email || !password) {
            return { success: false, message: '请填写完整信息' };
        }

        if (username.length < 2 || username.length > 20) {
            return { success: false, message: '用户名长度应在2-20个字符之间' };
        }

        if (!this.validateEmail(email)) {
            return { success: false, message: '邮箱格式不正确' };
        }

        if (password.length < 6) {
            return { success: false, message: '密码长度至少6位' };
        }

        // 获取用户列表
        const users = Storage.get('users') || [];

        // 检查用户名是否存在
        if (users.find(u => u.username === username)) {
            return { success: false, message: '用户名已存在' };
        }

        // 检查邮箱是否存在
        if (users.find(u => u.email === email)) {
            return { success: false, message: '邮箱已被注册' };
        }

        // 创建新用户
        const newUser = {
            id: Date.now(),
            username: username,
            email: email,
            password: this.hashPassword(password),
            avatar: '',
            createTime: new Date().toISOString(),
            lastLoginTime: null
        };

        users.push(newUser);
        Storage.set('users', users);

        // 初始化用户相关数据
        const favorites = Storage.get('favorites') || {};
        favorites[newUser.id] = [];
        Storage.set('favorites', favorites);

        const playlists = Storage.get('playlists') || {};
        playlists[newUser.id] = [];
        Storage.set('playlists', playlists);

        const history = Storage.get('history') || {};
        history[newUser.id] = [];
        Storage.set('history', history);

        return { success: true, message: '注册成功' };
    },

    // 用户登录
    login: function(username, password) {
        if (!username || !password) {
            return { success: false, message: '请输入用户名和密码' };
        }

        const users = Storage.get('users') || [];
        const user = users.find(u => u.username === username);

        if (!user) {
            return { success: false, message: '用户不存在' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: '密码错误' };
        }

        // 更新最后登录时间
        user.lastLoginTime = new Date().toISOString();
        Storage.set('users', users);

        // 保存当前用户（不含密码）
        this.currentUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
            createTime: user.createTime
        };
        Storage.set('currentUser', this.currentUser);

        this.updateUI();
        return { success: true, message: '登录成功', user: this.currentUser };
    },

    // 用户登出
    logout: function() {
        this.currentUser = null;
        Storage.remove('currentUser');
        this.updateUI();
        showPage('home');
        showToast('已退出登录');
    },

    // 获取当前用户
    getCurrentUser: function() {
        return this.currentUser;
    },

    // 检查是否登录
    isLoggedIn: function() {
        return this.currentUser !== null;
    },

    // 更新用户信息
    updateUserInfo: function(updates) {
        if (!this.currentUser) {
            return { success: false, message: '请先登录' };
        }

        const users = Storage.get('users') || [];
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex === -1) {
            return { success: false, message: '用户不存在' };
        }

        // 更新允许修改的字段
        if (updates.email) {
            if (!this.validateEmail(updates.email)) {
                return { success: false, message: '邮箱格式不正确' };
            }
            users[userIndex].email = updates.email;
            this.currentUser.email = updates.email;
        }

        if (updates.avatar) {
            users[userIndex].avatar = updates.avatar;
            this.currentUser.avatar = updates.avatar;
        }

        Storage.set('users', users);
        Storage.set('currentUser', this.currentUser);

        return { success: true, message: '更新成功' };
    },

    // 修改密码
    changePassword: function(oldPassword, newPassword) {
        if (!this.currentUser) {
            return { success: false, message: '请先登录' };
        }

        if (newPassword.length < 6) {
            return { success: false, message: '新密码长度至少6位' };
        }

        const users = Storage.get('users') || [];
        const user = users.find(u => u.id === this.currentUser.id);

        if (user.password !== this.hashPassword(oldPassword)) {
            return { success: false, message: '原密码错误' };
        }

        user.password = this.hashPassword(newPassword);
        Storage.set('users', users);

        return { success: true, message: '密码修改成功' };
    },

    // 更新UI显示
    updateUI: function() {
        const navUser = document.getElementById('navUser');
        const navUserLogged = document.getElementById('navUserLogged');
        const usernameDisplay = document.getElementById('usernameDisplay');
        const commentForm = document.getElementById('commentForm');

        if (this.currentUser) {
            navUser.style.display = 'none';
            navUserLogged.style.display = 'flex';
            usernameDisplay.textContent = this.currentUser.username;
            if (commentForm) commentForm.style.display = 'block';
        } else {
            navUser.style.display = 'flex';
            navUserLogged.style.display = 'none';
            if (commentForm) commentForm.style.display = 'none';
        }
    },

    // 邮箱验证
    validateEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // 简单密码哈希（生产环境应使用更安全的方式）
    hashPassword: function(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }
};

// 登录表单处理
function login(event) {
    event.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    const result = UserModule.login(username, password);
    
    if (result.success) {
        closeModal('loginModal');
        showToast('欢迎回来，' + result.user.username);
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
    } else {
        showToast(result.message);
    }
}

// 注册表单处理
function register(event) {
    event.preventDefault();
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    if (password !== confirmPassword) {
        showToast('两次密码输入不一致');
        return;
    }
    
    const result = UserModule.register(username, email, password);
    
    if (result.success) {
        closeModal('registerModal');
        showToast('注册成功，请登录');
        document.getElementById('regUsername').value = '';
        document.getElementById('regEmail').value = '';
        document.getElementById('regPassword').value = '';
        document.getElementById('regConfirmPassword').value = '';
    } else {
        showToast(result.message);
    }
}

// 登出
function logout() {
    UserModule.logout();
}

// 显示登录弹窗
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'flex';
}

// 显示注册弹窗
function showRegisterModal() {
    document.getElementById('registerModal').style.display = 'flex';
}

// 关闭弹窗
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// 点击弹窗外部关闭
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};
