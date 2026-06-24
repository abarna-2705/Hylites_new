// Avatar Assistant JavaScript

class AvatarAssistant {
  constructor() {
    this.messages = [
      { 
        icon: 'fa-hand-sparkles',
        title: 'Welcome!', 
        message: 'Hi! I\'m your HYLITES assistant. Need help finding train information?' 
      },
      { 
        icon: 'fa-lightbulb',
        title: 'Quick Tip', 
        message: 'Tap any card on the home page to quickly access live train updates!' 
      },
      { 
        icon: 'fa-clock',
        title: 'Real-Time Updates', 
        message: 'All train timings are updated in real-time for accurate information.' 
      },
      { 
        icon: 'fa-route',
        title: 'Find Your Route', 
        message: 'Use "From/To" to plan your journey between stations.' 
      },
      { 
        icon: 'fa-location-dot',
        title: 'Station Info', 
        message: 'Check "At Station" to see all trains arriving at your station.' 
      }
    ];
    
    this.currentMessageIndex = 0;
    this.isOpen = false;
    this.init();
  }
  
  init() {
    this.createAvatarHTML();
    this.attachEventListeners();
    
    // Show welcome message after 2 seconds
    setTimeout(() => {
      this.showMessage(0);
    }, 2000);
    
    // Rotate messages every 30 seconds
    setInterval(() => {
      if (!this.isOpen) {
        this.currentMessageIndex = (this.currentMessageIndex + 1) % this.messages.length;
        this.showMessage(this.currentMessageIndex);
      }
    }, 30000);
  }
  
  createAvatarHTML() {
    const avatarHTML = `
      <div class="avatar-assistant" id="avatarAssistant">
        <!-- Quick Actions -->
        <div class="avatar-quick-actions" id="avatarQuickActions">
          <button class="quick-action-btn" onclick="window.location.href='live-train.html'">
            <i class="fa-solid fa-train-subway"></i>
            Live Trains
          </button>
<<<<<<< HEAD
          <button class="quick-action-btn" onclick="window.location.href='search-from-to.html'">
=======
          <button class="quick-action-btn" onclick="window.location.href='search-from-to.php'">
>>>>>>> old-repo/main
            <i class="fa-solid fa-right-left"></i>
            Find Route
          </button>
          <button class="quick-action-btn" onclick="window.location.href='live-station.html'">
            <i class="fa-solid fa-location-dot"></i>
            At Station
          </button>
          <button class="quick-action-btn" onclick="window.location.href='cancel-train.html'">
            <i class="fa-solid fa-close"></i>
            Cancelled
          </button>
        </div>
        
        <!-- Thinking Animation -->
        <div class="avatar-thinking" id="avatarThinking">
          <div class="thinking-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
        
        <!-- Chat Bubble -->
        <div class="avatar-chat-bubble" id="avatarChatBubble">
          <button class="bubble-close" onclick="avatarAssistant.closeBubble()">
            <i class="fa-solid fa-times"></i>
          </button>
          <div class="bubble-header">
            <i class="fa-solid fa-sparkles"></i>
            <span id="bubbleTitle">Assistant</span>
          </div>
          <p class="bubble-message" id="bubbleMessage">
            Hello! How can I help you today?
          </p>
        </div>
        
        <!-- Avatar Button -->
        <div class="avatar-button" id="avatarButton">
          <div class="avatar-face">
            <i class="fa-solid fa-robot"></i>
          </div>
        </div>
      </div>
    `;
    
    // Insert avatar into the mobile wrapper
    const mobileWrapper = document.querySelector('.mobile-wrapper');
    if (mobileWrapper) {
      mobileWrapper.insertAdjacentHTML('beforeend', avatarHTML);
    }
  }
  
  attachEventListeners() {
    const avatarButton = document.getElementById('avatarButton');
    if (avatarButton) {
      avatarButton.addEventListener('click', () => this.toggleMenu());
    }
  }
  
  toggleMenu() {
    this.isOpen = !this.isOpen;
    const quickActions = document.getElementById('avatarQuickActions');
    const chatBubble = document.getElementById('avatarChatBubble');
    
    if (this.isOpen) {
      quickActions.classList.add('active');
      chatBubble.classList.remove('active');
    } else {
      quickActions.classList.remove('active');
    }
  }
  
  showMessage(index) {
    const message = this.messages[index];
    const chatBubble = document.getElementById('avatarChatBubble');
    const bubbleTitle = document.getElementById('bubbleTitle');
    const bubbleMessage = document.getElementById('bubbleMessage');
    const bubbleHeader = chatBubble.querySelector('.bubble-header i');
    const quickActions = document.getElementById('avatarQuickActions');
    
    // Hide quick actions
    quickActions.classList.remove('active');
    this.isOpen = false;
    
    // Show thinking animation
    this.showThinking();
    
    // After 1 second, show the message
    setTimeout(() => {
      this.hideThinking();
      
      // Update content
      bubbleTitle.textContent = message.title;
      bubbleMessage.textContent = message.message;
      bubbleHeader.className = `fa-solid ${message.icon}`;
      
      // Show bubble
      chatBubble.classList.remove('active');
      setTimeout(() => {
        chatBubble.classList.add('active');
      }, 100);
      
      // Auto-hide after 8 seconds
      setTimeout(() => {
        chatBubble.classList.remove('active');
      }, 8000);
    }, 1000);
  }
  
  showThinking() {
    const thinking = document.getElementById('avatarThinking');
    if (thinking) {
      thinking.classList.add('active');
    }
  }
  
  hideThinking() {
    const thinking = document.getElementById('avatarThinking');
    if (thinking) {
      thinking.classList.remove('active');
    }
  }
  
  closeBubble() {
    const chatBubble = document.getElementById('avatarChatBubble');
    if (chatBubble) {
      chatBubble.classList.remove('active');
    }
  }
  
  showCustomMessage(title, message, icon = 'fa-info-circle') {
    const chatBubble = document.getElementById('avatarChatBubble');
    const bubbleTitle = document.getElementById('bubbleTitle');
    const bubbleMessage = document.getElementById('bubbleMessage');
    const bubbleHeader = chatBubble.querySelector('.bubble-header i');
    const quickActions = document.getElementById('avatarQuickActions');
    
    // Hide quick actions
    quickActions.classList.remove('active');
    this.isOpen = false;
    
    // Update content
    bubbleTitle.textContent = title;
    bubbleMessage.textContent = message;
    bubbleHeader.className = `fa-solid ${icon}`;
    
    // Show bubble
    chatBubble.classList.add('active');
    
    // Auto-hide after 6 seconds
    setTimeout(() => {
      chatBubble.classList.remove('active');
    }, 6000);
  }
}

// Initialize avatar when DOM is loaded
let avatarAssistant;
document.addEventListener('DOMContentLoaded', () => {
  avatarAssistant = new AvatarAssistant();
});
