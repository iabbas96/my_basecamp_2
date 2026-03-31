# 🏕️ MyBaseCamp2

A full-stack project management application built with Next.js 14, MongoDB, and Cloudinary. Built on top of MyBaseCamp1 with new features including attachments, threads, and messages.

## 🔗 Live Links
- **Live App:** [Add your Vercel URL here]
- **GitHub:** [Add your GitHub repo URL here]

---

## 🚀 Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 14** | Full-stack framework (Frontend + API) |
| **MongoDB Atlas** | Database |
| **Mongoose** | ODM |
| **Cloudinary** | File storage (attachments) |
| **JWT** | Authentication |
| **Tailwind CSS** | Styling |
| **Vercel** | Cloud hosting |

---

## ✅ New Features (Basecamp 2)

### 📎 Attachments
- Any project member can upload attachments
- Supported formats: PNG, JPG, PDF, TXT
- Stored on Cloudinary
- Any project member can delete attachments
- View and download attachments

### 💬 Threads
- Only **project admin** can create threads
- Only **project admin** can edit threads
- Only **project admin** can delete threads
- All project members can view threads

### 📨 Messages
- Any project member can post messages in a thread
- Message owner can edit their own messages
- Message owner or admin can delete messages
- Real-time chat-like interface

---

## 📚 API Endpoints

### 🔐 Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Get current user |

### 📁 Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get single project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### 📎 Attachments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects/:id/attachments` | Members | Get all attachments |
| POST | `/api/projects/:id/attachments` | Members | Upload attachment |
| DELETE | `/api/projects/:id/attachments/:attachmentId` | Owner/Admin | Delete attachment |

### 💬 Threads
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects/:id/threads` | Members | Get all threads |
| POST | `/api/projects/:id/threads` | **Admin only** | Create thread |
| GET | `/api/projects/:id/threads/:threadId` | Members | Get single thread |
| PUT | `/api/projects/:id/threads/:threadId` | **Admin only** | Update thread |
| DELETE | `/api/projects/:id/threads/:threadId` | **Admin only** | Delete thread |

### 📨 Messages
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects/:id/threads/:threadId/messages` | Members | Get all messages |
| POST | `/api/projects/:id/threads/:threadId/messages` | Members | Post message |
| PUT | `/api/projects/:id/threads/:threadId/messages/:messageId` | Owner | Edit message |
| DELETE | `/api/projects/:id/threads/:threadId/messages/:messageId` | Owner/Admin | Delete message |

---

## ⚙️ Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Cloudinary account

### Installation
```bash
# Clone the repo
git clone https://github.com/yourusername/my-basecamp2.git
cd my-basecamp2

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your values

# Start development server
npm run dev
```

### Environment Variables
```env
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET_KEY=your_jwt_secret
JWT_EXPIRES=7d
COOKIE_EXPIRE=7
CLOUDINARY_CLIENT_NAME=your_cloudinary_name
CLOUDINARY_CLIENT_API=your_cloudinary_api_key
CLOUDINARY_CLIENT_SECRET=your_cloudinary_secret
```

---

## ☁️ Deployment (Vercel)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your GitHub repo
4. Add environment variables
5. Deploy! ✅

---

## 👨‍💻 Author
Built with ❤️ for Qwasar Project — MyBaseCamp2
