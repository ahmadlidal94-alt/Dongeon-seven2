const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const fs = require('fs');

// ==================== KONFIGURASI ====================
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    transports: ['websocket', 'polling']
});

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Halaman utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ==================== GAME STATE ====================
let rooms = {};
let players = {};
let pendingTrades = {};

// 7 Kelas Karakter
const characterClasses = {
    1: { id: 1, name: "WARRIOR", icon: "⚔️", emoji: "🗡️", color: "#ff6666", 
        baseHp: 150, baseAttack: 35, baseDefense: 20, baseCrit: 10,
        skills: ["Slash", "Shield Bash", "Whirlwind", "Berserk"],
        skillIcons: ["⚔️", "🛡️", "🌀", "❤️‍🔥"] },
    2: { id: 2, name: "MAGE", icon: "🔮", emoji: "🧙", color: "#6666ff",
        baseHp: 100, baseAttack: 45, baseDefense: 10, baseCrit: 15,
        skills: ["Fireball", "Ice Spike", "Teleport", "Meteor"],
        skillIcons: ["🔥", "❄️", "✨", "☄️"] },
    3: { id: 3, name: "ARCHER", icon: "🏹", emoji: "🏹", color: "#66ff66",
        baseHp: 110, baseAttack: 40, baseDefense: 15, baseCrit: 20,
        skills: ["Arrow Shot", "Piercing", "Multi Shot", "Rain of Arrows"],
        skillIcons: ["🎯", "💘", "🎲", "🌧️"] },
    4: { id: 4, name: "ASSASSIN", icon: "🗡️", emoji: "🗡️", color: "#aa66ff",
        baseHp: 90, baseAttack: 50, baseDefense: 12, baseCrit: 25,
        skills: ["Stab", "Poison", "Dash", "Death Mark"],
        skillIcons: ["🔪", "☠️", "💨", "🎯"] },
    5: { id: 5, name: "PRIEST", icon: "✨", emoji: "🙏", color: "#ffff66",
        baseHp: 120, baseAttack: 25, baseDefense: 18, baseCrit: 8,
        skills: ["Heal", "Holy Light", "Bless", "Resurrection"],
        skillIcons: ["💚", "✨", "🕯️", "🌅"] },
    6: { id: 6, name: "TANK", icon: "🛡️", emoji: "🛡️", color: "#88aaff",
        baseHp: 200, baseAttack: 28, baseDefense: 35, baseCrit: 5,
        skills: ["Taunt", "Shield Wall", "Stomp", "Iron Skin"],
        skillIcons: ["🗣️", "🧱", "👣", "💪"] },
    7: { id: 7, name: "SUMMONER", icon: "📿", emoji: "🐉", color: "#ff88ff",
        baseHp: 115, baseAttack: 32, baseDefense: 14, baseCrit: 12,
        skills: ["Summon Minion", "Void Call", "Soul Link", "Eternal Darkness"],
        skillIcons: ["👹", "🌌", "🔗", "🌑"] }
};

// Material tiers
const materialTiers = {
    1: { name: "Biasa", color: "#9e9e9e", glow: false, dropChance: 70 },
    2: { name: "Rare", color: "#4caf50", glow: false, dropChance: 60 },
    3: { name: "Epic", color: "#9c27b0", glow: true, dropChance: 50 },
    4: { name: "Legendaris", color: "#ff9800", glow: true, dropChance: 20 },
    5: { name: "Mitos", color: "#f44336", glow: true, dropChance: 15 },
    6: { name: "Rahasia", color: "#ffd700", glow: true, dropChance: 5 }
};

