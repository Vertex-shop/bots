const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '../data');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

function readDB(file) {
  const fp = path.join(DB_DIR, file);
  if (!fs.existsSync(fp)) return {};
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function writeDB(file, data) {
  fs.writeFileSync(path.join(DB_DIR, file), JSON.stringify(data, null, 2));
}

// ── STAFF PROFILES ──
function getProfile(userId) {
  const db = readDB('profiles.json');
  if (!db[userId]) db[userId] = { ticketsClaimed: 0, notes: [], sanctions: [] };
  return db[userId];
}
function saveProfile(userId, data) {
  const db = readDB('profiles.json');
  db[userId] = data;
  writeDB('profiles.json', db);
}

// ── TICKETS ──
function getTicket(channelId) {
  const db = readDB('tickets.json');
  return db[channelId] || null;
}
function saveTicket(channelId, data) {
  const db = readDB('tickets.json');
  db[channelId] = data;
  writeDB('tickets.json', db);
}
function deleteTicket(channelId) {
  const db = readDB('tickets.json');
  delete db[channelId];
  writeDB('tickets.json', db);
}
function getAllTickets() {
  return readDB('tickets.json');
}

// ── JAIL ──
function getJail(userId) {
  const db = readDB('jail.json');
  return db[userId] || null;
}
function saveJail(userId, data) {
  const db = readDB('jail.json');
  db[userId] = data;
  writeDB('jail.json', db);
}
function deleteJail(userId) {
  const db = readDB('jail.json');
  delete db[userId];
  writeDB('jail.json', db);
}
function getAllJailed() {
  return readDB('jail.json');
}

module.exports = {
  getProfile, saveProfile,
  getTicket, saveTicket, deleteTicket, getAllTickets,
  getJail, saveJail, deleteJail, getAllJailed,
};
