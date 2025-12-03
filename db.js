// IndexedDB 관리 클래스
class MostaDB {
  constructor() {
    this.dbName = 'MostaDB';
    this.version = 1;
    this.db = null;
  }

  // 데이터베이스 초기화
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Users 테이블
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'username' });
          userStore.createIndex('email', 'email', { unique: true });
        }

        // Messages 테이블
        if (!db.objectStoreNames.contains('messages')) {
          const msgStore = db.createObjectStore('messages', { keyPath: 'id', autoIncrement: true });
          msgStore.createIndex('sender_receiver', ['sender', 'receiver']);
          msgStore.createIndex('timestamp', 'timestamp');
        }

        // Files 테이블
        if (!db.objectStoreNames.contains('files')) {
          const fileStore = db.createObjectStore('files', { keyPath: 'id', autoIncrement: true });
          fileStore.createIndex('owner', 'owner');
          fileStore.createIndex('timestamp', 'timestamp');
        }

        // Friends 테이블
        if (!db.objectStoreNames.contains('friends')) {
          const friendStore = db.createObjectStore('friends', { keyPath: 'id', autoIncrement: true });
          friendStore.createIndex('user', 'user');
        }

        // Posts 테이블
        if (!db.objectStoreNames.contains('posts')) {
          const postStore = db.createObjectStore('posts', { keyPath: 'id', autoIncrement: true });
          postStore.createIndex('author', 'author');
          postStore.createIndex('timestamp', 'timestamp');
        }

        // Invite Codes 테이블
        if (!db.objectStoreNames.contains('invite_codes')) {
          const inviteStore = db.createObjectStore('invite_codes', { keyPath: 'code' });
          inviteStore.createIndex('created_by', 'created_by');
        }
      };
    });
  }

  // ===== USER OPERATIONS =====
  async registerUser(username, password, email, phone) {
    const user = {
      username,
      password: this.hashPassword(password),
      email,
      phone,
      created_at: new Date(),
      profile_picture: '😊',
      status_message: 'Mostta 사용 중',
      friends: [],
      blocked: []
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.add(user);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(user);
    });
  }

  async loginUser(username, password) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const request = store.get(username);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const user = request.result;
        if (user && user.password === this.hashPassword(password)) {
          resolve(user);
        } else {
          reject(new Error('Invalid credentials'));
        }
      };
    });
  }

  async getUser(username) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const request = store.get(username);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async getAllUsers() {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async updateUser(username, updates) {
    const user = await this.getUser(username);
    const updated = { ...user, ...updates };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.put(updated);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(updated);
    });
  }

  // ===== MESSAGE OPERATIONS =====
  async sendMessage(sender, receiver, content) {
    const message = {
      sender,
      receiver,
      content,
      timestamp: Date.now(),
      read: false
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');
      const request = store.add(message);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        message.id = request.result;
        resolve(message);
      };
    });
  }

  async getMessages(user1, user2) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['messages'], 'readonly');
      const store = transaction.objectStore('messages');
      const index = store.index('sender_receiver');

      const range1 = IDBKeyRange.only([user1, user2]);
      const range2 = IDBKeyRange.only([user2, user1]);

      const allMessages = [];

      const request1 = index.getAll(range1);
      request1.onsuccess = () => {
        allMessages.push(...request1.result);
      };

      const request2 = index.getAll(range2);
      request2.onerror = () => reject(request2.error);
      request2.onsuccess = () => {
        allMessages.push(...request2.result);
        allMessages.sort((a, b) => a.timestamp - b.timestamp);
        resolve(allMessages);
      };
    });
  }

  async markMessageAsRead(messageId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['messages'], 'readwrite');
      const store = transaction.objectStore('messages');
      const request = store.get(messageId);

      request.onsuccess = () => {
        const message = request.result;
        message.read = true;
        const updateRequest = store.put(message);
        updateRequest.onsuccess = () => resolve(message);
        updateRequest.onerror = () => reject(updateRequest.error);
      };
    });
  }

  // ===== FILE OPERATIONS =====
  async uploadFile(owner, filename, size, type, content) {
    const file = {
      owner,
      filename,
      size,
      type,
      content,
      timestamp: Date.now(),
      shared_with: [],
      permissions: {}
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.add(file);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        file.id = request.result;
        resolve(file);
      };
    });
  }

  async getFiles(owner) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['files'], 'readonly');
      const store = transaction.objectStore('files');
      const index = store.index('owner');
      const request = index.getAll(owner);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async deleteFile(fileId) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.delete(fileId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(true);
    });
  }

  async shareFile(fileId, username, permission) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['files'], 'readwrite');
      const store = transaction.objectStore('files');
      const request = store.get(fileId);

      request.onsuccess = () => {
        const file = request.result;
        if (!file.shared_with.includes(username)) {
          file.shared_with.push(username);
        }
        file.permissions[username] = permission;
        
        const updateRequest = store.put(file);
        updateRequest.onsuccess = () => resolve(file);
        updateRequest.onerror = () => reject(updateRequest.error);
      };
    });
  }

  // ===== FRIEND OPERATIONS =====
  async addFriend(user, friendName, status = 'accepted') {
    const friend = {
      user,
      friend: friendName,
      status,
      added_at: new Date()
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['friends'], 'readwrite');
      const store = transaction.objectStore('friends');
      const request = store.add(friend);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        friend.id = request.result;
        resolve(friend);
      };
    });
  }

  async getFriends(username) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['friends'], 'readonly');
      const store = transaction.objectStore('friends');
      const index = store.index('user');
      const request = index.getAll(username);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async removeFriend(user, friendName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['friends'], 'readwrite');
      const store = transaction.objectStore('friends');
      const index = store.index('user');
      const request = index.getAll(user);

      request.onsuccess = () => {
        const friends = request.result;
        const friendToRemove = friends.find(f => f.friend === friendName);
        
        if (friendToRemove) {
          const deleteRequest = store.delete(friendToRemove.id);
          deleteRequest.onsuccess = () => resolve(true);
          deleteRequest.onerror = () => reject(deleteRequest.error);
        } else {
          reject(new Error('Friend not found'));
        }
      };
    });
  }

  // ===== POST OPERATIONS =====
  async createPost(author, content, image = null) {
    const post = {
      author,
      content,
      image,
      timestamp: Date.now(),
      likes: [],
      comments: []
    };

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['posts'], 'readwrite');
      const store = transaction.objectStore('posts');
      const request = store.add(post);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        post.id = request.result;
        resolve(post);
      };
    });
  }

  async getFeed(username) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['posts'], 'readonly');
      const store = transaction.objectStore('posts');
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const posts = request.result.sort((a, b) => b.timestamp - a.timestamp);
        resolve(posts);
      };
    });
  }

  async likePost(postId, username) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['posts'], 'readwrite');
      const store = transaction.objectStore('posts');
      const request = store.get(postId);

      request.onsuccess = () => {
        const post = request.result;
        if (!post.likes.includes(username)) {
          post.likes.push(username);
        }
        
        const updateRequest = store.put(post);
        updateRequest.onsuccess = () => resolve(post);
        updateRequest.onerror = () => reject(updateRequest.error);
      };
    });
  }

  // ===== HELPER METHODS =====
  hashPassword(password) {
    // 간단한 해시 (실제로는 bcrypt 사용)
    return btoa(password);
  }

  checkInviteCode(code) {
    const validCodes = ['MOSTTA-ABC123', 'MOSTTA-DEF456', 'MOSTTA-GHI789'];
    return validCodes.includes(code.toUpperCase());
  }

  generateInviteCode(username) {
    const code = 'MOSTTA-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    return code;
  }

  // 초기 샘플 데이터 생성
  async createSampleData() {
    try {
      // 샘플 사용자들 생성
      const users = [
        { username: 'user1', password: this.hashPassword('password123'), email: 'user1@test.com', phone: '010-1234-5678', profile_picture: '😊', status_message: '온라인' },
        { username: 'user2', password: this.hashPassword('password123'), email: 'user2@test.com', phone: '010-2234-5678', profile_picture: '🤓', status_message: '바쁨' },
        { username: 'user3', password: this.hashPassword('password123'), email: 'user3@test.com', phone: '010-3234-5678', profile_picture: '😎', status_message: '휴식 중' },
      ];

      for (const user of users) {
        try {
          await this.registerUser(user.username, btoa(user.password), user.email, user.phone);
          await this.updateUser(user.username, {
            profile_picture: user.profile_picture,
            status_message: user.status_message
          });
        } catch (e) {
          // 이미 존재하는 유저
        }
      }

      // 샘플 메시지
      try {
        await this.sendMessage('user1', 'user2', '안녕! 잘 지내?');
        await this.sendMessage('user2', 'user1', '응! 너는?');
      } catch (e) {}

      // 샘플 포스트
      try {
        await this.createPost('user1', '오늘 날씨 정말 좋네요! ☀️');
        await this.createPost('user2', '새로운 프로젝트 시작했습니다! 🚀');
      } catch (e) {}

      console.log('Sample data created successfully');
    } catch (error) {
      console.error('Error creating sample data:', error);
    }
  }
}

// 전역 인스턴스
const db = new MostaDB();
db.init().then(() => {
  console.log('Database initialized');
  db.createSampleData();
});
