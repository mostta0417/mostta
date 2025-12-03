const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();

// 미들웨어
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// MongoDB 연결
mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://mostta:mostta123@mostta.mongodb.net/mostta', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => {
  console.log('✅ MongoDB 연결 성공');
}).catch(err => {
  console.log('❌ MongoDB 연결 실패:', err);
});

// 데이터베이스 스키마
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  phone: { type: String, required: true },
  profilePicture: { type: String, default: '😊' },
  statusMessage: { type: String, default: 'Mostta 사용 중' },
  createdAt: { type: Date, default: Date.now },
  friends: [String],
  blocked: [String]
});

const messageSchema = new mongoose.Schema({
  sender: { type: String, required: true },
  receiver: { type: String, required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false }
});

const fileSchema = new mongoose.Schema({
  owner: { type: String, required: true },
  filename: { type: String, required: true },
  fileUrl: { type: String, required: true },
  size: { type: Number, required: true },
  type: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  sharedWith: [String],
  permissions: {}
});

const postSchema = new mongoose.Schema({
  author: { type: String, required: true },
  content: { type: String, required: true },
  imageUrl: { type: String },
  timestamp: { type: Date, default: Date.now },
  likes: [String],
  comments: []
});

const friendRequestSchema = new mongoose.Schema({
  from: { type: String, required: true },
  to: { type: String, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

const inviteCodeSchema = new mongoose.Schema({
  code: { type: String, unique: true, required: true },
  createdBy: { type: String, required: true },
  uses: { type: Number, default: 0 },
  maxUses: { type: Number, default: -1 }, // -1 = unlimited
  usedBy: [String],
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date }
});

// 모델
const User = mongoose.model('User', userSchema);
const Message = mongoose.model('Message', messageSchema);
const File = mongoose.model('File', fileSchema);
const Post = mongoose.model('Post', postSchema);
const FriendRequest = mongoose.model('FriendRequest', friendRequestSchema);
const InviteCode = mongoose.model('InviteCode', inviteCodeSchema);

// JWT 토큰 생성
function generateToken(username) {
  return jwt.sign({ username }, process.env.JWT_SECRET || 'mostta-secret-key', { expiresIn: '30d' });
}

// 토큰 검증 미들웨어
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: '토큰이 필요합니다' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mostta-secret-key');
    req.username = decoded.username;
    next();
  } catch (error) {
    res.status(401).json({ error: '유효하지 않은 토큰' });
  }
}

