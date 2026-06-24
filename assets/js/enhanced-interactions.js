// Enhanced Interactions JavaScript

// Ripple Effect on Cards and Buttons
function createRipple(event) {
  const element = event.currentTarget;

  const ripple = document.createElement('span');
  ripple.classList.add('ripple');

  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = x + 'px';
  ripple.style.top = y + 'px';

  element.appendChild(ripple);

  setTimeout(() => {
    ripple.remove();
  }, 600);
}

// Add ripple effect to all cards and buttons
document.addEventListener('DOMContentLoaded', () => {
  const rippleElements = document.querySelectorAll('.train-card, .quick-action-btn, .home-btn');
  rippleElements.forEach(element => {
    element.addEventListener('click', createRipple);
  });
});

// Scroll Progress Bar
function updateScrollProgress() {
  const scrollProgress = document.getElementById('scrollProgressBar');
  if (!scrollProgress) return;

  const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;

  scrollProgress.style.width = scrolled + '%';
}

// Create and add scroll progress bar
document.addEventListener('DOMContentLoaded', () => {
  const progressBar = document.createElement('div');
  progressBar.id = 'scrollProgressBar';
  progressBar.className = 'scroll-progress-bar';
  document.body.insertBefore(progressBar, document.body.firstChild);

  window.addEventListener('scroll', updateScrollProgress);
});

// Floating Background Shapes disabled as per UI/UX optimization requirements
// createFloatingShapes() is removed to keep background clean and light

// Stagger Animation for Grid Items
function addStaggerAnimation() {
  const gridItems = document.querySelectorAll('.train-card');
  gridItems.forEach((item, index) => {
    item.classList.add('stagger-item');
    item.style.animationDelay = `${index * 0.1}s`;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setTimeout(addStaggerAnimation, 100);
});

// Enhanced Table Row Animations
function animateTableRows() {
  const tableRows = document.querySelectorAll('#livetable tbody tr:not(.loading-cell)');
  tableRows.forEach((row, index) => {
    // Reset opacity and remove horizontal slide transform/transitions
    row.style.opacity = '1';
    row.style.transform = 'none';
    row.style.transition = 'none';

    // Remove glow class first to cleanly restart the animation on table data updates
    row.classList.remove('row-glow-animate');
<<<<<<< HEAD
    
=======

>>>>>>> old-repo/main
    // Force browser reflow to trigger the keyframe glow animation
    void row.offsetWidth;

    // Apply staggered delays to create a fluid glow-to-bottom cascade effect
    row.style.animationDelay = `${index * 60}ms`;
    row.classList.add('row-glow-animate');
  });
}

// Mutation observer to animate new table rows
const observeTableChanges = () => {
  const tableBodies = document.querySelectorAll('#live_train_tbody, #route_train_tbody, #cancel_train_tbody');
  if (tableBodies.length === 0) return;

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        setTimeout(animateTableRows, 100);
      }
    });
  });

  tableBodies.forEach(body => {
    observer.observe(body, {
      childList: true,
      subtree: true
    });
  });
};

document.addEventListener('DOMContentLoaded', observeTableChanges);

// Smooth Scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
<<<<<<< HEAD
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
=======
    const href = this.getAttribute('href');

    // ✅ Skip if href is no longer a simple hash (e.g. was updated to a real URL)
    if (!href || !href.startsWith('#') || href.length <= 1) return;

    e.preventDefault();
    const target = document.querySelector(href);
>>>>>>> old-repo/main
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Add bounce effect to welcome header
document.addEventListener('DOMContentLoaded', () => {
  const welcomeHeader = document.querySelector('.welcome-header');
  if (welcomeHeader) {
    welcomeHeader.classList.add('bounce-in');
  }
});

// Page Transition Effect (Sleek Top Loading Bar)
function createPageTransition() {
  let bar = document.getElementById('global-top-loading-bar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'global-top-loading-bar';
    bar.className = 'top-loading-bar';
    document.body.appendChild(bar);
  }

  // Reset and force reflow
  bar.style.transition = 'none';
  bar.style.width = '0%';
  bar.style.opacity = '1';
  bar.offsetWidth;

  // Set active animation settings
  bar.style.transition = 'width 0.4s cubic-bezier(0.1, 0.8, 0.3, 1), opacity 0.3s ease';

  // Emulate loading progress milestones
  setTimeout(() => { bar.style.width = '40%'; }, 20);
  setTimeout(() => { bar.style.width = '75%'; }, 150);
  setTimeout(() => { bar.style.width = '95%'; }, 300);

  return bar;
}

