/**
 * SVG Battle Arena View with animations
 * @module BattleView
 */

/**
 * Creates and manages the battle visualization
 * @param {Object} charA - First character
 * @param {Object} charB - Second character
 * @param {Array} events - Battle events from engine
 * @param {number} totalTurns - Total battle turns
 * @returns {Promise} Resolves with winner ID when battle ends
 */
export function createBattleView(charA, charB, events, totalTurns) {
  return new Promise((resolve) => {
    const battleRoot = document.getElementById('battle-root');
    const battleLog = document.getElementById('battle-log');
    
    // Clear previous content
    battleRoot.innerHTML = '';
    battleLog.innerHTML = '';
    
    // Calculate timing
    const msPerTurn = Math.max(10000 / totalTurns, 500); // Minimum 500ms per turn
    const totalDuration = msPerTurn * totalTurns;
    
    // Create SVG arena
    const svg = createSVGArena();
    battleRoot.appendChild(svg);
    
    // Create character sprites
    const spriteA = createCharacterSprite(charA, 'left');
    const spriteB = createCharacterSprite(charB, 'right');
    const progressA = createProgressBar(charA, 'left');
    const progressB = createProgressBar(charB, 'right');
    
    svg.appendChild(spriteA);
    svg.appendChild(spriteB);
    svg.appendChild(progressA);
    svg.appendChild(progressB);
    
    // Initial entrance animation
    animateEntrance(spriteA, spriteB);
    
    // Process events with timing
    let currentTime = 1000; // Start after entrance
    
    events.forEach((event, index) => {
      setTimeout(() => {
        processEvent(event, svg, spriteA, spriteB, progressA, progressB, charA, charB);
        addLogEntry(event, battleLog);
        
        // Resolve when battle ends
        if (event.type === 'end') {
          setTimeout(() => {
            resolve(event.winner);
          }, 1000);
        }
      }, currentTime);
      
      currentTime += msPerTurn;
    });
  });
}

/**
 * Creates the main SVG battlefield
 * @returns {SVGElement} SVG element
 */
function createSVGArena() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '400');
  svg.setAttribute('viewBox', '0 0 800 400');
  svg.classList.add('bg-gradient-to-b', 'from-purple-900', 'to-red-900', 'rounded-lg');
  
  // Background pattern
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  const pattern = document.createElementNS('http://www.w3.org/2000/svg', 'pattern');
  pattern.setAttribute('id', 'battleground');
  pattern.setAttribute('width', '50');
  pattern.setAttribute('height', '50');
  pattern.setAttribute('patternUnits', 'userSpaceOnUse');
  
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', '25');
  circle.setAttribute('cy', '25');
  circle.setAttribute('r', '2');
  circle.setAttribute('fill', 'rgba(255,255,255,0.1)');
  
  pattern.appendChild(circle);
  defs.appendChild(pattern);
  svg.appendChild(defs);
  
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('width', '100%');
  bg.setAttribute('height', '100%');
  bg.setAttribute('fill', 'url(#battleground)');
  svg.appendChild(bg);
  
  return svg;
}

/**
 * Creates character sprite representation
 * @param {Object} character - Character data
 * @param {string} side - 'left' or 'right'
 * @returns {SVGElement} Character sprite group
 */
function createCharacterSprite(character, side) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('id', `sprite-${character.id}`);
  
  const x = side === 'left' ? 150 : 650;
  const y = 200;
  
  // Character circle (placeholder for image)
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('cx', x);
  circle.setAttribute('cy', y);
  circle.setAttribute('r', '50');
  circle.setAttribute('fill', side === 'left' ? '#3B82F6' : '#EF4444');
  circle.setAttribute('stroke', '#FFC107');
  circle.setAttribute('stroke-width', '3');
  
  // Character name
  const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  text.setAttribute('x', x);
  text.setAttribute('y', y + 80);
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('fill', 'white');
  text.setAttribute('font-size', '16');
  text.setAttribute('font-weight', 'bold');
  text.textContent = character.name;
  
  group.appendChild(circle);
  group.appendChild(text);
  
  return group;
}

/**
 * Creates HP progress bar
 * @param {Object} character - Character data
 * @param {string} side - 'left' or 'right'
 * @returns {SVGElement} Progress bar group
 */
