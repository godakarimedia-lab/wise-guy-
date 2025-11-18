const canvas = document.getElementById('moba-map');
const ctx = canvas.getContext('2d');

// --- GAME STATE ---
const gameState = {
    // Goal is now Cash: $100,000
    influencePoints: {
        blue: 0,
        red: 0,
        target: 100000 // Winning Score in Cash
    },
    zones: [
        // Objectives are now high-value "Scores"
        { id: 'lufthansa', x: 200, y: 100, size: 40, owner: 'neutral', cashRate: 500 }, // Cash per sec/tick
        { id: 'nightclub', x: 400, y: 300, size: 60, owner: 'neutral', cashRate: 800 },
        { id: 'garment', x: 600, y: 500, size: 40, owner: 'neutral', cashRate: 500 },
    ],
    winCheckInterval: 2, 
    heroes: {
        // --- GOODFELLAS CHARACTERS ---
        'Henry Hill': { q: "The Stool Pigeon", w: "Witness Protection", e: "Juice Boost", r_ultimate: "The Testimony" },
        'Jimmy Conway': { q: "The Disarming Look", w: "The Irish Handshake", e: "Big Score", r_ultimate: "The Good Time" },
        'Tommy DeVito': { q: "The Temper", w: "Funny How?", e: "Gunfire", r_ultimate: "The Cemetery" },
    }
};

// --- PLAYER STATE (CURRENT HERO) ---
let player = {
    name: 'Henry Hill', // Current selected hero
    x: 100,
    y: 500,
    level: 1,
    xp: 0,
    cash: 500,
    
    // RESOURCE NAMES UPDATED: Willpower -> Juice, Heat -> Paranoia
    willpower: 100, // Now called JUICE
    maxWillpower: 100,
    heat: 0,        // Now called PARANOIA
    maxHeat: 100,
    
    // Status Flags
    isRaging: false,
    rageDuration: 10, 
    rageTimer: 0,
    isGuarding: false,
    
    color: '#3498db' // Blue team
};


// --- RESOURCE AND ULTIMATE MECHANICS ---
// Functions like updateResources, activateRage, deactivateRage remain the same internally,
// but they control JUICE (willpower) and PARANOIA (heat).

function updateResources(delta) {
    // 1. Juice Regeneration
    if (player.willpower < player.maxWillpower) {
        player.willpower += 3 * delta; 
        if (player.willpower > player.maxWillpower) {
            player.willpower = player.maxWillpower;
        }
    }
    
    // 2. Paranoia Timer (Ultimate)
    if (player.isRaging) {
        player.rageTimer -= delta;
        if (player.rageTimer <= 0) {
            deactivateRage();
        }
    }

    // 3. Check if Rage is ready
    if (player.heat >= player.maxHeat) {
        document.getElementById('rage-button').classList.add('ready');
        document.getElementById('rage-button').disabled = false;
    } else {
        document.getElementById('rage-button').classList.remove('ready');
        if (!player.isRaging) document.getElementById('rage-button').disabled = true;
    }
    
    // Update the UI bars
    document.getElementById('willpower-bar').style.width = `${(player.willpower / player.maxWillpower) * 100}%`;
    document.getElementById('heat-bar').style.width = `${(player.heat / player.maxHeat) * 100}%`;
    document.getElementById('cash').textContent = `$${player.cash}`;
    document.getElementById('level').textContent = player.level;
}

function activateRage() {
    if (player.heat >= player.maxHeat && !player.isRaging) {
        player.isRaging = true;
        player.heat = 0;
        player.rageTimer = player.rageDuration;
        canvas.classList.add('raging');
        document.getElementById('ability-r').disabled = false; // Unlock THE LIFE
        console.log("🔥 THE WISEGUY'S TAKE ACTIVATED! THE LIFE UNLOCKED!");
        document.getElementById('rage-button').disabled = true;
    }
}

function deactivateRage() {
    player.isRaging = false;
    canvas.classList.remove('raging');
    document.getElementById('ability-r').disabled = true;
    console.log("The Wiseguy's Take has worn off.");
}

function gainHeat(amount) {
    player.heat += amount;
    if (player.heat > player.maxHeat) player.heat = player.maxHeat;
}

function gainCash(amount) {
    player.cash += amount;
}

