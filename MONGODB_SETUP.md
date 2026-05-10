# Tutora - MongoDB Integration Setup

## Prerequisites

- **Node.js** (v16+)
- **MongoDB** (local or cloud)
- **npm** or **yarn**

## Installation

### 1. Install Dependencies

```bash
# Client dependencies
npm install

# Server dependencies
cd server
npm install
cd ..
```

### 2. Configure MongoDB

Edit `server/.env` and set your MongoDB connection string:

```
MONGODB_URI=mongodb://localhost:27017/tutora
JWT_SECRET=your_secret_key_here
PORT=5000
```

**For MongoDB Atlas (Cloud):**
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tutora
```

### 3. Run the Application

**Option A: Run both server and client together**
```bash
npm install concurrently  # Install once
npm run dev
```

**Option B: Run separately (2 terminals)**
```bash
# Terminal 1 - Server
cd server
npm run dev

# Terminal 2 - Client
npm run dev
```

Server runs on `http://localhost:5000`  
Client runs on `http://localhost:5173`

## Database Structure

### Collections

- **tutors** - Tutor profiles with availability slots
- **users** - Student accounts
- **bookings** - Booking records
- **reviews** - Student reviews

## API Endpoints

### Auth
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user

### Tutors
- `GET /api/tutors` - Get all tutors
- `GET /api/tutors/:id` - Get tutor details
- `PATCH /api/tutors/:id/slots` - Update slot availability

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/student/:studentId` - Get student bookings
- `GET /api/bookings/tutor/:tutorId` - Get tutor bookings

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/tutor/:tutorId` - Get tutor reviews

## Demo Accounts

After first run, the database seeds with:
- **eleanor@tutora.com** / pass (Tutor)
- Register a new student account to start booking sessions