function createProgressBar(character, side) {
  const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  group.setAttribute('id', `progress-${character.id}`);
  
  const x = side === 'left' ? 50 : 550;
  const y = 350;
  const width = 200;
  const height = 20;
  
  // Background
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bg.setAttribute('x', x);
  bg.setAttribute('y', y);
  bg.setAttribute('width', width);
  bg.setAttribute('height', height);
  bg.setAttribute('fill', 'rgba(0,0,0,0.5)');
  bg.setAttribute('stroke', 'white');
  bg.setAttribute('stroke-width', '2');
  
  // HP bar
  const hpBar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  hpBar.setAttribute('x', x);
  hpBar.setAttribute('y', y);
  hpBar.setAttribute('width', width);
  hpBar.setAttribute('height', height);
  hpBar.setAttribute('fill', '#10B981');
  hpBar.setAttribute('id', `hp-${character.id}`);
  
  // HP text
  const hpText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  hpText.setAttribute('x', x + width / 2);
  hpText.setAttribute('y', y + height / 2 + 5);
  hpText.setAttribute('text-anchor', 'middle');
  hpText.setAttribute('fill', 'white');
  hpText.setAttribute('font-size', '12');
  hpText.setAttribute('font-weight', 'bold');
  hpText.textContent = `${character.hp || 100 + character.stats.defense}/${100 + character.stats.defense}`;
  hpText.setAttribute('id', `hp-text-${character.id}`);
  
  group.appendChild(bg);
  group.appendChild(hpBar);
  group.appendChild(hpText);
  
  return group;
}

/**
 * Animates character entrance
 * @param {SVGElement} spriteA - First character sprite
 * @param {SVGElement} spriteB - Second character sprite
 */
function animateEntrance(spriteA, spriteB) {
  // Bounce entrance using CSS animation
  spriteA.classList.add('animate-bounce');
  spriteB.classList.add('animate-bounce');
  
  setTimeout(() => {
    spriteA.classList.remove('animate-bounce');
    spriteB.classList.remove('animate-bounce');
  }, 1000);
}

/**
 * Processes battle events with appropriate animations
 * @param {Object} event - Battle event
 * @param {SVGElement} svg - SVG arena
 * @param {SVGElement} spriteA - First character sprite
 * @param {SVGElement} spriteB - Second character sprite
 * @param {SVGElement} progressA - First character progress bar
 * @param {SVGElement} progressB - Second character progress bar
 * @param {Object} charA - First character data
 * @param {Object} charB - Second character data
 */
function processEvent(event, svg, spriteA, spriteB, progressA, progressB, charA, charB) {
  const attackerSprite = event.attacker === charA.name ? spriteA : spriteB;
  const defenderSprite = event.attacker === charA.name ? spriteB : spriteA;
  
  switch (event.type) {
    case 'attack':
      animateAttack(svg, attackerSprite, defenderSprite);
      updateHP(event, progressA, progressB, charA, charB);
      break;
      
    case 'crit':
      animateCrit(svg, attackerSprite, defenderSprite);
      updateHP(event, progressA, progressB, charA, charB);
      break;
      
    case 'ability':
      animateAbility(svg, attackerSprite, defenderSprite, event.ability);
      updateHP(event, progressA, progressB, charA, charB);
      break;
      
    case 'ko':
      animateKO(svg, attackerSprite, defenderSprite);
      break;
  }
}

/**
 * Animates basic attack with slash line
 * @param {SVGElement} svg - SVG arena
 * @param {SVGElement} attacker - Attacker sprite
 * @param {SVGElement} defender - Defender sprite
 */
function animateAttack(svg, attacker, defender) {
  const attackerPos = getElementPosition(attacker);
  const defenderPos = getElementPosition(defender);
  
  // Create slash line
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', attackerPos.x);
  line.setAttribute('y1', attackerPos.y);
  line.setAttribute('x2', defenderPos.x);
  line.setAttribute('y2', defenderPos.y);
  line.setAttribute('stroke', '#FFC107');
  line.setAttribute('stroke-width', '4');
  line.setAttribute('opacity', '0');
  
  svg.appendChild(line);
  
  // Animate slash
  if (typeof anime !== 'undefined') {
    anime({
      targets: line,
      opacity: [0, 1, 0],
      duration: 300,
      easing: 'easeInOutQuad',
      complete: () => svg.removeChild(line)
    });
  }
}

/**
 * Animates critical hit with camera shake and red flash
 * @param {SVGElement} svg - SVG arena
 * @param {SVGElement} attacker - Attacker sprite
 * @param {SVGElement} defender - Defender sprite
 */
function animateCrit(svg, attacker, defender) {
  // Camera shake with GSAP
  if (typeof gsap !== 'undefined') {
    gsap.fromTo(svg, 
      { x: 0, y: 0 },
      { x: '+=10', y: '+=5', duration: 0.1, repeat: 5, yoyo: true, ease: 'power2.inOut' }
    );
  }
  
  // Red flash overlay
  const flash = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  flash.setAttribute('width', '100%');
  flash.setAttribute('height', '100%');
  flash.setAttribute('fill', 'red');
  flash.setAttribute('opacity', '0');
  
  svg.appendChild(flash);
  
  if (typeof anime !== 'undefined') {
    anime({
      targets: flash,
      opacity: [0, 0.6, 0],
      duration: 400,
      easing: 'easeInOutQuad',
      complete: () => svg.removeChild(flash)
    });
  }
  
  // Also do the slash animation
  animateAttack(svg, attacker, defender);
}

/**
 * Animates ability usage with kanji splash
 * @param {SVGElement} svg - SVG arena
 * @param {SVGElement} attacker - Attacker sprite
 * @param {SVGElement} defender - Defender sprite
 * @param {string} abilityName - Name of the ability
 */
