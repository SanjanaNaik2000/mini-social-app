# Mini Social Post App

A social feed inspired by the TaskPlanet Social page: sign up, post text and/or images, like and comment.

**Stack:** React (Vite) + Material UI · Node.js + Express · MongoDB (Mongoose)

## Features
- Email and password signup/login (bcrypt hashing, JWT sessions)
- Posts with text, an image, or both
- Public feed with usernames, like and comment counts
- Instant like (optimistic update) and comment updates; liker and commenter usernames are saved
- Cursor-based pagination, search, Most Liked / Most Commented filters
- Dark and light mode, mobile-first layout
- Daily rewards: +100 points for your first post and +5 when you both like and comment on a post (up to 15 posts per day)

## Database
Only two collections: `users` and `posts` (likes and comments are embedded in each post).
Images are resized in the browser and stored inside the post document. This keeps setup simple;
a larger app would move them to file storage such as Cloudinary or S3.

## Run locally
Needs Node 20+ and a MongoDB connection string.

```bash
# Terminal 1
cd backend
npm install
cp .env.example .env      # fill in MONGO_URI and JWT_SECRET
npm run dev

# Terminal 2
cd frontend
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | No | Create account |
| POST | /api/auth/login | No | Log in |
| GET | /api/auth/rewards | Yes | Get points and daily reward progress |
| GET | /api/posts?sort=&search=&cursor= | No | Feed (8 per page) |
| POST | /api/posts | Yes | Create post; returns the post and updated rewards |
| POST | /api/posts/:id/like | Yes | Like / unlike; returns the post and updated rewards |
| POST | /api/posts/:id/comments | Yes | Comment; returns the post and updated rewards |

## Deployment
1. **MongoDB Atlas:** create a free cluster and a database user. Under Network Access allow `0.0.0.0/0`
   (Render's free tier has no fixed IP). Copy the connection string and add `/social` before the `?`.
2. **Render:** New > Web Service > this repo. Root Directory `backend`, Build `npm install`,
   Start `npm start`. Add `MONGO_URI` and `JWT_SECRET`.
3. **Vercel:** New Project > this repo. Root Directory `frontend`. Add `VITE_API_URL` = your Render URL.
4. Back on Render, add `CLIENT_URL` = your Vercel URL (no trailing slash) and redeploy.