// Nama material (10 per tier)
const materialNames = {
    1: ["Batu Granit Abu", "Serpih Tembaga Karat", "Kristal Gula Batu", "Mika Lorong Sunyi", "Pasir Hitam Dasar", "Besi Lembaran Kusam", "Kapur Denyut Nadi", "Tanah Liat Uban", "Belerang Dingin", "Batu Api Tua"],
    2: ["Perak Kabut", "Tembaga Malam", "Besi Bayangan", "Kristal Tulang Tikus", "Mutiara Lumut Gua", "Batu Ginjal Naga Kerdil", "Korundum Darah", "Topas Lorong Waktu", "Gipsum Hantu", "Kuarsa Susu Mati"],
    3: ["Ruby Abu-abu", "Safir Lilin Jiwa", "Zamrud Naga Tidur", "Opal Jaring Laba-Laba", "Batu Bulan Retak", "Batu Matahari Terkutuk", "Amethyste Angin Purba", "Jade Kaisar Tikus", "Onyx Ruang Hampa", "Turmalin Air Mata Golem"],
    4: ["Bloodstone Mahkota Mayit", "Alexandrite Penciptaan", "Batu Giok Surga Retak", "Obsidian Nafas Gunung Tidur", "Lapis Lazuli Dasar Laut Dalam Gua", "Batu Matahari Fajar Abadi", "Bintang Kejora Pemetik Bintang", "Batu Ujian Kaisar Fana", "Hematit Takdir Bengkok", "Pirit Penambal Langit"],
    5: ["Voidite", "Primordium", "Nihilon", "Aeternium", "Anomalite", "Originite", "Echostone", "Chronosap", "Necrosteel", "Deus Clay"],
    6: ["Glitchite", "Devore", "Nullite", "Codelock Ore", "Betacore", "Debugstone", "Namelessite", "Fourthwall Shard", "Avatarite", "Adminium"]
};

// Generate material database
let materials = [];
for (let tier = 1; tier <= 6; tier++) {
    for (let i = 0; i < materialNames[tier].length; i++) {
        materials.push({
            id: `mat_${tier}_${i+1}`,
            name: materialNames[tier][i],
            tier: tier,
            tierName: materialTiers[tier].name,
            color: materialTiers[tier].color,
            glow: materialTiers[tier].glow,
            dropChance: materialTiers[tier].dropChance
        });
    }
}

// Helper functions
function generateRoomId() {
    return 'room_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
}

