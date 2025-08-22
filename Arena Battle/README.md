# Arena Battle - Neon Cyber Arena

A modern, dark-themed arena battle game with glowing orange & neon accents. Players control characters that automatically move around the arena, colliding with each other and competing to be the last one standing.

## Features

- **Player Management**: Add as many players as you want with custom names
- **Automatic Movement**: Characters move automatically with realistic physics
- **Collision System**: Characters lose health when they collide with each other
- **Health System**: Each character has a visible health bar and health number
- **Health Boosts**: Glowing red heart orbs (❤️) randomly spawn to restore health
- **Speed Boosts**: Glowing yellow orbs (⚡) randomly spawn to increase movement speed
- **Elimination**: Characters are eliminated when their health reaches zero
- **Winner Declaration**: The last remaining character is declared the winner
- **Modern UI**: Dark theme with glowing orange neon effects and cyberpunk styling

## How to Play

1. **Setup Phase**:
   - Enter player names in the input field
   - Click "Add Player" or press Enter to add players
   - You can remove players by clicking the "×" button on their tag
   - You need at least 2 players to start the game

2. **Battle Phase**:
   - Click "Start Battle" to begin the arena fight
   - Characters will automatically move around the arena
   - When characters collide, both lose health (with sound effects!)
   - Collect red heart boosts (❤️) to restore health
   - Collect yellow speed boosts (⚡) to move faster for 5 seconds
   - Final battle: Last 2 players move 2x faster!
   - Arena size adjusts automatically based on player count
   - The last character standing wins!

3. **Game End**:
   - Winner celebration with sound effects and particles
   - Winner name displayed on both canvas and modal
   - Click "Play Again" to start a new game

## Visual Features

- **Dark Cyberpunk Theme**: Dark background with glowing orange grid
- **Neon Character Colors**: Each player gets a unique neon color (green, blue, pink, orange, purple, cyan, yellow, red)
- **Glowing Effects**: Characters have glowing auras and smooth animations
- **Health Bars**: Color-coded health bars (green = high, orange = medium, red = low)
- **Animated Boosts**: Pulsing red heart orbs (❤️) and yellow speed orbs (⚡)
- **Sword Warriors**: Each character has a sword emoji (⚔️) above them
- **Final Battle**: Special speed boost when only 2 players remain
- **Sound Effects**: Collision sounds and winner celebration music
- **Dynamic Arena**: Arena size adjusts based on number of players
- **Responsive Design**: Works on desktop and mobile devices

## Technical Details

- Built with HTML5 Canvas and vanilla JavaScript
- Smooth 60fps animations using requestAnimationFrame
- Realistic physics with bouncing and collision detection
- Modern CSS with gradients, animations, and glow effects
- Orbitron font for futuristic typography

## File Structure

- `index.html` - Main HTML structure
- `styles.css` - Modern dark theme with neon effects
- `game.js` - Complete game logic and mechanics
- `README.md` - This file

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- CSS3 animations and gradients
- ES6 JavaScript features

## Getting Started

1. Open `index.html` in a web browser
2. Add player names and start the battle!
3. No installation or dependencies required

Enjoy the neon cyber arena battle! 🏆
