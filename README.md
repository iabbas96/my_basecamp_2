# Welcome to My Basecamp 2

## Live-url:https://my-basecamp-2-79q2.vercel.app/

## Task

The task is to Follow up on My BaseCamp 1 project and i will add new features to the website as follows::
Features:
Inside a project,
Attachment
Attachment -> create
Attachment -> destroy
Any users associated to the project can create an attachment.
You should store the format and it might be useful to display it on project#show (from MyBaseCamp1) Format: any (png/jpg/pdf/txt) In summary, you should be able to add multiple attachments to your project.

Thread (let's discuss!)
Thread -> new
Thread -> edit
Thread -> destroy
Only project admin can create a thread.

Inside a thread
Message
Message#new
Message#edit
Message#destroy
Any users associated to the project can create a message.

Users should be able to post message into a thread.

## Description

I was able to solve the problem with the use of the modern tools. In addition, My_basecamp_2 is a full-stack project management application built with Next.js 14, MongoDB, and Cloudinary. Built on top of My_BaseCamp_1 with new features including attachments, threads, and messages.

# The Tech Stack use are listed s follows:

| Technology       | Purpose                               |
| ---------------- | ------------------------------------- |
| -> Next.js 14    | Full-stack framework (Frontend + API) |
| -> MongoDB Atlas | Database                              |
| -> Mongoose      | ODM                                   |
| -> Cloudinary    | File storage (attachments)            |
| -> JWT           | Authentication                        |
| -> Tailwind CSS  | Styling                               |
| -> Vercel        | Cloud hosting                         |

---

# New Features of the task My Basecamp 2

# Attachments

-> Any project member can upload attachments
-> Supported formats: PNG, JPG, PDF, TXT
-> Stored on Cloudinary
-> Any project member can delete attachments
-> View and download attachments

# Threads

-> Only project admin can create threads
-> Only project admin can edit threads
-> Only project admin can delete threads
-> All project members can view threads

# Messages

-> Any project member can post messages in a thread
-> Message owner can edit their own messages
-> Message owner or admin can delete messages
-> Real-time chat-like interface

# The Project API Endpoints

# Auth

| Method | Endpoint             | Description      |
| ------ | -------------------- | ---------------- |
| POST   | `/api/auth/register` | Register user    |
| POST   | `/api/auth/login`    | Login            |
| POST   | `/api/auth/logout`   | Logout           |
| GET    | `/api/auth/me`       | Get current user |

# Projects

| Method | Endpoint            | Description        |
| ------ | ------------------- | ------------------ |
| GET    | `/api/projects`     | Get all projects   |
| POST   | `/api/projects`     | Create project     |
| GET    | `/api/projects/:id` | Get single project |
| PUT    | `/api/projects/:id` | Update project     |
| DELETE | `/api/projects/:id` | Delete project     |

# Attachments

| Method | Endpoint                                      | Access      | Description         |
| ------ | --------------------------------------------- | ----------- | ------------------- |
| GET    | `/api/projects/:id/attachments`               | Members     | Get all attachments |
| POST   | `/api/projects/:id/attachments`               | Members     | Upload attachment   |
| DELETE | `/api/projects/:id/attachments/:attachmentId` | Owner/Admin | Delete attachment   |

# Threads

| Method | Endpoint                              | Access         | Description       |
| ------ | ------------------------------------- | -------------- | ----------------- |
| GET    | `/api/projects/:id/threads`           | Members        | Get all threads   |
| POST   | `/api/projects/:id/threads`           | **Admin only** | Create thread     |
| GET    | `/api/projects/:id/threads/:threadId` | Members        | Get single thread |
| PUT    | `/api/projects/:id/threads/:threadId` | **Admin only** | Update thread     |
| DELETE | `/api/projects/:id/threads/:threadId` | **Admin only** | Delete thread     |

# Messages

| Method | Endpoint                                                  | Access      | Description      |
| ------ | --------------------------------------------------------- | ----------- | ---------------- |
| GET    | `/api/projects/:id/threads/:threadId/messages`            | Members     | Get all messages |
| POST   | `/api/projects/:id/threads/:threadId/messages`            | Members     | Post message     |
| PUT    | `/api/projects/:id/threads/:threadId/messages/:messageId` | Owner       | Edit message     |
| DELETE | `/api/projects/:id/threads/:threadId/messages/:messageId` | Owner/Admin | Delete message   |

## Installation

Below is the step to install the task my basecamp 2 project:

-> The Environment Variables

```.env values format
MONGODB_URI=your_mongodb_atlas_uri
JWT_SECRET_KEY=your_jwt_secret
JWT_EXPIRES=7d
COOKIE_EXPIRE=7
CLOUDINARY_CLIENT_NAME=your_cloudinary_name
CLOUDINARY_CLIENT_API=your_cloudinary_api_key
CLOUDINARY_CLIENT_SECRET=your_cloudinary_secret
```

```bash
# Clone the repo
git clone https://git.us.qwasar.io/my_basecamp_2_208955_wjteyg/my_basecamp_2.git
cd my_basecamp_2

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local
# Edit .env.local with your values accordingly

# Start development server
npm run dev
```

## Usage

Below is the live link to the project where you can easily surf the project on the browser:

-> Live Link:https://my-basecamp-2-79q2.vercel.app/ 
Note: ->Your setup two tabs on your browser

To login as and admin
To login as a normal user
->in the tab you logged in as an admin, you can create a project or select an existing project then setup a thread and add an existing user, through the "add member" button via an existing user email address.

->in the other second tab , an existing user can access the project thread and then conversation begins.

->which easily decribed in the screenshots folder, for easy use.



# Deployment to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your GitHub repo
4. Add environment variables in the vercel platform
5. Deploy it
-> Live App:https://my-basecamp-2-79q2.vercel.app/

-> GitHub:https://git.us.qwasar.io/my_basecamp_2_208955_wjteyg/my_basecamp_2.git
---

### The Core Team

By: ABBAS IBRAHIM
OGTL ACADEMY

<span><i>Made at <a href='https://qwasar.io'>Qwasar SV -- Software Engineering School</a></i></span>
<span><img alt='Qwasar SV -- Software Engineering School's Logo' src='https://storage.googleapis.com/qwasar-public/qwasar-logo_50x50.png' width='20px' /></span>
