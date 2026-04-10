// --- ИНИЦИАЛИЗАЦИЯ ДАННЫХ ---
if(!localStorage.getItem('chat_history')) localStorage.setItem('chat_history', JSON.stringify([]));
if(!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify([]));

let currentUser = JSON.parse(localStorage.getItem('session') || 'null');

const ui = {
    showToast(text) {
        const t = document.createElement('div');
        t.className = 'toast';
        t.innerText = text;
        document.getElementById('toast-container').appendChild(t);
        setTimeout(() => t.remove(), 3000);
    },
    toggleAuth() {
        document.getElementById('login-form').classList.toggle('hidden');
        document.getElementById('reg-form').classList.toggle('hidden');
    },
    switchTab(tabId, el) {
        document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
        document.getElementById('tab-' + tabId).classList.remove('hidden');
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        if(el) el.classList.add('active');
        if(tabId === 'chat') chat.render();
        if(tabId === 'friends') friends.renderMyFriends();
    },
    openUserModal(userEmail) {
        const users = JSON.parse(localStorage.getItem('users'));
        const user = users.find(u => u.email === userEmail);
        if(!user) return;

        document.getElementById('modal-name').innerText = user.name;
        document.getElementById('modal-avatar').src = user.avatar || 'https://via.placeholder.com/100';
        document.getElementById('user-modal').classList.remove('hidden');
        
        const btn = document.getElementById('add-friend-btn');
        if(currentUser.email === user.email) {
            btn.style.display = 'none';
        } else {
            btn.style.display = 'block';
            btn.onclick = () => friends.add(user.email);
        }
    },
    closeModal() { document.getElementById('user-modal').classList.add('hidden'); }
};

// --- СИСТЕМА ЧАТА ---
const chat = {
    send() {
        const input = document.getElementById('chat-input');
        if(!input.value.trim()) return;

        const msg = {
            sender: currentUser.name,
            email: currentUser.email,
            text: input.value,
            avatar: currentUser.avatar,
            time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
        };

        const history = JSON.parse(localStorage.getItem('chat_history'));
        history.push(msg);
        localStorage.setItem('chat_history', JSON.stringify(history));
        
        input.value = '';
        this.render();
    },
    render() {
        const box = document.getElementById('chat-messages');
        const history = JSON.parse(localStorage.getItem('chat_history'));
        box.innerHTML = history.map(m => `
            <div class="msg ${m.email === currentUser.email ? 'out' : 'in'}">
                <span class="msg-info" onclick="ui.openUserModal('${m.email}')">
                    <img src="${m.avatar || 'https://via.placeholder.com/40'}" class="avatar-sm"> ${m.sender}
                </span>
                <div class="msg-text">${m.text}</div>
                <small style="font-size:9px; float:right">${m.time}</small>
            </div>
        `).join('');
        box.scrollTop = box.scrollHeight;
    },
    systemMessage(text) {
        const history = JSON.parse(localStorage.getItem('chat_history'));
        history.push({ system: true, text });
        localStorage.setItem('chat_history', JSON.stringify(history));
        this.render();
    }
};

// --- СИСТЕМА ДРУЗЕЙ ---
const friends = {
    search() {
        const query = document.getElementById('user-search').value.toLowerCase();
        if(!query) return document.getElementById('search-results').innerHTML = '';
        
        const users = JSON.parse(localStorage.getItem('users'));
        const found = users.filter(u => u.name.toLowerCase().includes(query) && u.email !== currentUser.email);
        
        document.getElementById('search-results').innerHTML = found.map(u => `
            <div class="nav-item" onclick="ui.openUserModal('${u.email}')" style="display:flex; align-items:center; gap:10px; background:rgba(255,255,255,0.05); margin:5px 0">
                <img src="${u.avatar || 'https://via.placeholder.com/40'}" class="avatar-sm">
                <span>${u.name}</span>
            </div>
        `).join('');
    },
    add(email) {
        const users = JSON.parse(localStorage.getItem('users'));
        const me = users.find(u => u.email === currentUser.email);
        if(!me.friends) me.friends = [];
        
        if(me.friends.includes(email)) return ui.showToast('Уже в друзьях');
        
        me.friends.push(email);
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('session', JSON.stringify(me));
        currentUser = me;
        ui.showToast('Заявка принята!');
        ui.closeModal();
        this.renderMyFriends();
    },
    renderMyFriends() {
        const users = JSON.parse(localStorage.getItem('users'));
        const me = users.find(u => u.email === currentUser.email);
        const list = document.getElementById('my-friends-list');
        
        if(!me.friends || me.friends.length === 0) return list.innerHTML = '<p>Пока нет друзей</p>';
        
        const myFriendsData = users.filter(u => me.friends.includes(u.email));
        list.innerHTML = myFriendsData.map(u => `
            <div class="nav-item" onclick="ui.openUserModal('${u.email}')" style="display:flex; align-items:center; gap:10px">
                <img src="${u.avatar || 'https://via.placeholder.com/40'}" class="avatar-sm">
                <span>${u.name}</span>
            </div>
        `).join('');
    }
};

// --- ПРОФИЛЬ ---
const profile = {
    uploadAvatar(input) {
        const file = input.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result;
            const users = JSON.parse(localStorage.getItem('users'));
            const me = users.find(u => u.email === currentUser.email);
            me.avatar = base64;
            localStorage.setItem('users', JSON.stringify(users));
            localStorage.setItem('session', JSON.stringify(me));
            currentUser = me;
            document.getElementById('my-avatar').src = base64;
            ui.showToast('Аватар обновлен!');
        };
        reader.readAsDataURL(file);
    }
};

// --- АВТОРИЗАЦИЯ ---
const auth = {
    register() {
        const name = document.getElementById('r-name').value;
        const email = document.getElementById('r-email').value;
        const pass = document.getElementById('r-pass').value;

        if(pass.length < 6) return ui.showToast('Короткий пароль!');
        let users = JSON.parse(localStorage.getItem('users'));
        if(users.find(u => u.email === email)) return ui.showToast('Email занят');

        const newUser = { name, email, pass, avatar: null, friends: [] };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        ui.showToast('Успех! Войдите.');
        ui.toggleAuth();
    },
    login() {
        const email = document.getElementById('l-email').value;
        const pass = document.getElementById('l-pass').value;
        const users = JSON.parse(localStorage.getItem('users'));
        const user = users.find(u => u.email === email && u.pass === pass);

        if(user) {
            localStorage.setItem('session', JSON.stringify(user));
            currentUser = user;
            location.reload();
        } else {
            ui.showToast('Ошибка входа!');
        }
    },
    logout() {
        localStorage.removeItem('session');
        location.reload();
    }
};

// Запуск приложения
if(currentUser) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('app-section').classList.remove('hidden');
    document.getElementById('my-name-display').innerText = currentUser.name;
    document.getElementById('my-email-display').innerText = currentUser.email;
    if(currentUser.avatar) document.getElementById('my-avatar').src = currentUser.avatar;
    chat.render();
}

// Анимация пузырьков (из прошлого кода)
// ... (вставь сюда код canvas из предыдущего ответа) ...