// Show page transition on navigation
document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('a:not([target="_blank"]):not([href^="#"])');
  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
        e.preventDefault();
        const bar = createPageTransition();

        // Stagger navigation so progress animation displays smoothly
        setTimeout(() => {
          bar.style.transition = 'width 0.1s ease';
          bar.style.width = '100%';

          setTimeout(() => {
            bar.style.opacity = '0';
            window.location.href = href;
          }, 100);
        }, 400);
      }
    });
  });
});


// Enhanced loader with random tips
const loadingTips = [
  "Loading...."
];

function showEnhancedLoader() {
  const loader = document.getElementById('loader-main');
  if (!loader) return;

  const tip = loadingTips[Math.floor(Math.random() * loadingTips.length)];

  let tipElement = loader.querySelector('.loader-tip');
  if (!tipElement) {
    tipElement = document.createElement('div');
    tipElement.className = 'loader-tip';
    tipElement.style.cssText = `
      margin-top: 20px;
      color: var(--primary-color);
      font-size: 14px;
      font-weight: 600;
      animation: fadeIn 0.5s ease-out;
    `;
    loader.appendChild(tipElement);
  }

  tipElement.textContent = tip;
}

// Override original showLoader
const originalShowLoader = window.showLoader;
window.showLoader = function () {
  if (originalShowLoader) originalShowLoader();
  showEnhancedLoader();
};

// Parallax effect on scroll
let ticking = false;
function updateParallax() {
  const scrolled = window.pageYOffset;
  const shapes = document.querySelectorAll('.shape');

  shapes.forEach((shape, index) => {
    const speed = 0.5 + (index * 0.2);
    const yPos = -(scrolled * speed);
    shape.style.transform = `translateY(${yPos}px)`;
  });

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateParallax);
    ticking = true;
  }
});

// Add glow effect to active elements
document.addEventListener('DOMContentLoaded', () => {
  const activeElements = document.querySelectorAll('.welcome-header h1, #currentTime');
  activeElements.forEach(element => {
    element.classList.add('glow-text');
  });
});

// Intersection Observer for fade-in animations
const observeElements = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in-scale');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });

  const elements = document.querySelectorAll('.train-card, table, .date-bar-wrapper');
  elements.forEach(el => observer.observe(el));
};

document.addEventListener('DOMContentLoaded', observeElements);

// Add success animation when data loads
function showSuccessAnimation(element) {
  element.classList.add('bounce-in');

  setTimeout(() => {
    element.classList.remove('bounce-in');
  }, 800);
}

// Export for use in other scripts
window.enhancedInteractions = {
  createRipple,
  showSuccessAnimation,
  animateTableRows
};

// Add hover sound effect (optional - requires audio files)
document.addEventListener('DOMContentLoaded', () => {
  const hoverElements = document.querySelectorAll('.train-card, .quick-action-btn');

  hoverElements.forEach(element => {
    element.addEventListener('mouseenter', () => {
      // Light haptic feedback on mobile
      if (navigator.vibrate) {
        navigator.vibrate(10);
      }
    });
  });
});

// Confetti effect for special events (can be triggered)
function createConfetti() {
  const colors = ['#b11f81', '#ca1683', '#ed5a9e', '#fff'];
  const confettiCount = 50;

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.style.cssText = `
      position: fixed;
      width: 10px;
      height: 10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      top: -10px;
      left: ${Math.random() * 100}%;
      opacity: ${Math.random()};
      transform: rotate(${Math.random() * 360}deg);
      animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
      z-index: 10000;
      pointer-events: none;
    `;

    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 5000);
  }
}

// Add confetti animation CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes confettiFall {
    to {
      transform: translateY(100vh) rotate(${Math.random() * 720}deg);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Export confetti function
window.createConfetti = createConfetti;

console.log('🎨 Enhanced animations loaded!');
