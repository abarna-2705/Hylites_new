/* ============================================
   HYLITES MMTS - ADVANCED EFFECTS CONTROLLER
   JavaScript for ultra-enhanced visual effects
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // 1. ADVANCED PARTICLE SYSTEM
    // ============================================
    
    class AdvancedParticleSystem {
        constructor() {
            this.container = null;
            this.particles = [];
            this.particleCount = 0; // Disabled floating particles
            this.init();
        }

        init() {
            // Particles disabled - only cursor trail remains
            // this.createContainer();
            // this.createParticles();
            this.setupCursorTrail();
        }

        createContainer() {
            // Disabled
        }

        createParticles() {
            // Disabled - no floating particles
        }

        setupCursorTrail() {
            let lastTime = 0;
            const throttleDelay = 100; // Create particle every 100ms (less frequent)

            document.addEventListener('mousemove', (e) => {
                const now = Date.now();
                if (now - lastTime < throttleDelay) return;
                lastTime = now;

                // Don't create particles on mobile
                if (window.innerWidth < 768) return;

                // Only create if mouse is in reasonable area
                if (Math.random() > 0.5) return; // Create only 50% of the time

                const particle = document.createElement('div');
                particle.className = 'cursor-particle';
                particle.style.left = `${e.clientX}px`;
                particle.style.top = `${e.clientY}px`;
                
                document.body.appendChild(particle);
                
                setTimeout(() => {
                    particle.remove();
                }, 1000);
            });
        }
    }

    // ============================================
    // 2. 3D CARD EFFECTS CONTROLLER
    // ============================================
    
    class Card3DController {
        constructor() {
            this.cards = [];
            this.init();
        }

        init() {
            this.setupTiltCards();
            this.setupFlipCards();
        }

        setupTiltCards() {
            // Add 3D tilt to option cards
            const cards = document.querySelectorAll('.option-card, .train-card');
            
            cards.forEach(card => {
                if (!card.classList.contains('card-3d')) {
                    card.classList.add('card-3d');
                }

                card.addEventListener('mousemove', (e) => {
                    if (window.innerWidth < 768) return;

                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    
                    const rotateX = ((y - centerY) / centerY) * -10; // Max 10 degrees
                    const rotateY = ((x - centerX) / centerX) * 10;
                    
                    card.style.setProperty('--rotateX', `${rotateX}deg`);
                    card.style.setProperty('--rotateY', `${rotateY}deg`);
                    card.classList.add('tilt');
                });

                card.addEventListener('mouseleave', () => {
                    card.style.setProperty('--rotateX', '0deg');
                    card.style.setProperty('--rotateY', '0deg');
                    card.classList.remove('tilt');
                });
            });
        }

        setupFlipCards() {
            // Add flip capability to cards on double-tap/click
            const cards = document.querySelectorAll('.option-card');
            
            cards.forEach(card => {
                let clickCount = 0;
                let clickTimer = null;

                card.addEventListener('click', (e) => {
                    clickCount++;
                    
                    if (clickCount === 1) {
                        clickTimer = setTimeout(() => {
                            clickCount = 0;
                        }, 300);
                    } else if (clickCount === 2) {
                        clearTimeout(clickTimer);
                        clickCount = 0;
                        
                        // Don't flip if clicking a link
                        if (e.target.tagName === 'A' || e.target.closest('a')) {
                            return;
                        }
                        
                        card.classList.toggle('flipped');
                        card.classList.add('card-flip');
                        
                        // Create flip inner structure if not exists
                        if (!card.querySelector('.card-flip-inner')) {
                            const content = card.innerHTML;
                            card.innerHTML = `
                                <div class="card-flip-inner">
                                    <div class="card-flip-front">${content}</div>
                                    <div class="card-flip-back">
                                        <p style="margin: 0;">Double-click again to flip back</p>
                                    </div>
                                </div>
                            `;
                        }
                    }
                });
            });
        }
    }

    // ============================================
    // 3. TEXT EFFECTS CONTROLLER
    // ============================================
    
    class TextEffectsController {
        constructor() {
            this.init();
        }

        init() {
            this.applyGradientText();
            this.applyGlitchEffect();
            this.applyNeonEffect();
            this.observeTextReveals();
        }

        applyGradientText() {
            const headings = document.querySelectorAll('h1, h2');
            headings.forEach((heading, index) => {
                if (index === 0) { // Apply to first heading
                    heading.classList.add('text-gradient-animated');
                }
            });
        }

        applyGlitchEffect() {
            // Apply glitch to page title occasionally
            const title = document.querySelector('h1');
            if (title && title.textContent) {
                const originalText = title.textContent;
                title.setAttribute('data-text', originalText);
                
                // Random glitch effect every 10-15 seconds
                setInterval(() => {
                    if (Math.random() > 0.5) {
                        title.classList.add('text-glitch');
                        setTimeout(() => {
                            title.classList.remove('text-glitch');
                        }, 2000);
                    }
                }, 12000);
            }
        }

        applyNeonEffect() {
            // Apply neon effect to time displays
            const timeElements = document.querySelectorAll('.train-time, .time-display');
            timeElements.forEach(el => {
                if (Math.random() > 0.7) {
                    el.classList.add('text-neon');
                }
            });
        }

        observeTextReveals() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('text-reveal');
                    }
                });
            }, { threshold: 0.1 });

            const paragraphs = document.querySelectorAll('p, .description');
            paragraphs.forEach(p => observer.observe(p));
        }
    }

    // ============================================
    // 4. MAGNETIC CURSOR CONTROLLER
    // ============================================
    
    class MagneticCursorController {
        constructor() {
            this.cursor = null;
            this.cursorDot = null;
            this.init();
        }

        init() {
            if (window.innerWidth < 768) return; // Skip on mobile

            this.createCustomCursor();
            this.setupMagneticElements();
        }

        createCustomCursor() {
            // Create custom cursor
            this.cursor = document.createElement('div');
            this.cursor.className = 'custom-cursor';
            document.body.appendChild(this.cursor);

            this.cursorDot = document.createElement('div');
            this.cursorDot.className = 'custom-cursor-dot';
            document.body.appendChild(this.cursorDot);

            // Update cursor position
            document.addEventListener('mousemove', (e) => {
                this.cursor.style.left = `${e.clientX}px`;
                this.cursor.style.top = `${e.clientY}px`;
                
                // Dot follows with slight delay
                setTimeout(() => {
                    this.cursorDot.style.left = `${e.clientX}px`;
                    this.cursorDot.style.top = `${e.clientY}px`;
                }, 50);
            });

            // Add hover class on interactive elements
            const interactiveElements = document.querySelectorAll('a, button, .option-card, .train-card');
            interactiveElements.forEach(el => {
                el.addEventListener('mouseenter', () => {
                    this.cursor.classList.add('hover');
                });
                el.addEventListener('mouseleave', () => {
                    this.cursor.classList.remove('hover');
                });
            });
        }

        setupMagneticElements() {
            const buttons = document.querySelectorAll('button, .option-card');
            
            buttons.forEach(button => {
                button.classList.add('magnetic-element');
                
                button.addEventListener('mousemove', (e) => {
                    const rect = button.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    
                    const distance = Math.sqrt(x * x + y * y);
                    const maxDistance = 100;
                    
                    if (distance < maxDistance) {
                        const strength = (maxDistance - distance) / maxDistance;
                        const tx = x * strength * 0.3;
                        const ty = y * strength * 0.3;
                        
                        button.style.setProperty('--tx', `${tx}px`);
                        button.style.setProperty('--ty', `${ty}px`);
                        button.classList.add('attracted');
                    }
                });

                button.addEventListener('mouseleave', () => {
                    button.style.setProperty('--tx', '0px');
                    button.style.setProperty('--ty', '0px');
                    button.classList.remove('attracted');
                });
            });
        }
    }

    // ============================================
    // 5. ANIMATED BACKGROUND CONTROLLER
    // ============================================
    
    class AnimatedBackgroundController {
        constructor() {
            this.init();
        }

        init() {
            this.applyAnimatedGradient();
            this.applyMeshBackground();
        }

        applyAnimatedGradient() {
            const wrapper = document.querySelector('.mobile-wrapper');
            if (wrapper) {
                // Ensure wrapper has proper positioning
                if (getComputedStyle(wrapper).position === 'static') {
                    wrapper.style.position = 'relative';
                }
                wrapper.style.overflow = 'hidden';
                
                // Add animated gradient to wrapper
                const bgOverlay = document.createElement('div');
                bgOverlay.className = 'bg-mesh';
                bgOverlay.style.position = 'absolute';
                bgOverlay.style.top = '0';
                bgOverlay.style.left = '0';
                bgOverlay.style.right = '0';
                bgOverlay.style.bottom = '0';
                bgOverlay.style.zIndex = '0';
                bgOverlay.style.pointerEvents = 'none';
                
                wrapper.insertBefore(bgOverlay, wrapper.firstChild);
                
                // Ensure all direct children have proper stacking
                Array.from(wrapper.children).forEach((child, index) => {
                    if (index > 0 && child.className !== 'advanced-particles') {
                        if (getComputedStyle(child).position === 'static') {
                            child.style.position = 'relative';
                        }
                        if (!child.style.zIndex || parseInt(child.style.zIndex) < 10) {
                            child.style.zIndex = '10';
                        }
                    }
                });
            }
        }

        applyMeshBackground() {
            // Add aurora effect to header
            const header = document.querySelector('header, .header');
            if (header) {
                header.classList.add('bg-aurora');
            }
        }
    }

    // ============================================
    // 6. TOAST NOTIFICATION SYSTEM
    // ============================================
    
    class ToastManager {
        constructor() {
            this.container = null;
            this.toasts = [];
            this.init();
        }

        init() {
            this.createContainer();
            window.showToast = this.show.bind(this);
        }

        createContainer() {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }

        show(message, type = 'default', title = '') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            
            const icons = {
                success: '✓',
                error: '✕',
                warning: '⚠',
                info: 'ℹ',
                default: '📋'
            };

            const titles = {
                success: title || 'Success!',
                error: title || 'Error',
                warning: title || 'Warning',
                info: title || 'Info',
                default: title || 'Notification'
            };

            toast.innerHTML = `
                <div class="toast-icon">${icons[type] || icons.default}</div>
                <div class="toast-content">
                    <div class="toast-title">${titles[type]}</div>
                    <div class="toast-message">${message}</div>
                </div>
                <button class="toast-close">✕</button>
            `;

            this.container.appendChild(toast);
            this.toasts.push(toast);

            // Auto remove after 4 seconds
            const autoRemoveTimer = setTimeout(() => {
                this.remove(toast);
            }, 4000);

            // Manual close
            const closeBtn = toast.querySelector('.toast-close');
            closeBtn.addEventListener('click', () => {
                clearTimeout(autoRemoveTimer);
                this.remove(toast);
            });

            return toast;
        }

        remove(toast) {
            toast.style.animation = 'toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse';
            setTimeout(() => {
                toast.remove();
                const index = this.toasts.indexOf(toast);
                if (index > -1) {
                    this.toasts.splice(index, 1);
                }
            }, 300);
        }
    }

    // ============================================
    // 7. ADVANCED LOADER CONTROLLER
    // ============================================
    
    class LoaderController {
        constructor() {
            this.currentLoader = 'circle-gradient';
            this.init();
        }

        init() {
            this.enhanceExistingLoader();
        }

        enhanceExistingLoader() {
            // Override existing loader to use advanced versions
            const originalShowLoader = window.showLoader;
            
            window.showLoader = (message) => {
                if (originalShowLoader) {
                    originalShowLoader(message);
                }

                const loader = document.querySelector('.loader');
                if (loader) {
                    // Replace with advanced loader
                    const loaderType = this.getRandomLoader();
                    loader.innerHTML = this.getLoaderHTML(loaderType);
                    loader.classList.add('advanced-loader');
                }
            };
        }

        getRandomLoader() {
            const loaders = ['train', 'circle-gradient', 'dots-wave', 'ring'];
            return loaders[Math.floor(Math.random() * loaders.length)];
        }

        getLoaderHTML(type) {
            switch (type) {
                case 'train':
                    return '<div class="loader-train"><div class="loader-train-engine"></div></div>';
                case 'circle-gradient':
                    return '<div class="loader-circle-gradient"></div>';
                case 'dots-wave':
                    return '<div class="loader-dots-wave"><span></span><span></span><span></span><span></span><span></span></div>';
                case 'ring':
                    return '<div class="loader-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"></circle></svg></div>';
                default:
                    return '<div class="loader-circle-gradient"></div>';
            }
        }
    }

    // ============================================
    // 8. SCROLL EFFECTS CONTROLLER
    // ============================================
    
    class ScrollEffectsController {
        constructor() {
            this.init();
        }

        init() {
            this.setupScrollAnimations();
            this.setupIconAnimations();
        }

        setupScrollAnimations() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            // Apply zoom effect to cards
            const cards = document.querySelectorAll('.option-card, .train-card');
            cards.forEach((card, index) => {
                if (index % 2 === 0) {
                    card.classList.add('zoom-in-scroll');
                } else {
                    card.classList.add('slide-left-scroll');
                }
                observer.observe(card);
            });

            // Apply slide effects to other elements
            const sections = document.querySelectorAll('section, .section');
            sections.forEach(section => {
                section.classList.add('zoom-in-scroll');
                observer.observe(section);
            });
        }

        setupIconAnimations() {
            const icons = document.querySelectorAll('.fa, [class*="fa-"]');
            
            icons.forEach(icon => {
                const animations = ['icon-bounce', 'icon-spin', 'icon-pulse'];
                const randomAnim = animations[Math.floor(Math.random() * animations.length)];
                icon.classList.add(randomAnim);
            });
        }
    }

    // ============================================
    // 9. ENHANCED BUTTON EFFECTS
    // ============================================
    
    class ButtonEffectsController {
        constructor() {
            this.init();
        }

        init() {
            this.enhanceButtons();
        }

        enhanceButtons() {
            const buttons = document.querySelectorAll('button:not(.toast-close)');
            
            buttons.forEach((button, index) => {
                // Apply different button styles
                const styles = ['btn-neon', 'btn-liquid', 'btn-3d', 'btn-wave'];
                const style = styles[index % styles.length];
                
                // Only apply to buttons that don't have specific classes
                if (!button.className || button.className === 'btn') {
                    button.classList.add(style);
                }
            });
        }
    }

    // ============================================
    // 10. CELEBRATION EFFECTS
    // ============================================
    
    class CelebrationController {
        constructor() {
            window.triggerCelebration = this.celebrate.bind(this);
        }

        celebrate() {
            const container = document.createElement('div');
            container.className = 'celebrate-confetti';
            document.body.appendChild(container);

            const colors = ['#b81c81', '#ca1683', '#ed5a9e', '#f7c7e5'];
            
            for (let i = 0; i < 100; i++) {
                setTimeout(() => {
                    const confetti = document.createElement('div');
                    confetti.className = 'confetti-piece';
                    confetti.style.left = `${Math.random() * 100}%`;
                    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
                    confetti.style.animationDelay = `${Math.random() * 0.5}s`;
                    
                    container.appendChild(confetti);
                    
                    setTimeout(() => {
                        confetti.remove();
                    }, 4000);
                }, i * 30);
            }

            setTimeout(() => {
                container.remove();
            }, 5000);
        }
    }

    // ============================================
    // 11. INITIALIZE ALL EFFECTS
    // ============================================
    
    function initAdvancedEffects() {
        console.log('🎨 Initializing Advanced Effects System...');

        // Initialize all controllers
        new AdvancedParticleSystem();
        new Card3DController();
        new TextEffectsController();
        new MagneticCursorController();
        new AnimatedBackgroundController();
        new ToastManager();
        new LoaderController();
        new ScrollEffectsController();
        new ButtonEffectsController();
        new CelebrationController();

        console.log('✨ Advanced Effects System Ready!');

        // Show welcome toast after 3 seconds
        setTimeout(() => {
            if (window.showToast) {
                window.showToast(
                    'Enhanced UI/UX features are now active! Explore the animations 🎉',
                    'success',
                    'Welcome!'
                );
            }
        }, 3000);

        // Demo celebration on home page
<<<<<<< HEAD
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
=======
        if (window.location.pathname.includes('index.php') || window.location.pathname === '/') {
>>>>>>> old-repo/main
            setTimeout(() => {
                if (window.triggerCelebration && Math.random() > 0.5) {
                    window.triggerCelebration();
                }
            }, 5000);
        }
    }

    // ============================================
    // 12. START WHEN DOM IS READY
    // ============================================
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAdvancedEffects);
    } else {
        initAdvancedEffects();
    }

})();

// ============================================
// 13. GLOBAL HELPER FUNCTIONS
// ============================================

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {string} type - 'success', 'error', 'warning', 'info', or 'default'
 * @param {string} title - Optional custom title
 */
// window.showToast is defined by ToastManager

/**
 * Trigger celebration confetti effect
 */
// window.triggerCelebration is defined by CelebrationController

/**
 * Create an advanced particle burst at position
 */
window.createParticleBurst = function(x, y) {
    const colors = ['#b81c81', '#ca1683', '#ed5a9e'];
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.width = '8px';
        particle.style.height = '8px';
        particle.style.borderRadius = '50%';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        
        const angle = (Math.PI * 2 * i) / 20;
        const velocity = 2 + Math.random() * 3;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        document.body.appendChild(particle);
        
        let px = x;
        let py = y;
        let opacity = 1;
        
        const animate = () => {
            px += vx;
            py += vy + 0.5; // Gravity
            opacity -= 0.02;
            
            particle.style.left = `${px}px`;
            particle.style.top = `${py}px`;
            particle.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        animate();
    }
};

console.log('🚀 HYLITES Advanced Effects Module Loaded!');