function useAbility(abilityKey) {
    const cost = 25; 

    if (abilityKey === 'Q' && player.willpower >= cost) {
        player.willpower -= cost;
        gainHeat(10); // Gain Paranoia upon using an ability
        console.log("Using a Jab (Q).");
    } else if (abilityKey === 'R' && player.isRaging) {
        console.log("💥 THE LIFE ULTIMATE ACTIVATED!");
        deactivateRage(); 
    } else {
        console.log("Not enough Juice or ability is locked.");
    }
}

// --- OBJECTIVE AND WIN CONDITION (The Score) ---

function updateScoreboard() {
    // Score is now tracked as cash/score
    document.getElementById('blue-score').textContent = `Blue Crew Score: $${Math.floor(gameState.influencePoints.blue).toLocaleString()}`;
    document.getElementById('red-score').textContent = `Red Crew Score: $${Math.floor(gameState.influencePoints.red).toLocaleString()}`;
}

function checkWinCondition() {
    if (gameState.influencePoints.blue >= gameState.influencePoints.target) {
        alert("BLUE CREW WINS! That's The Wiseguy's Take!");
    } else if (gameState.influencePoints.red >= gameState.influencePoints.target) {
        alert("RED CREW WINS! The streets run red!");
    }
}

function updateZones(delta) {
    // Objectives now grant CASH (The Score) directly
    gameState.zones.forEach(zone => {
        // Hard-coded ownership for testing Henry Hill's side
        if (zone.id === 'nightclub') {
            zone.owner = 'blue'; 
        }
        
        if (zone.owner === 'blue') {
            gameState.influencePoints.blue += zone.cashRate * delta;
        } else if (zone.owner === 'red') {
            gameState.influencePoints.red += zone.cashRate * delta;
        }
        
        gameState.influencePoints.blue = Math.min(gameState.influencePoints.blue, gameState.influencePoints.target);
        gameState.influencePoints.red = Math.min(gameState.influencePoints.red, gameState.influencePoints.target);
    });

    updateScoreboard();
}

// --- DRAWING AND GAME LOOP (Code remains the same) ---

function drawPlayer() {
    // (This remains the same until sprite sheets are added)
    ctx.fillStyle = player.isGuarding ? 'yellow' : player.color;
    ctx.beginPath();
    ctx.arc(player.x, player.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText(`Lvl ${player.level}`, player.x, player.y - 20);
}

function drawZones() {
    gameState.zones.forEach(zone => {
        ctx.fillStyle = zone.owner === 'blue' ? 'rgba(52, 152, 219, 0.5)' : 
                        zone.owner === 'red' ? 'rgba(231, 76, 60, 0.5)' : 
                        'rgba(149, 165, 166, 0.5)';
        
        ctx.beginPath();
        ctx.arc(zone.x, zone.y, zone.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        ctx.fillText(zone.id.toUpperCase(), zone.x, zone.y);
    });
}

function gameLoop() {
    const now = Date.now();
    const delta = (now - (gameLoop.lastTime || now)) / 1000;
    gameLoop.lastTime = now;
    
    // 1. Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 2. Draw map elements
    ctx.strokeStyle = 'gray';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 100); ctx.lineTo(800, 100); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(800, 500); ctx.stroke();

    // 3. Draw the Objective Zones
    drawZones();
    
    // 4. Update Resources (Juice/Paranoia)
    updateResources(delta);
    
    // 5. Calculate Zone Control and The Score
    updateZones(delta);
    
    // 6. Win Condition Check
    if (Date.now() - (gameLoop.lastWinCheck || 0) > gameState.winCheckInterval * 1000) {
        checkWinCondition();
        gameLoop.lastWinCheck = Date.now();
    }
    
    // 7. Draw the Player
    drawPlayer();

    // 8. Loop the game
    requestAnimationFrame(gameLoop);
}


// --- USER INPUT (Movement and The Fix/Guard) ---
window.addEventListener('keydown', (e) => {
    const step = 10;
    // Movement
    if (e.key === 'ArrowRight') player.x += step;
    if (e.key === 'ArrowLeft') player.x -= step;
    if (e.key === 'ArrowUp') player.y -= step;
    if (e.key === 'ArrowDown') player.y += step;
    
    // THE FIX (Guard)
    if (e.key.toUpperCase() === 'G' && !player.isGuarding) {
        player.isGuarding = true;
        console.log("The Fix activated! Reduced incoming damage.");
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key.toUpperCase() === 'G') {
        player.isGuarding = false;
        console.log("Guard relaxed.");
    }
});


// Start the game
gameLoop.lastTime = Date.now();
gameLoop.lastWinCheck = Date.now();
gameLoop();
