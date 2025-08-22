class ArenaBattleGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.players = [];
        this.healthBoosts = [];
        this.speedBoosts = [];
        this.poisonBoosts = [];
        this.gameRunning = false;
        this.animationId = null;
        this.gameStartDelay = 0; // No delay
        this.gameStartTime = 0;
        
        // Audio setup
        this.setupAudio();
        
        // Canvas setup - will be adjusted based on player count
        this.baseCanvasWidth = 800;
        this.baseCanvasHeight = 600;
        this.canvas.width = this.baseCanvasWidth;
        this.canvas.height = this.baseCanvasHeight;
        
        // Game settings
        this.characterRadius = 18;
        this.boostRadius = 15;
        this.maxHealth = 150;
        this.collisionDamage = 15;
        this.healthBoostHeal = 40;
        this.speedBoostDuration = 5000; // 5 seconds
        this.speedBoostMultiplier = 1.5;
        this.healthBoostSpawnChance = 0.001; // 0.1% chance per frame (3 seconds)
        this.speedBoostSpawnChance = 0.0015; // 0.15% chance per frame (2.5 seconds)
        this.poisonBoostSpawnChance = 0.001; // 0.1% chance per frame (3 seconds)
        this.maxHealthBoosts = 2;
        this.maxSpeedBoosts = 2;
        this.maxPoisonBoosts = 2;
        this.finalBattleSpeedMultiplier = 10.0; // 10x speed when only 2 players remain
        this.midGameSpeedMultiplier = 7.0; // 7x speed when 3 players remain
        this.fourPlayerSpeedMultiplier = 6.0; // 6x speed when 4 players remain
        this.fivePlayerSpeedMultiplier = 4.0; // 4x speed when 5 players remain
        this.finalBattleBoostSpawnChance = 0.005; // 0.5% chance per frame (1 second)
        this.midGameBoostSpawnChance = 0.003; // 0.3% chance per frame (2 seconds) for 3-4 players
        this.poisonDamage = 20; // Poison damage amount
        this.endGameSpeedMultiplier = 4.5; // 4.5x speed when 6+ players remain
        
        // Arena themes
        this.currentTheme = 'flowing';
        this.themes = {
            flowing: {
                name: 'Flowing Grid',
                gridColor: 'rgba(255, 107, 53, 0.3)',
                backgroundColor: '#0a0a0a',
                borderColor: '#ff6b35',
                type: 'flowing'
            },
            pulsing: {
                name: 'Pulsing Neon',
                gridColor: 'rgba(0, 255, 255, 0.4)',
                backgroundColor: '#001122',
                borderColor: '#00ffff',
                type: 'pulsing'
            },
            meteor: {
                name: 'Meteor Rain',
                gridColor: 'rgba(147, 0, 211, 0.3)',
                backgroundColor: '#0a0a1a',
                borderColor: '#9d4aff',
                type: 'meteor'
            },
            lava: {
                name: 'Lava Flow',
                gridColor: 'rgba(255, 23, 68, 0.4)',
                backgroundColor: '#1a0a0a',
                borderColor: '#ff1744',
                type: 'lava'
            },
            digital: {
                name: 'Digital Waves',
                gridColor: 'rgba(0, 255, 136, 0.4)',
                backgroundColor: '#0a1a0a',
                borderColor: '#00ff88',
                type: 'digital'
            },
            lightning: {
                name: 'Lightning Storm',
                gridColor: 'rgba(255, 255, 0, 0.3)',
                backgroundColor: '#000000',
                borderColor: '#ffff00',
                type: 'lightning'
            },
            aurora: {
                name: 'Aurora Mode',
                gridColor: 'rgba(0, 255, 0, 0.4)',
                backgroundColor: '#0a1a1a',
                borderColor: '#00ff00',
                type: 'aurora'
            },
            energy: {
                name: 'Energy Sparks',
                gridColor: 'rgba(255, 107, 53, 0.3)',
                backgroundColor: '#1a0a1a',
                borderColor: '#ff6b35',
                type: 'energy'
            },
            fog: {
                name: 'Fog Effect',
                gridColor: 'rgba(255, 255, 255, 0.3)',
                backgroundColor: '#1a1a1a',
                borderColor: '#ffffff',
                type: 'fog'
            }
        };
        
        // Performance optimization
        this.lastFrameTime = 0;
        this.targetFPS = 60;
        this.frameInterval = 1000 / this.targetFPS;
        this.particles = [];
        this.meteors = [];
        this.lightningBolts = [];
        this.energySparks = [];
        this.fogParticles = [];
        this.collisionParticles = [];
        
        // Neon colors for characters
        this.neonColors = [
            '#00ff88', // Green
            '#4a90e2', // Blue
            '#ff6b9d', // Pink
            '#ff8c42', // Orange
            '#9d4aff', // Purple
            '#00ffff', // Cyan
            '#ffff00', // Yellow
            '#ff4757'  // Red
        ];
        
        this.setupEventListeners();
        this.drawGrid();
    }
    
    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #ff6b35, #ff8c42);
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 20px rgba(255, 107, 53, 0.4);
            z-index: 1000;
            font-family: 'Orbitron', monospace;
            font-weight: 600;
            font-size: 14px;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            white-space: pre-line;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    createCollisionParticles(x1, y1, x2, y2) {
        const centerX = (x1 + x2) / 2;
        const centerY = (y1 + y2) / 2;
        
        // Create multiple particles for collision effect
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const speed = Math.random() * 3 + 2;
            
            this.collisionParticles.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 30,
                color: this.neonColors[Math.floor(Math.random() * this.neonColors.length)]
            });
        }
    }
    
    setupAudio() {
        // Create audio context for sound effects
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Collision sound
        this.collisionSound = this.createBeepSound(800, 0.1, 'sawtooth');
        
        // Boost collection sound
        this.boostSound = this.createBoostSound();
        
        // Winner sound
        this.winnerSound = this.createWinnerSound();
    }
    
    createBeepSound(frequency, duration, type = 'sine') {
        return () => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            // Add filter for better sound
            filter.type = 'lowpass';
            filter.frequency.value = frequency * 2;
            filter.Q.value = 1;
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }
    
    createBoostSound() {
        return () => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();
            
            oscillator.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Create a more musical boost sound
            oscillator.frequency.setValueAtTime(523.25, this.audioContext.currentTime); // C
            oscillator.frequency.exponentialRampToValueAtTime(659.25, this.audioContext.currentTime + 0.1); // E
            oscillator.frequency.exponentialRampToValueAtTime(783.99, this.audioContext.currentTime + 0.2); // G
            oscillator.type = 'triangle';
            
            // Add filter for warmth
            filter.type = 'lowpass';
            filter.frequency.value = 2000;
            filter.Q.value = 0.5;
            
            gainNode.gain.setValueAtTime(0.25, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.3);
        };
    }
    
    createWinnerSound() {
        return () => {
            // Epic victory melody
            const notes = [
                { freq: 523.25, duration: 0.4 }, // C
                { freq: 659.25, duration: 0.4 }, // E
                { freq: 783.99, duration: 0.4 }, // G
                { freq: 1046.50, duration: 0.6 }, // C (octave higher)
                { freq: 783.99, duration: 0.4 }, // G
                { freq: 659.25, duration: 0.4 }, // E
                { freq: 523.25, duration: 0.8 }  // C (final)
            ];
            
            notes.forEach((note, index) => {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();
                    const filter = this.audioContext.createBiquadFilter();
                    
                    oscillator.connect(filter);
                    filter.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);
                    
                    oscillator.frequency.value = note.freq;
                    oscillator.type = 'triangle';
                    
                    // Add filter for epic sound
                    filter.type = 'lowpass';
                    filter.frequency.value = note.freq * 3;
                    filter.Q.value = 0.7;
                    
                    gainNode.gain.setValueAtTime(0.35, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + note.duration);
                    
                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + note.duration);
                }, index * 150);
            });
        };
    }
    
    calculateArenaSize(playerCount) {
        // Get viewport dimensions for fullscreen
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Calculate canvas size to fill entire viewport
        let width = viewportWidth;
        let height = viewportHeight;
        
        // Ensure minimum size
        width = Math.max(width, 800);
        height = Math.max(height, 600);
        
        // For very large player counts, increase size slightly
        if (playerCount > 50) {
            width = Math.min(width + 200, viewportWidth);
            height = Math.min(height + 150, viewportHeight);
        }
        
        return { width, height };
    }
    
    setupEventListeners() {
        // Add player button
        document.getElementById('addPlayerBtn').addEventListener('click', () => {
            this.addPlayer();
        });
        
        // Enter key in input
        document.getElementById('playerNameInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addPlayer();
            }
        });
        
        // Player count update
        this.updatePlayerCount();
        
        // Add from textarea button
        document.getElementById('addFromTextareaBtn').addEventListener('click', () => {
            this.addFromTextarea();
        });
        
        // Start game button
        document.getElementById('startGameBtn').addEventListener('click', () => {
            this.startGame();
        });
        
        // Reset game button
        document.getElementById('resetGameBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Play again button
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.restartWithSamePlayers();
        });
        
        // Main menu button
        document.getElementById('mainMenuBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Theme buttons
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                this.changeTheme(theme);
                
                // Update active button
                document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
        
        // Window resize event for responsive canvas
        window.addEventListener('resize', () => {
            if (this.gameRunning) {
                const arenaSize = this.calculateArenaSize(this.players.length);
                this.canvas.width = arenaSize.width;
                this.canvas.height = arenaSize.height;
                
                // Redraw the game
                this.draw();
            }
        });
    }
    
    addPlayer() {
        const input = document.getElementById('playerNameInput');
        const name = input.value.trim();
        
        if (name && name.length > 0) {
            this.addPlayerByName(name);
            input.value = '';
        }
    }
    
    updatePlayerCount() {
        document.getElementById('playerCount').textContent = this.players.length;
    }
    
    addFromTextarea() {
        const textareaInput = document.getElementById('playerTextareaInput');
        const names = textareaInput.value.trim();
        
        if (names && names.length > 0) {
            const nameArray = names.split('\n').map(name => name.trim()).filter(name => name.length > 0);
            let addedCount = 0;
            let skippedCount = 0;
            
            nameArray.forEach(name => {
                if (!this.players.some(p => p.name === name)) {
                    this.addPlayerByName(name);
                    addedCount++;
                } else {
                    skippedCount++;
                }
            });
            

            
            textareaInput.value = '';
        }
    }
    
    addPlayerByName(name) {
        // Check if name already exists
        if (this.players.some(p => p.name === name)) {
            alert('Player name already exists!');
            return;
        }
        
        // Add to players array
        this.players.push({
            name: name,
            health: this.maxHealth,
            x: Math.random() * (this.canvas.width - 2 * this.characterRadius) + this.characterRadius,
            y: Math.random() * (this.canvas.height - 2 * this.characterRadius) + this.characterRadius,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            baseSpeed: 6,
            color: this.neonColors[this.players.length % this.neonColors.length],
            eliminated: false,
            speedBoostEndTime: 0
        });
        
        // Add to UI
        this.addPlayerToUI(name);
        
        // Update player count and enable start button if we have at least 2 players
        this.updatePlayerCount();
        document.getElementById('startGameBtn').disabled = this.players.length < 2;
    }
    
    addPlayerToUI(name) {
        const playerList = document.getElementById('playerList');
        const playerTag = document.createElement('div');
        playerTag.className = 'player-tag';
        playerTag.innerHTML = `
            <span>${name}</span>
            <button class="remove-btn" onclick="game.removePlayer('${name}')">×</button>
        `;
        playerList.appendChild(playerTag);
    }
    
    removePlayer(name) {
        // Remove from players array
        this.players = this.players.filter(p => p.name !== name);
        
        // Remove from UI
        const playerTags = document.querySelectorAll('.player-tag');
        playerTags.forEach(tag => {
            if (tag.querySelector('span').textContent === name) {
                tag.remove();
            }
        });
        
        // Update player count and start button
        this.updatePlayerCount();
        document.getElementById('startGameBtn').disabled = this.players.length < 2;
    }
    
    startGame() {
        if (this.players.length < 2) {
            alert('You need at least 2 players to start!');
            return;
        }
        
        // Calculate arena size based on player count
        const arenaSize = this.calculateArenaSize(this.players.length);
        this.canvas.width = arenaSize.width;
        this.canvas.height = arenaSize.height;
        
        this.gameRunning = true;
        this.gameStartTime = Date.now();
        document.getElementById('setupPanel').style.display = 'none';
        document.getElementById('gameContainer').style.display = 'block';
        
        // Reset player positions and health with increased initial speed
        this.players.forEach(player => {
            player.health = this.maxHealth;
            player.eliminated = false;
            player.x = Math.random() * (this.canvas.width - 2 * this.characterRadius) + this.characterRadius;
            player.y = Math.random() * (this.canvas.height - 2 * this.characterRadius) + this.characterRadius;
            player.vx = (Math.random() - 0.5) * 6;
            player.vy = (Math.random() - 0.5) * 6;
            player.speedBoostEndTime = 0;
        });
        
        this.healthBoosts = [];
        this.speedBoosts = [];
        this.poisonBoosts = [];
        
        // Draw immediately so players are visible
        this.draw();
        
        this.gameLoop();
    }
    
    resetGame() {
        this.gameRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.players = [];
        this.healthBoosts = [];
        this.speedBoosts = [];
        this.poisonBoosts = [];
        
        // Reset UI
        document.getElementById('setupPanel').style.display = 'flex';
        document.getElementById('gameContainer').style.display = 'none';
        document.getElementById('winnerModal').style.display = 'none';
        document.getElementById('playerList').innerHTML = '';
        document.getElementById('startGameBtn').disabled = true;
        document.getElementById('playerNameInput').value = '';
        document.getElementById('playerTextareaInput').value = '';
        
        // Reset player count display
        this.updatePlayerCount();
        
        // Reset canvas to base size for setup screen
        this.canvas.width = this.baseCanvasWidth;
        this.canvas.height = this.baseCanvasHeight;
        
        // Clear canvas and redraw grid
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawGrid();
    }
    
    restartWithSamePlayers() {
        this.gameRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Keep the same players, just reset their stats
        this.healthBoosts = [];
        this.speedBoosts = [];
        this.poisonBoosts = [];
        this.collisionParticles = [];
        
        // Hide winner modal
        document.getElementById('winnerModal').style.display = 'none';
        
        // Calculate arena size based on player count
        const arenaSize = this.calculateArenaSize(this.players.length);
        this.canvas.width = arenaSize.width;
        this.canvas.height = arenaSize.height;
        
        // Reset player positions and health with increased initial speed
        this.players.forEach(player => {
            player.health = this.maxHealth;
            player.eliminated = false;
            player.x = Math.random() * (this.canvas.width - 2 * this.characterRadius) + this.characterRadius;
            player.y = Math.random() * (this.canvas.height - 2 * this.characterRadius) + this.characterRadius;
            player.vx = (Math.random() - 0.5) * 6;
            player.vy = (Math.random() - 0.5) * 6;
            player.speedBoostEndTime = 0;
        });
        
        // Start game immediately
        this.gameRunning = true;
        this.gameStartTime = Date.now();
        
        // Draw immediately so players are visible
        this.draw();
        
        this.gameLoop();
    }
    
    gameLoop(currentTime) {
        if (!this.gameRunning) return;
        
        // Optimized FPS control for high performance
        if (currentTime - this.lastFrameTime < this.frameInterval) {
            this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
            return;
        }
        
        this.lastFrameTime = currentTime;
        
        // Update game state
        this.update();
        
        // Optimized drawing - always draw for smooth gameplay
        this.draw();
        
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update() {
        const currentTime = Date.now();
        
        // No start delay - game starts immediately
        const isInStartDelay = false;
        
        // Check game phase based on remaining players
        const activePlayers = this.players.filter(p => !p.eliminated);
        const remainingCount = activePlayers.length;
        const isFinalBattle = remainingCount === 2;
        const isThreePlayers = remainingCount === 3;
        const isFourPlayers = remainingCount === 4;
        const isFivePlayers = remainingCount === 5;
        const isEndGame = remainingCount >= 6;
        
        // Update player positions (only if not in start delay)
        this.players.forEach(player => {
            if (player.eliminated) return;
            
            // Don't move players during start delay
            if (isInStartDelay) return;
            
            // Check if speed boost is active
            let speedMultiplier = currentTime < player.speedBoostEndTime ? this.speedBoostMultiplier : 1;
            
            // Apply speed multipliers based on game phase
            if (isFinalBattle) {
                speedMultiplier *= this.finalBattleSpeedMultiplier; // 8x speed
            } else if (isThreePlayers) {
                speedMultiplier *= this.midGameSpeedMultiplier; // 7x speed
            } else if (isFourPlayers) {
                speedMultiplier *= this.fourPlayerSpeedMultiplier; // 6x speed
            } else if (isFivePlayers) {
                speedMultiplier *= this.fivePlayerSpeedMultiplier; // 4x speed
            } else if (isEndGame) {
                speedMultiplier *= this.endGameSpeedMultiplier; // 2.5x speed
            }
            
            // Move player
            player.x += player.vx * speedMultiplier;
            player.y += player.vy * speedMultiplier;
            
            // Bounce off walls
            if (player.x - this.characterRadius <= 0 || player.x + this.characterRadius >= this.canvas.width) {
                player.vx *= -1;
                player.x = Math.max(this.characterRadius, Math.min(this.canvas.width - this.characterRadius, player.x));
            }
            
            if (player.y - this.characterRadius <= 0 || player.y + this.characterRadius >= this.canvas.height) {
                player.vy *= -1;
                player.y = Math.max(this.characterRadius, Math.min(this.canvas.height - this.characterRadius, player.y));
            }
        });
        
        // Check collisions between players (only if not in start delay)
        if (!isInStartDelay) {
            const playersForCollision = this.players.filter(p => !p.eliminated);
            for (let i = 0; i < playersForCollision.length; i++) {
                for (let j = i + 1; j < playersForCollision.length; j++) {
                    const player1 = playersForCollision[i];
                    const player2 = playersForCollision[j];
                
                const dx = player2.x - player1.x;
                const dy = player2.y - player1.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.characterRadius * 2) {
                    // Collision detected - play sound
                    this.collisionSound();
                    
                    // Create collision particles
                    this.createCollisionParticles(player1.x, player1.y, player2.x, player2.y);
                    
                    // Damage both players
                    player1.health -= this.collisionDamage;
                    player2.health -= this.collisionDamage;
                    
                    // Bounce them apart
                    const angle = Math.atan2(dy, dx);
                    const force = 5;
                    
                    player1.vx = -Math.cos(angle) * force;
                    player1.vy = -Math.sin(angle) * force;
                    player2.vx = Math.cos(angle) * force;
                    player2.vy = Math.sin(angle) * force;
                    
                    // Check if players are eliminated
                    if (player1.health <= 0) {
                        player1.health = 0;
                        player1.eliminated = true;
                    }
                    if (player2.health <= 0) {
                        player2.health = 0;
                        player2.eliminated = true;
                    }
                }
            }
        }
        }
        
        // Spawn health boosts (faster in mid-game and final battle)
        let healthSpawnChance = this.healthBoostSpawnChance;
        if (isFinalBattle) {
            healthSpawnChance = this.finalBattleBoostSpawnChance;
        } else if (isThreePlayers || isFourPlayers) {
            healthSpawnChance = this.midGameBoostSpawnChance;
        }
        if (Math.random() < healthSpawnChance && this.healthBoosts.length < this.maxHealthBoosts) {
            this.spawnHealthBoost();
        }
        
        // Spawn speed boosts (faster in mid-game and final battle)
        let speedSpawnChance = this.speedBoostSpawnChance;
        if (isFinalBattle) {
            speedSpawnChance = this.finalBattleBoostSpawnChance;
        } else if (isThreePlayers || isFourPlayers) {
            speedSpawnChance = this.midGameBoostSpawnChance;
        }
        if (Math.random() < speedSpawnChance && this.speedBoosts.length < this.maxSpeedBoosts) {
            this.spawnSpeedBoost();
        }
        

        
        // Spawn poison boosts (increased chance when 5 or fewer players remain)
        let poisonSpawnChance = this.poisonBoostSpawnChance;
        if (remainingCount <= 5) {
            poisonSpawnChance = this.finalBattleBoostSpawnChance * 5.0; // 400% more than final battle
        } else if (isFinalBattle) {
            poisonSpawnChance = this.finalBattleBoostSpawnChance;
        } else if (isThreePlayers || isFourPlayers) {
            poisonSpawnChance = this.midGameBoostSpawnChance;
        }
        if (Math.random() < poisonSpawnChance && this.poisonBoosts.length < this.maxPoisonBoosts) {
            this.spawnPoisonBoost();
        }
        
        // Check health boost collisions
        this.healthBoosts.forEach((boost, index) => {
            this.players.forEach(player => {
                if (player.eliminated) return;
                
                const dx = boost.x - player.x;
                const dy = boost.y - player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.characterRadius + this.boostRadius) {
                    // Collect boost
                    player.health = Math.min(this.maxHealth, player.health + this.healthBoostHeal);
                    this.healthBoosts.splice(index, 1);
                    this.boostSound();
                }
            });
        });
        
        // Check speed boost collisions
        this.speedBoosts.forEach((boost, index) => {
            this.players.forEach(player => {
                if (player.eliminated) return;
                
                const dx = boost.x - player.x;
                const dy = boost.y - player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.characterRadius + this.boostRadius) {
                    // Apply speed boost
                    player.speedBoostEndTime = currentTime + this.speedBoostDuration;
                    this.speedBoosts.splice(index, 1);
                    this.boostSound();
                }
            });
        });
        

        
        // Check poison boost collisions
        this.poisonBoosts.forEach((boost, index) => {
            this.players.forEach(player => {
                if (player.eliminated) return;
                
                const dx = boost.x - player.x;
                const dy = boost.y - player.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.characterRadius + this.boostRadius) {
                    // Apply poison damage
                    player.health = Math.max(0, player.health - this.poisonDamage);
                    this.poisonBoosts.splice(index, 1);
                    this.collisionSound(); // Use collision sound for poison
                    
                    // Check if player is eliminated
                    if (player.health <= 0) {
                        player.health = 0;
                        player.eliminated = true;
                    }
                }
            });
        });
        
        // Update collision particles
        this.collisionParticles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life <= 0) {
                this.collisionParticles.splice(index, 1);
            }
        });
        
        // Update players remaining counter
        const playerCount = activePlayers.length;
        document.getElementById('playersRemaining').textContent = playerCount;
        
        // Check for game end
        if (playerCount <= 1) {
            this.endGame();
        }
    }
    
    spawnHealthBoost() {
        const margin = 30; // Border margin
        const boost = {
            x: Math.random() * (this.canvas.width - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            y: Math.random() * (this.canvas.height - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            pulse: 0,
            type: 'health'
        };
        this.healthBoosts.push(boost);
    }
    
    spawnSpeedBoost() {
        const margin = 30; // Border margin
        const boost = {
            x: Math.random() * (this.canvas.width - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            y: Math.random() * (this.canvas.height - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            pulse: 0,
            type: 'speed'
        };
        this.speedBoosts.push(boost);
    }
    

    
    spawnPoisonBoost() {
        const margin = 30; // Border margin
        const boost = {
            x: Math.random() * (this.canvas.width - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            y: Math.random() * (this.canvas.height - 2 * this.boostRadius - 2 * margin) + this.boostRadius + margin,
            pulse: 0,
            type: 'poison'
        };
        this.poisonBoosts.push(boost);
    }
    

    
    draw() {
        // Clear canvas with theme background
        const theme = this.themes[this.currentTheme];
        this.ctx.fillStyle = theme.backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid
        this.drawGrid();
        
        // Draw health boosts
        this.healthBoosts.forEach(boost => {
            this.drawBoost(boost, '#ff1744', '❤️');
        });
        
        // Draw speed boosts
        this.speedBoosts.forEach(boost => {
            this.drawBoost(boost, '#00ffff', '⚡');
        });
        

        
        // Draw poison boosts
        this.poisonBoosts.forEach(boost => {
            this.drawBoost(boost, '#00ff00', '☠️');
        });
        
        // Check if we're in final battle (2 players remaining)
        const activePlayers = this.players.filter(p => !p.eliminated);
        

        
        // Draw final battle warning if only 2 players remain
        if (activePlayers.length === 2) {
            this.drawFinalBattleWarning();
        }
        
        // Draw collision particles
        this.collisionParticles.forEach(particle => {
            this.ctx.fillStyle = particle.color + Math.floor((particle.life / 30) * 255).toString(16).padStart(2, '0');
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // Draw players
        this.players.forEach(player => {
            this.drawPlayer(player);
        });
    }
    
    drawGrid() {
        const theme = this.themes[this.currentTheme];
        const gridSize = 15;
        
        switch(theme.type) {
            case 'flowing':
                this.drawFlowingGrid(theme.gridColor, gridSize);
                break;
            case 'pulsing':
                this.drawPulsingGrid(theme.gridColor, gridSize);
                break;
            case 'meteor':
                this.drawMeteorBackground();
                break;
            case 'lava':
                this.drawLavaFlow(theme.gridColor, gridSize);
                break;
            case 'digital':
                this.drawDigitalWaves(theme.gridColor, gridSize);
                break;
            case 'lightning':
                this.drawLightningStorm(theme.gridColor, gridSize);
                break;
            case 'aurora':
                this.drawAuroraMode(theme.gridColor, gridSize);
                break;
            case 'energy':
                this.drawEnergySparks(theme.gridColor, gridSize);
                break;
            case 'fog':
                this.drawFogEffect(theme.gridColor, gridSize);
                break;
            default:
                this.drawFlowingGrid(theme.gridColor, gridSize);
        }
    }
    
    drawFlowingGrid(color, size) {
        const time = Date.now() * 0.001;
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        
        // Flowing grid lines
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x + Math.sin(time + x * 0.01) * 3, 0);
            this.ctx.lineTo(x + Math.sin(time + x * 0.01) * 3, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y + Math.cos(time + y * 0.01) * 3);
            this.ctx.lineTo(this.canvas.width, y + Math.cos(time + y * 0.01) * 3);
            this.ctx.stroke();
        }
    }
    
    drawPulsingGrid(color, size) {
        const time = Date.now() * 0.001;
        const pulse = Math.sin(time * 2) * 0.3 + 0.7;
        
        this.ctx.strokeStyle = color.replace('0.3', pulse.toString());
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    drawMeteorBackground() {
        // Space background
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Stars
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 50; i++) {
            const x = (Date.now() * 0.1 + i * 100) % this.canvas.width;
            const y = (i * 50) % this.canvas.height;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 1, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Meteors
        if (Math.random() < 0.02) {
            this.meteors.push({
                x: Math.random() * this.canvas.width,
                y: -20,
                vx: (Math.random() - 0.5) * 2,
                vy: Math.random() * 3 + 2,
                life: 100
            });
        }
        
        // Update and draw meteors
        this.meteors.forEach((meteor, index) => {
            meteor.x += meteor.vx;
            meteor.y += meteor.vy;
            meteor.life--;
            
            if (meteor.life > 0 && meteor.y < this.canvas.height) {
                this.ctx.strokeStyle = `rgba(255, 255, 255, ${meteor.life / 100})`;
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(meteor.x, meteor.y);
                this.ctx.lineTo(meteor.x - meteor.vx * 10, meteor.y - meteor.vy * 10);
                this.ctx.stroke();
            } else {
                this.meteors.splice(index, 1);
            }
        });
    }
    
    drawLavaFlow(color, size) {
        const time = Date.now() * 0.001;
        
        // Lava cracks
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 3;
        
        for (let i = 0; i < 5; i++) {
            const startX = Math.sin(time + i) * this.canvas.width * 0.3 + this.canvas.width * 0.5;
            const startY = this.canvas.height;
            const endX = startX + Math.sin(time * 2 + i) * 100;
            const endY = this.canvas.height * 0.3;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }
        
        // Lava particles
        if (Math.random() < 0.1) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: this.canvas.height,
                vx: (Math.random() - 0.5) * 2,
                vy: -Math.random() * 3 - 1,
                life: 50
            });
        }
        
        // Update and draw particles
        this.particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life > 0 && particle.y > 0) {
                this.ctx.fillStyle = `rgba(255, 23, 68, ${particle.life / 50})`;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                this.particles.splice(index, 1);
            }
        });
    }
    
    drawDigitalWaves(color, size) {
        const time = Date.now() * 0.001;
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        
        // Digital wave grid
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x + Math.sin(time + x * 0.02) * 10, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y + Math.cos(time + y * 0.02) * 10);
            this.ctx.stroke();
        }
    }
    
    drawLightningStorm(color, size) {
        const time = Date.now() * 0.001;
        
        // Lightning effect
        if (Math.random() < 0.01) {
            this.lightningBolts.push({
                x: Math.random() * this.canvas.width,
                y: 0,
                points: [],
                life: 30
            });
        }
        
        // Update and draw lightning
        this.lightningBolts.forEach((bolt, index) => {
            if (bolt.points.length === 0) {
                let x = bolt.x;
                let y = 0;
                bolt.points.push({x, y});
                
                while (y < this.canvas.height) {
                    x += (Math.random() - 0.5) * 50;
                    y += Math.random() * 20 + 10;
                    bolt.points.push({x, y});
                }
            }
            
            if (bolt.life > 0) {
                this.ctx.strokeStyle = `rgba(255, 255, 0, ${bolt.life / 30})`;
                this.ctx.lineWidth = 3;
                this.ctx.beginPath();
                this.ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
                
                for (let i = 1; i < bolt.points.length; i++) {
                    this.ctx.lineTo(bolt.points[i].x, bolt.points[i].y);
                }
                this.ctx.stroke();
                
                bolt.life--;
            } else {
                this.lightningBolts.splice(index, 1);
            }
        });
        
        // Normal grid
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.3;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    drawAuroraMode(color, size) {
        const time = Date.now() * 0.001;
        
        // Aurora effect
        for (let i = 0; i < 3; i++) {
            const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
            gradient.addColorStop(0, `rgba(0, 255, 0, ${0.1 + Math.sin(time + i) * 0.05})`);
            gradient.addColorStop(0.5, `rgba(147, 0, 211, ${0.1 + Math.sin(time + i + 1) * 0.05})`);
            gradient.addColorStop(1, `rgba(0, 255, 255, ${0.1 + Math.sin(time + i + 2) * 0.05})`);
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(
                Math.sin(time + i) * this.canvas.width * 0.3 + this.canvas.width * 0.5 - 100,
                0,
                200,
                this.canvas.height
            );
        }
        
        // Grid overlay
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.2;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    drawEnergySparks(color, size) {
        const time = Date.now() * 0.001;
        
        // Energy sparks
        if (Math.random() < 0.05) {
            this.energySparks.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 20
            });
        }
        
        // Update and draw sparks
        this.energySparks.forEach((spark, index) => {
            spark.x += spark.vx;
            spark.y += spark.vy;
            spark.life--;
            
            if (spark.life > 0) {
                this.ctx.fillStyle = `rgba(255, 107, 53, ${spark.life / 20})`;
                this.ctx.beginPath();
                this.ctx.arc(spark.x, spark.y, 3, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                this.energySparks.splice(index, 1);
            }
        });
        
        // Grid
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
    }
    
    drawFogEffect(color, size) {
        const time = Date.now() * 0.001;
        
        // Fog particles
        if (Math.random() < 0.1) {
            this.fogParticles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                life: 100
            });
        }
        
        // Update and draw fog
        this.fogParticles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life > 0) {
                this.ctx.fillStyle = `rgba(255, 255, 255, ${particle.life / 100 * 0.3})`;
                this.ctx.beginPath();
                this.ctx.arc(particle.x, particle.y, 20, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                this.fogParticles.splice(index, 1);
            }
        });
        
        // Grid
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.3;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    drawCyberpunkGrid(color, size) {
        // Neon binalar efekti
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        
        // Ana grid
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Bina siluetleri
        this.ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 30) {
            const height = Math.random() * 100 + 50;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.canvas.height);
            this.ctx.lineTo(x, this.canvas.height - height);
            this.ctx.stroke();
        }
    }
    
    drawSpaceBackground() {
        // Yıldızlı gökyüzü
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Yıldızlar
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            const size = Math.random() * 2 + 1;
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Nebula efekti
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, 300
        );
        gradient.addColorStop(0, 'rgba(147, 0, 211, 0.1)');
        gradient.addColorStop(1, 'transparent');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawVolcanoGrid(color, size) {
        // Lav çatlakları
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 3;
        
        // Ana grid yerine çatlaklar
        for (let i = 0; i < 8; i++) {
            const startX = Math.random() * this.canvas.width;
            const startY = Math.random() * this.canvas.height;
            const endX = startX + (Math.random() - 0.5) * 200;
            const endY = startY + (Math.random() - 0.5) * 200;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }
        
        // Parlayan noktalar
        this.ctx.fillStyle = '#ff1744';
        for (let i = 0; i < 20; i++) {
            const x = Math.random() * this.canvas.width;
            const y = Math.random() * this.canvas.height;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawTechCircuit(color, size) {
        // Devre kartı efekti
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        
        // Ana devre çizgileri
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Bağlantı noktaları
        this.ctx.fillStyle = color;
        for (let x = 0; x <= this.canvas.width; x += size) {
            for (let y = 0; y <= this.canvas.height; y += size) {
                this.ctx.beginPath();
                this.ctx.arc(x, y, 3, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }
    
    drawMatrixGrid(color, size) {
        // Matrix sayıları
        this.ctx.fillStyle = color;
        this.ctx.font = '12px monospace';
        
        for (let x = 0; x < this.canvas.width; x += 30) {
            for (let y = 0; y < this.canvas.height; y += 20) {
                const char = Math.random() > 0.5 ? '1' : '0';
                this.ctx.fillText(char, x, y);
            }
        }
        
        // Grid çizgileri
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.3;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        this.ctx.globalAlpha = 1;
    }
    
    drawFrozenGrid(color, size) {
        // Buz desenleri
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        
        // Ana grid
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Buz çatlakları
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const startX = Math.random() * this.canvas.width;
            const startY = Math.random() * this.canvas.height;
            const endX = startX + (Math.random() - 0.5) * 150;
            const endY = startY + (Math.random() - 0.5) * 150;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }
    }
    
    drawHologramGrid(color, size) {
        // Hologram dalgalanma efekti
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1;
        
        const time = Date.now() * 0.001;
        
        for (let x = 0; x <= this.canvas.width; x += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x + Math.sin(time + x * 0.01) * 5, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += size) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y + Math.cos(time + y * 0.01) * 5);
            this.ctx.stroke();
        }
    }
    
    drawPlayer(player) {
        if (player.eliminated) return;
        
        const currentTime = Date.now();
        const hasSpeedBoost = currentTime < player.speedBoostEndTime;
        
        // Draw outer glow effect with opacity
        const outerGlow = this.ctx.createRadialGradient(
            player.x, player.y, 0,
            player.x, player.y, this.characterRadius * 3
        );
        outerGlow.addColorStop(0, player.color + '40');
        outerGlow.addColorStop(0.5, player.color + '20');
        outerGlow.addColorStop(1, 'transparent');
        
        this.ctx.fillStyle = outerGlow;
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius * 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw inner glow effect
        const innerGlow = this.ctx.createRadialGradient(
            player.x, player.y, 0,
            player.x, player.y, this.characterRadius * 1.5
        );
        innerGlow.addColorStop(0, player.color + '60');
        innerGlow.addColorStop(1, 'transparent');
        
        this.ctx.fillStyle = innerGlow;
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius * 1.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw character circle with opacity
        this.ctx.fillStyle = player.color + 'CC'; // 80% opacity
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw inner circle for depth
        this.ctx.fillStyle = player.color + '99'; // 60% opacity
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius * 0.7, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw border (yellow if speed boosted)
        this.ctx.strokeStyle = hasSpeedBoost ? '#ffff00' : '#ffffff';
        this.ctx.lineWidth = hasSpeedBoost ? 4 : 3;
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Draw inner border for depth
        this.ctx.strokeStyle = hasSpeedBoost ? '#ffff00' : '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(player.x, player.y, this.characterRadius * 0.8, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Draw sword emoji inside the circle
        this.ctx.fillStyle = hasSpeedBoost ? '#ffff00' : '#ffffff';
        this.ctx.font = '16px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText('⚔️', player.x, player.y);
        this.ctx.shadowBlur = 0;
        
        // Draw health bar above player
        this.drawHealthBar(player);
        
        // Draw name below player
        this.ctx.fillStyle = hasSpeedBoost ? '#ffff00' : '#ffffff';
        this.ctx.font = 'bold 14px Orbitron';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 3;
        this.ctx.fillText(player.name, player.x, player.y + this.characterRadius + 20);
        this.ctx.shadowBlur = 0;
    }
    
    drawHealthBar(player) {
        const barWidth = 60;
        const barHeight = 8;
        const barX = player.x - barWidth / 2;
        const barY = player.y - this.characterRadius - 25;
        
        // Background with rounded corners effect
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health
        const healthPercent = player.health / this.maxHealth;
        const healthWidth = barWidth * healthPercent;
        
        let healthColor;
        if (healthPercent > 0.6) {
            healthColor = '#00ff88';
        } else if (healthPercent > 0.3) {
            healthColor = '#ff8c42';
        } else {
            healthColor = '#ff4757';
        }
        
        // Health bar with glow effect
        this.ctx.fillStyle = healthColor;
        this.ctx.fillRect(barX, barY, healthWidth, barHeight);
        
        // Add glow to health bar
        this.ctx.shadowColor = healthColor;
        this.ctx.shadowBlur = 5;
        this.ctx.fillRect(barX, barY, healthWidth, barHeight);
        this.ctx.shadowBlur = 0;
        
        // Border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // Health number with better styling
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 11px Orbitron';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText(Math.round(player.health), player.x, barY + barHeight / 2);
        this.ctx.shadowBlur = 0;
    }
    
    drawBoost(boost, color, emoji) {
        // Modern boost design with unique effects for each type
        
        if (emoji === '❤️') {
            this.drawHealthBoost(boost, color);
        } else if (emoji === '⚡') {
            this.drawSpeedBoost(boost, color);
        } else if (emoji === '☠️') {
            this.drawPoisonBoost(boost, color);
        }
    }
    
    drawHealthBoost(boost, color) {
        const time = Date.now() * 0.005;
        
        // Pulsing heart effect
        const pulse = Math.sin(time * 2) * 0.1 + 0.9;
        const pulseRadius = this.boostRadius * pulse;
        
        // Outer glow with heart shape
        this.ctx.fillStyle = color + '30';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, pulseRadius * 2.5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Inner glow
        this.ctx.fillStyle = color + '50';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, pulseRadius * 1.8, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Main heart-shaped boost
        const gradient = this.ctx.createRadialGradient(
            boost.x - pulseRadius * 0.3, boost.y - pulseRadius * 0.3, 0,
            boost.x, boost.y, pulseRadius
        );
        gradient.addColorStop(0, '#ff6b9d');
        gradient.addColorStop(0.5, color);
        gradient.addColorStop(1, '#ff1744');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, pulseRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Sparkle effect
        for (let i = 0; i < 3; i++) {
            const angle = time + (i * Math.PI * 2 / 3);
            const sparkleX = boost.x + Math.cos(angle) * pulseRadius * 0.8;
            const sparkleY = boost.y + Math.sin(angle) * pulseRadius * 0.8;
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Border with glow
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 8;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, pulseRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        // Heart emoji
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText('❤️', boost.x, boost.y);
        this.ctx.shadowBlur = 0;
    }
    
    drawSpeedBoost(boost, color) {
        const time = Date.now() * 0.01;
        
        // Lightning bolt effect
        const boltAngle = Math.sin(time) * 0.3;
        
        // Outer energy field
        this.ctx.fillStyle = color + '20';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius * 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Inner energy field
        this.ctx.fillStyle = color + '40';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius * 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Main boost with electric gradient
        const gradient = this.ctx.createRadialGradient(
            boost.x - this.boostRadius * 0.2, boost.y - this.boostRadius * 0.2, 0,
            boost.x, boost.y, this.boostRadius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.3, color);
        gradient.addColorStop(0.7, '#00ffff');
        gradient.addColorStop(1, '#0088ff');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Lightning bolt lines
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 5;
        
        for (let i = 0; i < 4; i++) {
            const angle = time + (i * Math.PI / 2);
            const startX = boost.x + Math.cos(angle) * this.boostRadius * 0.3;
            const startY = boost.y + Math.sin(angle) * this.boostRadius * 0.3;
            const endX = boost.x + Math.cos(angle + boltAngle) * this.boostRadius * 0.8;
            const endY = boost.y + Math.sin(angle + boltAngle) * this.boostRadius * 0.8;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }
        this.ctx.shadowBlur = 0;
        
        // Border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        
        // Energy emoji
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText('⚡', boost.x, boost.y);
        this.ctx.shadowBlur = 0;
    }
    

    
    drawPoisonBoost(boost, color) {
        const time = Date.now() * 0.008;
        
        // Toxic gas effect
        const gasPulse = Math.sin(time * 3) * 0.15 + 0.85;
        const gasRadius = this.boostRadius * gasPulse;
        
        // Outer toxic cloud
        this.ctx.fillStyle = color + '25';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, gasRadius * 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Inner toxic cloud
        this.ctx.fillStyle = color + '40';
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, gasRadius * 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Main poison boost with toxic gradient
        const gradient = this.ctx.createRadialGradient(
            boost.x - this.boostRadius * 0.2, boost.y - this.boostRadius * 0.2, 0,
            boost.x, boost.y, this.boostRadius
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.3, color);
        gradient.addColorStop(0.7, '#00ff00');
        gradient.addColorStop(1, '#006600');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Toxic gas bubbles
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.6;
        
        for (let i = 0; i < 4; i++) {
            const angle = time + (i * Math.PI / 2);
            const bubbleX = boost.x + Math.cos(angle) * this.boostRadius * 0.6;
            const bubbleY = boost.y + Math.sin(angle) * this.boostRadius * 0.6;
            const bubbleSize = 3 + Math.sin(time * 2 + i) * 2;
            
            this.ctx.beginPath();
            this.ctx.arc(bubbleX, bubbleY, bubbleSize, 0, Math.PI * 2);
            this.ctx.stroke();
        }
        this.ctx.globalAlpha = 1;
        
        // Border with toxic glow
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowColor = color;
        this.ctx.shadowBlur = 6;
        this.ctx.beginPath();
        this.ctx.arc(boost.x, boost.y, this.boostRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;
        
        // Poison emoji
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.shadowBlur = 2;
        this.ctx.fillText('☠️', boost.x, boost.y);
        this.ctx.shadowBlur = 0;
    }
    

    
    drawFinalBattleWarning() {
        const centerX = this.canvas.width / 2;
        const centerY = 50;
        
        // Calculate scale factor for proportional sizing
        const scaleFactor = this.scaleFactor || 1;
        const scaledWidth = 500 * scaleFactor;
        const scaledHeight = 50 * scaleFactor;
        const scaledFontSize = Math.max(12, 20 * scaleFactor);
        const scaledLineWidth = Math.max(1, 2 * scaleFactor);
        
        // Draw warning background with modern design
        this.ctx.fillStyle = 'rgba(255, 71, 87, 0.95)';
        this.ctx.fillRect(centerX - scaledWidth/2, centerY - scaledHeight/2, scaledWidth, scaledHeight);
        
        // Draw border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = scaledLineWidth;
        this.ctx.strokeRect(centerX - scaledWidth/2, centerY - scaledHeight/2, scaledWidth, scaledHeight);
        
        // Draw inner border for depth
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = Math.max(0.5, scaledLineWidth * 0.5);
        this.ctx.strokeRect(centerX - scaledWidth/2 + 2, centerY - scaledHeight/2 + 2, scaledWidth - 4, scaledHeight - 4);
        
        // Draw warning text
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = `bold ${scaledFontSize}px Orbitron`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('⚔️ FINAL BATTLE! ⚔️', centerX, centerY);
        
        // Draw glow effect
        this.ctx.shadowColor = '#ff4757';
        this.ctx.shadowBlur = 15 * scaleFactor;
        this.ctx.fillText('⚔️ FINAL BATTLE! ⚔️', centerX, centerY);
        this.ctx.shadowBlur = 0;
    }
    
    endGame() {
        this.gameRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        const activePlayers = this.players.filter(p => !p.eliminated);
        
        if (activePlayers.length === 1) {
            // Single winner
            const winner = activePlayers[0];
            
            // Play winner sound
            this.winnerSound();
            
            // Show winner on screen
            document.getElementById('winnerName').textContent = winner.name;
            document.getElementById('winnerModal').style.display = 'flex';
            
            // Draw winner celebration on canvas
            this.drawWinnerCelebration(winner);
        } else if (activePlayers.length === 0) {
            // Draw - no players left
            this.showDrawResult();
        }
    }
    
    showDrawResult() {
        // Show draw modal
        document.getElementById('winnerName').textContent = 'DRAW!';
        document.getElementById('winnerModal').style.display = 'flex';
        
        // Draw celebration on canvas
        this.drawDrawCelebration();
    }
    
    drawDrawCelebration() {
        // Draw draw celebration in center
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Draw celebration particles
        for (let i = 0; i < 50; i++) {
            const angle = (i / 50) * Math.PI * 2;
            const radius = 100 + Math.random() * 50;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            this.ctx.fillStyle = this.neonColors[Math.floor(Math.random() * this.neonColors.length)];
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Draw draw text
        this.ctx.fillStyle = '#ffff00';
        this.ctx.font = 'bold 48px Orbitron';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`⚔️ DRAW! ⚔️`, centerX, centerY);
        
        // Draw glow effect
        this.ctx.shadowColor = '#ffff00';
        this.ctx.shadowBlur = 20;
        this.ctx.fillText(`⚔️ DRAW! ⚔️`, centerX, centerY);
        this.ctx.shadowBlur = 0;
    }
    
    changeTheme(themeName) {
        if (this.themes[themeName]) {
            this.currentTheme = themeName;
            const theme = this.themes[themeName];
            
            // Update canvas border
            this.canvas.style.borderColor = theme.borderColor;
            
            // Redraw if game is running
            if (this.gameRunning) {
                this.draw();
            }
        }
    }
    
    drawWinnerCelebration(winner) {
        // Draw winner in center with special effects
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Draw celebration particles
        for (let i = 0; i < 50; i++) {
            const angle = (i / 50) * Math.PI * 2;
            const radius = 100 + Math.random() * 50;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            this.ctx.fillStyle = this.neonColors[Math.floor(Math.random() * this.neonColors.length)];
            this.ctx.beginPath();
            this.ctx.arc(x, y, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Draw winner text
        this.ctx.fillStyle = '#00ff88';
        this.ctx.font = 'bold 48px Orbitron';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`🏆 ${winner.name} WINS! 🏆`, centerX, centerY);
        
        // Draw glow effect
        this.ctx.shadowColor = '#00ff88';
        this.ctx.shadowBlur = 20;
        this.ctx.fillText(`🏆 ${winner.name} WINS! 🏆`, centerX, centerY);
        this.ctx.shadowBlur = 0;
    }
}

// Initialize game when page loads
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new ArenaBattleGame();
});
