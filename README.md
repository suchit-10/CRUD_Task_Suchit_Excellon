# MERN Items CRUD Application

A full-stack CRUD application for managing items with file-based storage.

## Features

- **Complete CRUD Operations**: Create, Read, Update, Delete items
- **RESTful API**: Express.js backend with proper HTTP methods
- **File-based Storage**: JSON file storage (no database required)
- **Web Interface**: Clean HTML/CSS/JavaScript frontend
- **Sequential IDs**: Auto-incrementing numeric IDs (1, 2, 3...)

## Project Structure

```
mern-items-file-backed/
├── backend/
│   ├── data/
│   │   └── items.json          # Data storage
│   ├── src/
│   │   ├── controllers/
│   │   │   └── itemController.js
│   │   ├── repository/
│   │   │   └── fileItemRepository.js
│   │   ├── routes/
│   │   │   └── itemRoutes.js
│   │   └── utils/
│   │       └── errorHandler.js
│   ├── package.json
│   └── server.js               # Main server file
├── frontend/
│   ├── index.html              # Main UI
│   ├── style.css               # Styling
│   └── script.js               # Frontend logic
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/items` | Get all items |
| GET | `/api/items/:id` | Get item by ID |
| POST | `/api/items` | Create new item |
| PUT | `/api/items/:id` | Update existing item |
| DELETE | `/api/items/:id` | Delete item |

## Quick Start

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

Server runs on `http://localhost:5000`

### Frontend Setup

1. Open `frontend/index.html` in your browser
2. The interface will automatically connect to the backend API

## Sample Data

The application comes with 5 pre-loaded items:
- Laptop ($1200.00)
- Smartphone ($800.00)
- Wireless Headphones ($200.00)
- Smartwatch ($150.00)
- Tablet ($300.00)

## Usage

### Web Interface
- **View Items**: All items display in a table format
- **Add Item**: Fill the form and click "Add Item"
- **Edit Item**: Click "Edit" button, modify fields, click "Update Item"
- **Delete Item**: Click "Delete" button and confirm

### API Usage

**Create Item:**
```bash
curl -X POST http://localhost:5000/api/items \
  -H "Content-Type: application/json" \
  -d '{"name":"New Item","description":"Description","price":99.99}'
```

**Get All Items:**
```bash
curl http://localhost:5000/api/items
```

**Update Item:**
```bash
curl -X PUT http://localhost:5000/api/items/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Item","price":199.99}'
```

**Delete Item:**
```bash
curl -X DELETE http://localhost:5000/api/items/1
```

## Technologies Used

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Storage**: JSON file system
- **HTTP Client**: Fetch API

## Error Handling

- Input validation for required fields
- Proper HTTP status codes
- User-friendly error messages
- Confirmation dialogs for destructive actions