function animateAbility(svg, attacker, defender, abilityName) {
  // Kanji splash effect
  const kanji = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  kanji.setAttribute('x', '400');
  kanji.setAttribute('y', '200');
  kanji.setAttribute('text-anchor', 'middle');
  kanji.setAttribute('fill', '#FFD700');
  kanji.setAttribute('font-size', '60');
  kanji.setAttribute('font-weight', 'bold');
  kanji.textContent = '術'; // Jutsu kanji
  kanji.setAttribute('opacity', '0');
  
  svg.appendChild(kanji);
  
  if (typeof anime !== 'undefined') {
    anime({
      targets: kanji,
      opacity: [0, 1, 0],
      scale: [0.5, 1.5, 0.5],
      duration: 1000,
      easing: 'easeInOutQuad',
      complete: () => svg.removeChild(kanji)
    });
  }
  
  // Radial gradient background
  const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  gradient.setAttribute('cx', '400');
  gradient.setAttribute('cy', '200');
  gradient.setAttribute('r', '0');
  gradient.setAttribute('fill', 'rgba(255, 215, 0, 0.3)');
  
  svg.appendChild(gradient);
  
  if (typeof anime !== 'undefined') {
    anime({
      targets: gradient,
      r: [0, 150, 0],
      duration: 1000,
      easing: 'easeInOutQuad',
      complete: () => svg.removeChild(gradient)
    });
  }
}

/**
 * Animates KO with loser fading and winner scaling
 * @param {SVGElement} svg - SVG arena
 * @param {SVGElement} winner - Winner sprite
 * @param {SVGElement} loser - Loser sprite
 */
function animateKO(svg, winner, loser) {
  if (typeof anime !== 'undefined') {
    // Loser fades and flips
    anime({
      targets: loser,
      opacity: [1, 0.3],
      rotateY: '180deg',
      duration: 800,
      easing: 'easeInOutQuad'
    });
    
    // Winner scales up
    anime({
      targets: winner,
      scale: [1, 1.2],
      duration: 600,
      easing: 'easeInOutQuad'
    });
  }
}

/**
 * Updates HP display
 * @param {Object} event - Battle event
 * @param {SVGElement} progressA - First character progress
 * @param {SVGElement} progressB - Second character progress
 * @param {Object} charA - First character data
 * @param {Object} charB - Second character data
 */
function updateHP(event, progressA, progressB, charA, charB) {
  const isCharA = event.defender === charA.name;
  const targetProgress = isCharA ? progressA : progressB;
  const targetChar = isCharA ? charA : charB;
  
  // Calculate new HP
  const maxHP = 100 + targetChar.stats.defense;
  let currentHP = maxHP;
  
  // This is a simplified HP calculation - in a real implementation,
  // you'd track HP throughout the battle
  if (event.damage) {
    currentHP = Math.max(0, currentHP - event.damage);
  }
  
  const hpPercentage = currentHP / maxHP;
  const hpBar = targetProgress.querySelector(`#hp-${targetChar.id}`);
  const hpText = targetProgress.querySelector(`#hp-text-${targetChar.id}`);
  
  if (hpBar && hpText) {
    const newWidth = 200 * hpPercentage;
    hpBar.setAttribute('width', newWidth);
    hpText.textContent = `${currentHP}/${maxHP}`;
    
    // Change color based on HP percentage
    if (hpPercentage < 0.3) {
      hpBar.setAttribute('fill', '#EF4444');
    } else if (hpPercentage < 0.6) {
      hpBar.setAttribute('fill', '#F59E0B');
    }
  }
}

/**
 * Adds entry to battle log
 * @param {Object} event - Battle event
 * @param {HTMLElement} battleLog - Battle log container
 */
function addLogEntry(event, battleLog) {
  const entry = document.createElement('div');
  entry.className = 'log-entry p-2 mb-1 bg-gray-800 rounded text-sm';
  
  let message = '';
  switch (event.type) {
    case 'attack':
      message = `${event.attacker} attacks ${event.defender} for ${event.damage} damage!`;
      break;
    case 'crit':
      message = `${event.attacker} lands a critical hit on ${event.defender} for ${event.damage} damage!`;
      break;
    case 'ability':
      message = `${event.attacker} uses ${event.ability} on ${event.defender} for ${event.damage} damage!`;
      break;
    case 'ko':
      message = `${event.loser} has been defeated! ${event.winner} wins!`;
      break;
    case 'end':
      message = `🏆 ${event.winner} is victorious!`;
      break;
  }
  
  entry.textContent = message;
  battleLog.appendChild(entry);
  
  // Auto-scroll to bottom
  battleLog.scrollTop = battleLog.scrollHeight;
}

/**
 * Gets element position for animations
 * @param {SVGElement} element - SVG element
 * @returns {Object} Position coordinates
 */
function getElementPosition(element) {
  const circle = element.querySelector('circle');
  return {
    x: parseInt(circle.getAttribute('cx')),
    y: parseInt(circle.getAttribute('cy'))
  };
}