// Utility Functions: Throttle & Debounce
/**
 * Throttle function - limits function calls to once per interval
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time interval in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Debounce function - delays function execution until after wait ms
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}


// DOM Elements


const loadingOverlay = document.getElementById('loading-overlay');
const hudWidth = document.getElementById('hud-width');
const hudHeight = document.getElementById('hud-height');
const hudDevice = document.getElementById('hud-device');
const progressBar = document.getElementById('progress-bar');
const bossBanner = document.getElementById('boss-banner');
const levels = document.querySelectorAll('.level');


// Load Event - Fade out loading overlay


window.addEventListener('load', () => {
    // Small delay to ensure smooth transition
    setTimeout(() => {
        loadingOverlay.classList.add('fade-out');
        
        // Remove from DOM after transition completes
        setTimeout(() => {
            loadingOverlay.style.display = 'none';
        }, 800);
    }, 1000); // Show loading for 1 second
    
    // Initialize HUD on load
    updateHUD();
    
    // Initialize scroll position
    handleScroll();
});


// Resize Event with Debounce - Update HUD


function updateHUD() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    // Update width and height display
    hudWidth.textContent = width;
    hudHeight.textContent = height;
    
    // Determine device type based on width
    let deviceType;
    if (width < 768) {
        deviceType = 'Mobile';
    } else if (width < 1024) {
        deviceType = 'Tablet';
    } else {
        deviceType = 'Desktop';
    }
    hudDevice.textContent = deviceType;
    
    // Log for debugging
    console.log(`HUD Updated: ${width}x${height} (${deviceType})`);
}

// Debounce resize handler (150ms delay)
const debouncedResizeHandler = debounce(updateHUD, 150);

// Add resize event listener
window.addEventListener('resize', debouncedResizeHandler);


// Scroll Event with Throttle - Progress & Unlocks


// Configuration
const BOSS_TRIGGER_PERCENT = 70; // 70% scroll triggers boss warning

/**
 * Handle scroll events - update progress, unlock sections, show boss
 */
function handleScroll() {
    // Calculate scroll progress
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
    
    // Update progress bar
    progressBar.style.width = scrollPercent + '%';
    
    // Check if boss should be shown (70% scroll)
    if (scrollPercent >= BOSS_TRIGGER_PERCENT) {
        bossBanner.classList.remove('hidden');
    } else {
        bossBanner.classList.add('hidden');
    }
    
    // Unlock sections based on scroll position
    unlockSections(scrollPercent);
    
    // Log scroll progress for debugging
    console.log(`Scroll: ${scrollPercent.toFixed(1)}%`);
}

/**
 * Unlock sections based on scroll percentage
 * @param {number} scrollPercent - Current scroll percentage
 */
function unlockSections(scrollPercent) {
    const totalLevels = levels.length;
    const percentPerLevel = 100 / totalLevels;
    
    levels.forEach((level, index) => {
        const levelThreshold = (index + 1) * percentPerLevel;
        
        if (scrollPercent >= levelThreshold * 0.7) { // Unlock at 70% of each section
            level.classList.remove('locked');
            level.classList.add('unlocked');
        }
    });
}

// Throttle scroll handler (100ms = 10 calls per second max)
const throttledScrollHandler = throttle(handleScroll, 100);

// Add scroll event listener
window.addEventListener('scroll', throttledScrollHandler);


// Additional Features


// Smooth scroll for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

// Add keyboard accessibility
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        bossBanner.classList.add('hidden');
    }
});


// Initialization Log

console.log('Quest Loading Screen initialized!');
console.log('Throttle delay: 100ms for scroll events');
console.log('Debounce delay: 150ms for resize events');
console.log('Boss warning triggers at: 70% scroll');