// ===== 초대 코드 API =====
app.post('/api/invite-code/validate', async (req, res) => {
  try {
    const { code } = req.body;
    const inviteCode = await InviteCode.findOne({ code: code.toUpperCase() });

    if (!inviteCode) {
      return res.status(400).json({ error: '유효하지 않은 초대 코드입니다' });
    }

    if (inviteCode.expiresAt && inviteCode.expiresAt < new Date()) {
      return res.status(400).json({ error: '만료된 초대 코드입니다' });
    }

    if (inviteCode.maxUses !== -1 && inviteCode.uses >= inviteCode.maxUses) {
      return res.status(400).json({ error: '더 이상 사용할 수 없는 초대 코드입니다' });
    }

    res.json({ valid: true, code: inviteCode.code });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/invite-code/create', verifyToken, async (req, res) => {
  try {
    const code = 'MOSTTA-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const newCode = new InviteCode({
      code,
      createdBy: req.username,
      maxUses: -1
    });
    await newCode.save();
    res.json({ code });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 인증 API =====
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password, email, phone, inviteCode } = req.body;

    // 초대 코드 검증
    const code = await InviteCode.findOne({ code: inviteCode.toUpperCase() });
    if (!code) {
      return res.status(400).json({ error: '유효하지 않은 초대 코드입니다' });
    }

    // 중복 확인
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({ error: '이미 존재하는 사용자입니다' });
    }

    // 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(password, 10);

    // 사용자 생성
    const user = new User({
      username,
      password: hashedPassword,
      email,
      phone
    });

    await user.save();

    // 초대 코드 업데이트
    code.uses += 1;
    code.usedBy.push(username);
    await code.save();

    // 토큰 생성
    const token = generateToken(username);

    res.status(201).json({
      token,
      user: {
        username: user.username,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).json({ error: '사용자를 찾을 수 없습니다' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: '비밀번호가 잘못되었습니다' });
    }

    const token = generateToken(username);

    res.json({
      token,
      user: {
        username: user.username,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/check-username', async (req, res) => {
  try {
    const { username } = req.body;
    const exists = await User.findOne({ username });
    res.json({ available: !exists });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 사용자 API =====
app.get('/api/users/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) {
      return res.status(404).json({ error: '사용자를 찾을 수 없습니다' });
    }

    res.json({
      username: user.username,
      email: user.email,
      phone: user.phone,
      profilePicture: user.profilePicture,
      statusMessage: user.statusMessage,
      createdAt: user.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/profile', verifyToken, async (req, res) => {
  try {
    const { statusMessage, profilePicture } = req.body;
    const user = await User.findOneAndUpdate(
      { username: req.username },
      { statusMessage, profilePicture },
      { new: true }
    );

    res.json({
      username: user.username,
      statusMessage: user.statusMessage,
      profilePicture: user.profilePicture
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 메시지 API =====
app.post('/api/messages/send', verifyToken, async (req, res) => {
  try {
    const { receiver, content } = req.body;

    const message = new Message({
      sender: req.username,
      receiver,
      content,
      timestamp: new Date()
    });

    await message.save();

    res.status(201).json({
      id: message._id,
      sender: message.sender,
      receiver: message.receiver,
      content: message.content,
      timestamp: message.timestamp
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/messages/:friend', verifyToken, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.username, receiver: req.params.friend },
        { sender: req.params.friend, receiver: req.username }
      ]
    }).sort({ timestamp: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/messages/unread/count', verifyToken, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.username,
      read: false
    });

    res.json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 친구 API =====
app.post('/api/friends/add', verifyToken, async (req, res) => {
  try {
    const { friendName } = req.body;

    const user = await User.findOne({ username: req.username });
    if (!user.friends.includes(friendName)) {
      user.friends.push(friendName);
      await user.save();
    }

    res.json({ success: true, friends: user.friends });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/friends', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ username: req.username });
    res.json({ friends: user.friends || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/friends/remove', verifyToken, async (req, res) => {
  try {
    const { friendName } = req.body;

    const user = await User.findOneAndUpdate(
      { username: req.username },
      { $pull: { friends: friendName } },
      { new: true }
    );

    res.json({ success: true, friends: user.friends });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 친구 요청 API =====
app.post('/api/friend-requests/send', verifyToken, async (req, res) => {
  try {
    const { to } = req.body;

    const request = new FriendRequest({
      from: req.username,
      to,
      status: 'pending'
    });

    await request.save();
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/friend-requests/pending', verifyToken, async (req, res) => {
  try {
    const requests = await FriendRequest.find({
      to: req.username,
      status: 'pending'
    });

    res.json({ requests });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/friend-requests/:requestId/accept', verifyToken, async (req, res) => {
  try {
    const request = await FriendRequest.findByIdAndUpdate(
      req.params.requestId,
      { status: 'accepted' },
      { new: true }
    );

    // 양쪽 친구 추가
    await User.updateOne({ username: request.from }, { $push: { friends: req.username } });
    await User.updateOne({ username: req.username }, { $push: { friends: request.from } });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 포스트 API =====
app.post('/api/posts/create', verifyToken, async (req, res) => {
  try {
    const { content, imageUrl } = req.body;

    const post = new Post({
      author: req.username,
      content,
      imageUrl,
      timestamp: new Date()
    });

    await post.save();

    res.status(201).json({
      id: post._id,
      author: post.author,
      content: post.content,
      timestamp: post.timestamp,
      likes: post.likes,
      comments: post.comments
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/posts/feed', verifyToken, async (req, res) => {
  try {
    const posts = await Post.find({}).sort({ timestamp: -1 });
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:postId/like', verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post.likes.includes(req.username)) {
      post.likes.push(req.username);
      await post.save();
    }

    res.json({ success: true, likes: post.likes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:postId/delete', verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (post.author !== req.username) {
      return res.status(403).json({ error: '권한이 없습니다' });
    }

    await Post.findByIdAndDelete(req.params.postId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 파일 API =====
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 100 * 1024 * 1024 } }); // 100MB

app.post('/api/files/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '파일이 필요합니다' });
    }

    const fileUrl = `/uploads/${Date.now()}-${req.file.originalname}`;

    const file = new File({
      owner: req.username,
      filename: req.file.originalname,
      fileUrl,
      size: req.file.size,
      type: req.file.mimetype,
      timestamp: new Date()
    });

    await file.save();

    res.status(201).json({
      id: file._id,
      filename: file.filename,
      size: file.size,
      timestamp: file.timestamp
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/files', verifyToken, async (req, res) => {
  try {
    const files = await File.find({ owner: req.username }).sort({ timestamp: -1 });
    res.json({ files });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/files/:fileId/delete', verifyToken, async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId);

    if (file.owner !== req.username) {
      return res.status(403).json({ error: '권한이 없습니다' });
    }

    await File.findByIdAndDelete(req.params.fileId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/files/:fileId/share', verifyToken, async (req, res) => {
  try {
    const { username, permission } = req.body;
    const file = await File.findById(req.params.fileId);

    if (file.owner !== req.username) {
      return res.status(403).json({ error: '권한이 없습니다' });
    }

    if (!file.sharedWith.includes(username)) {
      file.sharedWith.push(username);
    }

    file.permissions[username] = permission;
    await file.save();

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ===== 초기 데이터 =====
app.post('/api/init', async (req, res) => {
  try {
    // 샘플 초대 코드 생성
    const codes = ['MOSTTA-ABC123', 'MOSTTA-DEF456', 'MOSTTA-GHI789'];

    for (const code of codes) {
      const exists = await InviteCode.findOne({ code });
      if (!exists) {
        await InviteCode.create({
          code,
          createdBy: 'admin',
          maxUses: -1
        });
      }
    }

    // 샘플 사용자 생성
    const sampleUsers = [
      { username: 'user1', email: 'user1@test.com', phone: '010-1111-1111' },
      { username: 'user2', email: 'user2@test.com', phone: '010-2222-2222' },
      { username: 'user3', email: 'user3@test.com', phone: '010-3333-3333' }
    ];

    for (const userData of sampleUsers) {
      const exists = await User.findOne({ username: userData.username });
      if (!exists) {
        const hashedPassword = await bcrypt.hash('password123', 10);
        await User.create({
          ...userData,
          password: hashedPassword
        });
      }
    }

    res.json({ success: true, message: '초기 데이터 생성 완료' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 헬스 체크
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

// 서버 시작
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Mostta 서버 시작: http://localhost:${PORT}`);
  console.log(`📊 MongoDB: ${process.env.MONGODB_URI || 'mongodb+srv://...'}`);
});
