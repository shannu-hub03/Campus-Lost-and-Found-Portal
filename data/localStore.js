const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, 'local_db.json');

// Initialize database file if it does not exist
function loadDatabase() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = {
        users: [],
        items: [],
        claims: [],
        notifications: []
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
      return initialData;
    }
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error loading local DB file:', err);
    return { users: [], items: [], claims: [], notifications: [] };
  }
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving local DB file:', err);
  }
}

// Generate realistic ObjectId hex string
function generateId() {
  const timestamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, '0');
  const randomPart = Math.random().toString(16).substring(2, 18).padStart(16, '0');
  return (timestamp + randomPart).substring(0, 24);
}

module.exports = {
  loadDatabase,
  saveDatabase,
  generateId,
  DB_FILE
};
