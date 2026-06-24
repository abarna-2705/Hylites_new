/**
 * assets/js/railway-feeds.js
 * High-Fidelity Client-side controller for the Railway Feeds Page
 */

(function() {
    'use strict';

    // State Management
    const state = {
        feeds: [],
        filteredFeeds: [],
        currentCategory: 'all',
        isLoading: true,
        lastUpdated: null
    };

    // DOM Elements
    const elements = {
        feedsContainer: null,
        filterButtons: null,
        noFeedsMessage: null,
        lastUpdatedSpan: null,
        loaderMain: null
    };

    // Initialize on DOM load
    document.addEventListener('DOMContentLoaded', function() {
        initializeElements();
        setupEventListeners();
        fetchFeeds();
        
        // Dynamic time updating handles absent tags safely
        updateDateTime();
        setInterval(updateDateTime, 1000);
    });

    /**
     * Initialize DOM element references
     */
    function initializeElements() {
        elements.feedsContainer = document.getElementById('feedsContainer');
        elements.filterButtons = document.querySelectorAll('.filter-btn');
        elements.noFeedsMessage = document.getElementById('noFeedsMessage');
        elements.lastUpdatedSpan = document.getElementById('lastUpdated');
        elements.loaderMain = document.getElementById('loader-main');
    }

    /**
     * Setup event listeners
     */
    function setupEventListeners() {
        // Filter button clicks
        elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const category = this.getAttribute('data-category');
                setActiveFilter(category);
                filterFeeds(category);
            });
        });
    }

    /**
     * Set active filter button
     */
    function setActiveFilter(category) {
        state.currentCategory = category;
        elements.filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-category') === category) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * Fetch feeds from API/cache
     */
    async function fetchFeeds() {
        try {
            state.isLoading = true;
            showLoader();

            // Fetch from caching proxy PHP API
            const response = await fetch('api/get_railway_feeds.php?v=' + Date.now());
            
            if (!response.ok) {
                throw new Error('Failed to load feeds');
            }

            const data = await response.json();
            
            if (data && data.feeds && Array.isArray(data.feeds)) {
                state.feeds = data.feeds;
                state.lastUpdated = data.lastUpdated || new Date().toISOString();
                state.filteredFeeds = state.feeds;
                
                hideLoader();
                displayFeeds();
                updateLastUpdatedTime();
            } else {
                throw new Error('Invalid data format');
            }

        } catch (error) {
            console.error('Error fetching feeds:', error);
            hideLoader();
            
            // Safe fallback to mock sample feeds if JSON is missing/errors out
            loadSampleFeeds();
        }
    }

    /**
     * Load sample feeds for demonstration
     */
    function loadSampleFeeds() {
        state.feeds = getSampleFeeds();
        state.filteredFeeds = state.feeds;
        state.lastUpdated = new Date().toISOString();
        
        displayFeeds();
        updateLastUpdatedTime();
    }

    /**
     * Filter feeds by category
     */
    function filterFeeds(category) {
        if (category === 'all') {
            state.filteredFeeds = state.feeds;
        } else {
            state.filteredFeeds = state.feeds.filter(feed => feed.category === category);
        }
        
        displayFeeds();
    }

    /**
     * Display feeds in the container
     */
    function displayFeeds() {
        if (!elements.feedsContainer) return;

        // Clear container
        elements.feedsContainer.innerHTML = '';

        if (state.filteredFeeds.length === 0) {
            showNoDataMessage();
            return;
        }

        hideNoDataMessage();

        // Create feed cards
        state.filteredFeeds.forEach((feed, index) => {
            const feedCard = createFeedCard(feed, index);
            elements.feedsContainer.appendChild(feedCard);
        });
    }

    /**
     * Create a feed card element (redesigned layout markup)
     */
    function createFeedCard(feed, index) {
        const card = document.createElement('div');
        card.className = 'feed-card';
        card.setAttribute('data-category', feed.category);
        card.style.animationDelay = `${index * 0.08}s`;

        const icon = getCategoryIcon(feed.category);
        const formattedDate = formatDate(feed.date);

        // Security Validation & Output Encoding: Renders plain-text securely to block XSS injections
        card.innerHTML = `
            <div class="feed-card-header">
                <div class="feed-icon">
                    <i class="${icon}"></i>
                </div>
                <div class="feed-meta">
                    <span class="feed-category">${escapeHTML(feed.category)}</span>
                    <div class="feed-date">
                        <i class="fa-solid fa-calendar-day"></i>
                        ${escapeHTML(formattedDate)}
                    </div>
                </div>
            </div>
            <h3 class="feed-title">${escapeHTML(feed.title)}</h3>
            <p class="feed-description">${escapeHTML(feed.description)}</p>
            <div class="feed-source">
                <span class="source-name">
                    <i class="fa-solid fa-landmark-flag"></i>
                    ${escapeHTML(feed.source)}
                </span>
                ${feed.link ? `
                    <a href="${encodeURI(feed.link)}" target="_blank" rel="noopener noreferrer" class="read-more-btn">
                        Read More <i class="fa-solid fa-arrow-right-long"></i>
                    </a>
                ` : ''}
            </div>
        `;

        return card;
    }

    /**
     * Simple HTML escaping helper for sanitization
     */
    function escapeHTML(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    /**
     * Get icon based on category
     */
    function getCategoryIcon(category) {
        const icons = {
            'updates': 'fa-solid fa-bell',
            'schemes': 'fa-solid fa-ticket',
            'safety': 'fa-solid fa-shield-halved',
            'all': 'fa-solid fa-newspaper'
        };
        return icons[category] || icons['all'];
    }

    /**
     * Format date string
     */
    function formatDate(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffTime = Math.abs(now - date);
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 0) {
                return 'Today';
            } else if (diffDays === 1) {
                return 'Yesterday';
            } else if (diffDays < 7) {
                return `${diffDays} days ago`;
            } else {
                return date.toLocaleDateString('en-IN', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                });
            }
        } catch (error) {
            return dateString;
        }
    }

    /**
     * Update last updated time
     */
    function updateLastUpdatedTime() {
        if (!elements.lastUpdatedSpan || !state.lastUpdated) return;

        try {
            const date = new Date(state.lastUpdated);
            const formattedTime = date.toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            });
            elements.lastUpdatedSpan.textContent = formattedTime;
        } catch (error) {
            elements.lastUpdatedSpan.textContent = 'Just now';
        }
    }

    /**
     * Update date and time display
     */
    function updateDateTime() {
        const todayDateElem = document.getElementById('todayDate');
        const currentTimeElem = document.getElementById('currentTime');

        // Safe checks ensure missing date wrappers do not crash execution
        if (todayDateElem) {
            const today = new Date();
            const options = { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' };
            todayDateElem.textContent = today.toLocaleDateString('en-IN', options);
        }

        if (currentTimeElem) {
            const now = new Date();
            const timeString = now.toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            });
            currentTimeElem.textContent = timeString;
        }
    }

    /**
     * Show/Hide loader
     */
    function showLoader() {
        if (elements.loaderMain) {
            elements.loaderMain.style.display = 'flex';
        }
    }

    function hideLoader() {
        if (elements.loaderMain) {
            elements.loaderMain.style.display = 'none';
        }
    }

    /**
     * Show/Hide no data message
     */
    function showNoDataMessage() {
        if (elements.noFeedsMessage) {
            elements.noFeedsMessage.style.display = 'block';
        }
        if (elements.feedsContainer) {
            elements.feedsContainer.innerHTML = '';
        }
    }

    function hideNoDataMessage() {
        if (elements.noFeedsMessage) {
            elements.noFeedsMessage.style.display = 'none';
        }
    }

    /**
     * Get sample feeds for fallback demonstration
     */
    function getSampleFeeds() {
        return [
            {
                id: 1,
                title: "New Vande Bharat Express Routes Announced",
                description: "Indian Railways announces 10 new Vande Bharat Express routes connecting major cities across India. The semi-high speed trains will enhance connectivity and reduce travel time significantly.",
                category: "updates",
                source: "Ministry of Railways",
                date: new Date().toISOString(),
                link: "https://indianrailways.gov.in"
            },
            {
                id: 2,
                title: "Special Discount for Senior Citizens",
                description: "Senior citizens can now avail 50% discount on all AC classes and 40% discount on other classes. This scheme is applicable for all regular trains across India.",
                category: "schemes",
                source: "Indian Railways",
                date: new Date(Date.now() - 86400000).toISOString(),
                link: "https://indianrailways.gov.in"
            },
            {
                id: 3,
                title: "Enhanced Safety Measures Implemented",
                description: "Railway Board implements advanced safety measures including Kavach system, automatic train protection, and improved signaling across all major routes.",
                category: "safety",
                source: "Railway Safety Commission",
                date: new Date(Date.now() - 172800000).toISOString(),
                link: "https://indianrailways.gov.in"
            },
            {
                id: 4,
                title: "MMTS Network Expansion in Hyderabad",
                description: "Secunderabad Division announces expansion of MMTS network with 5 new stations. This will improve connectivity for daily commuters in Hyderabad metro area.",
                category: "updates",
                source: "SCR - Secunderabad",
                date: new Date(Date.now() - 259200000).toISOString(),
                link: "https://scr.indianrailways.gov.in"
            },
            {
                id: 5,
                title: "Student Concession Available Online",
                description: "Students can now apply for railway concession online through the official website. This eliminates the need for physical applications and speeds up the process.",
                category: "schemes",
                source: "Ministry of Railways",
                date: new Date(Date.now() - 345600000).toISOString(),
                link: "https://indianrailways.gov.in"
            },
            {
                id: 6,
                title: "Fire Safety Drills Conducted",
                description: "Regular fire safety drills and emergency evacuation training conducted for railway staff and passengers at major stations.",
                category: "safety",
                source: "Railway Protection Force",
                date: new Date(Date.now() - 432000000).toISOString(),
                link: "https://indianrailways.gov.in"
            }
        ];
    }

})();