// ==================== SOCKET.IO ====================
io.on('connection', (socket) => {
    console.log('✅ Player connected:', socket.id);
    
    // Player data sementara (tanpa login dulu untuk testing)
    let playerData = {
        socketId: socket.id,
        username: `Petualang_${socket.id.substr(0, 4)}`,
        classId: 1,
        level: 1,
        exp: 0,
        maxExp: 100,
        hp: characterClasses[1].baseHp,
        maxHp: characterClasses[1].baseHp,
        gold: 1000,
        crystal: 50,
        inventory: [],
        currentRoom: null
    };
    
    players[socket.id] = playerData;
    
    // Kirim data player
    socket.emit('playerInit', {
        id: socket.id,
        username: playerData.username,
        classId: playerData.classId,
        classData: characterClasses[playerData.classId],
        level: playerData.level,
        exp: playerData.exp,
        maxExp: playerData.maxExp,
        hp: playerData.hp,
        maxHp: playerData.maxHp,
        gold: playerData.gold,
        crystal: playerData.crystal,
        materials: materials.slice(0, 20) // kirim sample material
    });
    
    // Kirim daftar material
    socket.emit('materialsList', materials);
    
    // Kirim daftar kelas
    socket.emit('classesList', characterClasses);
    
    // ========== ROOM SYSTEM ==========
    socket.on('createRoom', (data, callback) => {
        const roomId = generateRoomId();
        const roomName = data.roomName || `Room ${Object.keys(rooms).length + 1}`;
        const isPrivate = data.isPrivate || false;
        const password = data.password || null;
        
        rooms[roomId] = {
            id: roomId,
            name: roomName,
            isPrivate: isPrivate,
            password: password,
            players: [socket.id],
            maxPlayers: data.maxPlayers || 7,
            inGame: false,
            currentFloor: 1,
            createdAt: Date.now()
        };
        
        playerData.currentRoom = roomId;
        socket.join(roomId);
        
        if (callback) callback({ success: true, roomId: roomId, roomName: roomName });
        
        // Broadcast ke semua player di room
        io.to(roomId).emit('roomUpdate', {
            players: rooms[roomId].players.map(pid => ({
                id: pid,
                username: players[pid]?.username,
                classId: players[pid]?.classId
            })),
            playerCount: rooms[roomId].players.length,
            maxPlayers: rooms[roomId].maxPlayers
        });
    });
    
    socket.on('joinRoom', (data, callback) => {
        const roomId = data.roomId;
        const room = rooms[roomId];
        
        if (!room) {
            if (callback) callback({ success: false, error: "Room tidak ditemukan" });
            return;
        }
        
        if (room.isPrivate && room.password !== data.password) {
            if (callback) callback({ success: false, error: "Password salah" });
            return;
        }
        
        if (room.players.length >= room.maxPlayers) {
            if (callback) callback({ success: false, error: "Room penuh" });
            return;
        }
        
        room.players.push(socket.id);
        playerData.currentRoom = roomId;
        socket.join(roomId);
        
        if (callback) callback({ success: true, roomId: roomId, roomName: room.name });
        
        io.to(roomId).emit('roomUpdate', {
            players: room.players.map(pid => ({
                id: pid,
                username: players[pid]?.username,
                classId: players[pid]?.classId
            })),
            playerCount: room.players.length,
            maxPlayers: room.maxPlayers
        });
        
        io.to(roomId).emit('chatMessage', {
            username: "System",
            message: `${playerData.username} bergabung ke room!`,
            isSystem: true
        });
    });
    
    socket.on('leaveRoom', () => {
        const roomId = playerData.currentRoom;
        if (roomId && rooms[roomId]) {
            const room = rooms[roomId];
            const index = room.players.indexOf(socket.id);
            if (index !== -1) room.players.splice(index, 1);
            
            socket.leave(roomId);
            playerData.currentRoom = null;
            
            io.to(roomId).emit('roomUpdate', {
                players: room.players.map(pid => ({
                    id: pid,
                    username: players[pid]?.username,
                    classId: players[pid]?.classId
                })),
                playerCount: room.players.length,
                maxPlayers: room.maxPlayers
            });
            
            io.to(roomId).emit('chatMessage', {
                username: "System",
                message: `${playerData.username} meninggalkan room.`,
                isSystem: true
            });
            
            // Hapus room jika kosong
            if (room.players.length === 0) {
                delete rooms[roomId];
            }
        }
    });
    
    socket.on('listRooms', (callback) => {
        const publicRooms = Object.values(rooms).filter(r => !r.isPrivate);
        if (callback) callback(publicRooms.map(r => ({
            id: r.id,
            name: r.name,
            playerCount: r.players.length,
            maxPlayers: r.maxPlayers,
            inGame: r.inGame
        })));
    });
    
    // ========== CHAT ==========
    socket.on('chatMessage', (data) => {
        const roomId = playerData.currentRoom;
        if (roomId && rooms[roomId]) {
            io.to(roomId).emit('chatMessage', {
                username: playerData.username,
                message: data.message,
                isSystem: false
            });
        } else {
            // Global chat
            socket.broadcast.emit('globalChat', {
                username: playerData.username,
                message: data.message
            });
        }
    });
    
    // ========== MOVEMENT (untuk multiplayer) ==========
    socket.on('playerMove', (data) => {
        const roomId = playerData.currentRoom;
        if (roomId && rooms[roomId]) {
            socket.to(roomId).emit('playerMoved', {
                id: socket.id,
                x: data.x,
                z: data.z,
                rotY: data.rotY
            });
        }
    });
    
    // ========== DISCONNECT ==========
    socket.on('disconnect', () => {
        console.log('❌ Player disconnected:', socket.id);
        
        // Keluar dari room
        const roomId = playerData.currentRoom;
        if (roomId && rooms[roomId]) {
            const room = rooms[roomId];
            const index = room.players.indexOf(socket.id);
            if (index !== -1) room.players.splice(index, 1);
            
            io.to(roomId).emit('roomUpdate', {
                players: room.players.map(pid => ({
                    id: pid,
                    username: players[pid]?.username,
                    classId: players[pid]?.classId
                })),
                playerCount: room.players.length,
                maxPlayers: room.maxPlayers
            });
            
            if (room.players.length === 0) {
                delete rooms[roomId];
            }
        }
        
        delete players[socket.id];
    });
});

// ==================== START SERVER ====================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║                                                          ║');
    console.log('║     🔥 DUNGEON SEVEN MULTIPLAYER SERVER STARTED 🔥       ║');
    console.log('║                                                          ║');
    console.log('║     🎮 Server running on: http://localhost:' + PORT + '      ║');
    console.log('║     👥 Multiplayer ready for ' + Object.keys(characterClasses).length + ' character classes  ║');
    console.log('║     📦 Materials loaded: ' + materials.length + ' materials          ║');
    console.log('║                                                          ║');
    console.log('║     🌑 BORN HADIR - Kepatuhan 1000%                     ║');
    console.log('╚══════════════════════════════════════════════════════════╝');
});