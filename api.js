// API 설정
const API_BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

class MostaAPI {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || `API 오류: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API 오류:', error);
      throw error;
    }
  }

  // 인증
  async register(username, password, email, phone, inviteCode) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, email, phone, inviteCode })
    });

    if (data.token) {
      this.token = data.token;
      localStorage.setItem('token', data.token);
    }

    return data;
  }

  async login(username, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });

    if (data.token) {
      this.token = data.token;
      localStorage.setItem('token', data.token);
    }

    return data;
  }

  async checkUsername(username) {
    return this.request('/auth/check-username', {
      method: 'POST',
      body: JSON.stringify({ username })
    });
  }

  // 초대 코드
  async validateInviteCode(code) {
    return this.request('/invite-code/validate', {
      method: 'POST',
      body: JSON.stringify({ code })
    });
  }

  async createInviteCode() {
    return this.request('/invite-code/create', {
      method: 'POST'
    });
  }

  // 사용자
  async getUser(username) {
    return this.request(`/users/${username}`);
  }

  async updateProfile(statusMessage, profilePicture) {
    return this.request('/users/profile', {
      method: 'PUT',
      body: JSON.stringify({ statusMessage, profilePicture })
    });
  }

  // 메시지
  async sendMessage(receiver, content) {
    return this.request('/messages/send', {
      method: 'POST',
      body: JSON.stringify({ receiver, content })
    });
  }

  async getMessages(friend) {
    return this.request(`/messages/${friend}`);
  }

  async getUnreadCount() {
    return this.request('/messages/unread/count');
  }

  // 친구
  async addFriend(friendName) {
    return this.request('/friends/add', {
      method: 'POST',
      body: JSON.stringify({ friendName })
    });
  }

  async getFriends() {
    return this.request('/friends');
  }

  async removeFriend(friendName) {
    return this.request('/friends/remove', {
      method: 'POST',
      body: JSON.stringify({ friendName })
    });
  }

  // 친구 요청
  async sendFriendRequest(to) {
    return this.request('/friend-requests/send', {
      method: 'POST',
      body: JSON.stringify({ to })
    });
  }

  async getPendingRequests() {
    return this.request('/friend-requests/pending');
  }

  async acceptFriendRequest(requestId) {
    return this.request(`/friend-requests/${requestId}/accept`, {
      method: 'POST'
    });
  }

  // 포스트
  async createPost(content, imageUrl = null) {
    return this.request('/posts/create', {
      method: 'POST',
      body: JSON.stringify({ content, imageUrl })
    });
  }

  async getFeed() {
    return this.request('/posts/feed');
  }

  async likePost(postId) {
    return this.request(`/posts/${postId}/like`, {
      method: 'POST'
    });
  }

  async deletePost(postId) {
    return this.request(`/posts/${postId}/delete`, {
      method: 'POST'
    });
  }

  // 파일
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${API_BASE_URL}/files/upload`;
    const headers = {};

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData
    });

    if (!response.ok) {
      throw new Error('파일 업로드 실패');
    }

    return response.json();
  }

  async getFiles() {
    return this.request('/files');
  }

  async deleteFile(fileId) {
    return this.request(`/files/${fileId}/delete`, {
      method: 'POST'
    });
  }

  async shareFile(fileId, username, permission) {
    return this.request(`/files/${fileId}/share`, {
      method: 'POST',
      body: JSON.stringify({ username, permission })
    });
  }

  // 초기화
  async init() {
    return this.request('/init', {
      method: 'POST'
    });
  }

  // 헬스 체크
  async health() {
    try {
      return await this.request('/health');
    } catch (error) {
      return null;
    }
  }

  logout() {
    this.token = null;
    localStorage.removeItem('token');
  }
}

// 전역 API 인스턴스
const api = new MostaAPI();
