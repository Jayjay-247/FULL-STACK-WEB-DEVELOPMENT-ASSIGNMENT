/**
 * ZAMBIA REVENUE AUTHORITY (ZRA) - MASTER JAVASCRIPT
 * Complete functionality for entire website
 * Includes: navigation, chatbot, accessibility toolbar,
 * search, forms, analytics, sticky header, and utilities
 * ================================================
 */

(function() {
    'use strict';

    // ===== GLOBAL CONFIGURATION =====
    const CONFIG = {
        analyticsId: 'G-KX6E0307X7',
        chatbotIframeId: 'chatbotIframe',
        searchDelay: 300, // ms for search input debounce
        stickyHeaderBreakpoint: 100, // pixels to trigger sticky class
        mobileBreakpoint: 992 // px for mobile navigation
    };

    // ===== UTILITY FUNCTIONS =====
    const Utils = {
        /**
         * Debounce function to limit execution rate
         */
        debounce: function(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },

        /**
         * Check if element is in viewport
         */
        isInViewport: function(element) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        },

        /**
         * Add multiple event listeners to an element
         */
        addEventListeners: function(element, events, handler) {
            events.split(' ').forEach(event => {
                element.addEventListener(event, handler);
            });
        },

        /**
         * Create and dispatch custom event
         */
        dispatchEvent: function(eventName, detail = {}) {
            const event = new CustomEvent(eventName, { detail, bubbles: true });
            document.dispatchEvent(event);
        },

        /**
         * Get cookie value
         */
        getCookie: function(name) {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(';').shift();
            return null;
        },

        /**
         * Set cookie
         */
        setCookie: function(name, value, days = 7) {
            const date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            const expires = `expires=${date.toUTCString()}`;
            document.cookie = `${name}=${value};${expires};path=/`;
        }
    };

    // ===== GOOGLE ANALYTICS INITIALIZATION =====
    function initAnalytics() {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function() { dataLayer.push(arguments); };
        gtag('js', new Date());
        gtag('config', CONFIG.analyticsId);

        // Track page views for SPA-like navigation
        const trackPageView = () => {
            gtag('event', 'page_view', {
                page_title: document.title,
                page_location: window.location.href,
                page_path: window.location.pathname
            });
        };

        // Track initial page view
        trackPageView();

        // Track history changes
        window.addEventListener('popstate', trackPageView);
    }

    // ===== STICKY HEADER WITH SCROLL EFFECTS =====
    function initStickyHeader() {
        const header = document.querySelector('.main-header');
        if (!header) return;

        let lastScrollTop = 0;

        const handleScroll = () => {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

            // Add/remove sticky class
            if (scrollTop > CONFIG.stickyHeaderBreakpoint) {
                header.classList.add('header-sticky');
                header.style.background = 'rgba(0, 104, 169, 0.98)';
            } else {
                header.classList.remove('header-sticky');
                header.style.background = 'rgba(0, 104, 169, 0.92)';
            }

            // Hide/show on scroll direction (optional)
            if (scrollTop > lastScrollTop && scrollTop > 200) {
                // Scrolling down - hide
                header.style.transform = 'translateY(-100%)';
            } else {
                // Scrolling up - show
                header.style.transform = 'translateY(0)';
            }

            lastScrollTop = scrollTop;
        };

        // Throttle scroll events for performance
        window.addEventListener('scroll', Utils.debounce(handleScroll, 10));
    }

    // ===== MOBILE MENU TOGGLE =====
    function initMobileMenu() {
        const nav = document.querySelector('.nav-menu');
        const header = document.querySelector('.main-header');
        
        if (!nav || !header) return;

        // Create mobile menu button
        const menuToggle = document.createElement('button');
        menuToggle.className = 'mobile-menu-toggle';
        menuToggle.setAttribute('aria-label', 'Toggle navigation menu');
        menuToggle.innerHTML = '<i class="fa fa-bars"></i><span class="menu-text">Menu</span>';
        
        // Insert toggle button
        const headerRow = document.querySelector('.header-row');
        if (headerRow) {
            headerRow.insertBefore(menuToggle, headerRow.firstChild);
        }

        // Add styles for mobile menu
        const style = document.createElement('style');
        style.textContent = `
            .mobile-menu-toggle {
                display: none;
                background: transparent;
                border: 2px solid #c0a062;
                color: white;
                padding: 10px 20px;
                border-radius: 40px;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
                align-items: center;
                gap: 8px;
                transition: 0.2s;
            }
            .mobile-menu-toggle:hover {
                background: #c0a062;
            }
            .mobile-menu-toggle i {
                font-size: 1.2rem;
            }
            @media (max-width: 992px) {
                .mobile-menu-toggle {
                    display: flex;
                }
                .nav-menu {
                    display: none;
                    width: 100%;
                    flex-direction: column;
                    padding: 20px 0;
                }
                .nav-menu.active {
                    display: flex;
                }
                .nav-menu > li {
                    width: 100%;
                    text-align: left;
                }
                .nav-menu .sub-menu {
                    position: static;
                    width: 100%;
                    box-shadow: none;
                    margin: 5px 0 10px 15px;
                }
            }
        `;
        document.head.appendChild(style);

        // Toggle menu
        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
            menuToggle.setAttribute('aria-expanded', !expanded);
            nav.classList.toggle('active');
            
            // Update icon
            const icon = menuToggle.querySelector('i');
            if (nav.classList.contains('active')) {
                icon.className = 'fa fa-times';
            } else {
                icon.className = 'fa fa-bars';
            }
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!nav.contains(e.target) && !menuToggle.contains(e.target) && nav.classList.contains('active')) {
                nav.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.querySelector('i').className = 'fa fa-bars';
            }
        });
    }

    // ===== DROPDOWN MENU ENHANCEMENTS =====
    function initDropdownMenus() {
        const menuItems = document.querySelectorAll('.nav-menu > li.menu-item-has-children, .nav-menu > li:has(.sub-menu)');

        menuItems.forEach(item => {
            const link = item.querySelector('a');
            const submenu = item.querySelector('.sub-menu');

            if (!submenu) return;

            // Add dropdown arrow
            const arrow = document.createElement('span');
            arrow.className = 'dropdown-arrow';
            arrow.innerHTML = '<i class="fa fa-chevron-down"></i>';
            if (link) link.appendChild(arrow);

            // Handle hover on desktop
            if (window.innerWidth > CONFIG.mobileBreakpoint) {
                Utils.addEventListeners(item, 'mouseenter mouseleave', (e) => {
                    if (e.type === 'mouseenter') {
                        submenu.style.display = 'block';
                        setTimeout(() => submenu.classList.add('show'), 10);
                    } else {
                        submenu.classList.remove('show');
                        setTimeout(() => {
                            if (!submenu.classList.contains('show')) {
                                submenu.style.display = 'none';
                            }
                        }, 200);
                    }
                });
            } else {
                // Touch-friendly click for mobile
                if (link) {
                    link.addEventListener('click', (e) => {
                        if (window.innerWidth <= CONFIG.mobileBreakpoint) {
                            e.preventDefault();
                            const isActive = submenu.classList.contains('show');
                            
                            // Close all other submenus
                            document.querySelectorAll('.sub-menu.show').forEach(menu => {
                                if (menu !== submenu) menu.classList.remove('show');
                            });
                            
                            submenu.classList.toggle('show');
                            submenu.style.display = submenu.classList.contains('show') ? 'block' : 'none';
                        }
                    });
                }
            }
        });

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .dropdown-arrow {
                margin-left: 6px;
                display: inline-block;
                transition: transform 0.2s;
            }
            .nav-menu > li:hover .dropdown-arrow {
                transform: rotate(180deg);
            }
            .sub-menu {
                transition: opacity 0.2s, visibility 0.2s;
                opacity: 0;
                visibility: hidden;
                display: block !important;
            }
            .sub-menu.show {
                opacity: 1;
                visibility: visible;
            }
            @media (min-width: 993px) {
                .nav-menu > li:hover .sub-menu {
                    opacity: 1;
                    visibility: visible;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // ===== CHATBOT IFRAME RESIZE (original logic) =====
    function initChatbot() {
        const chatbotIframe = document.getElementById(CONFIG.chatbotIframeId);
        if (!chatbotIframe) return;

        let isChatbotActive = false;

        // Listen for resize messages from the iframe
        window.addEventListener('message', function(event) {
            // Security: check origin if needed
            if (event.data && event.data.type === 'resize') {
                isChatbotActive = !isChatbotActive;
                
                if (isChatbotActive) {
                    chatbotIframe.style.height = '100dvh';
                    chatbotIframe.style.width = '100dvw';
                    chatbotIframe.style.boxShadow = 'none';
                } else {
                    chatbotIframe.style.height = '80px';
                    chatbotIframe.style.width = '80px';
                    chatbotIframe.style.boxShadow = '-4px 0 16px rgba(0,0,0,0.15)';
                }
            }
        });

        // Add hover effect (optional)
        chatbotIframe.addEventListener('mouseenter', () => {
            if (!isChatbotActive) {
                chatbotIframe.style.transform = 'scale(1.1)';
            }
        });

        chatbotIframe.addEventListener('mouseleave', () => {
            if (!isChatbotActive) {
                chatbotIframe.style.transform = 'scale(1)';
            }
        });
    }

    // ===== ACCESSIBILITY TOOLBAR (Pojo-style) =====
    function initAccessibilityToolbar() {
        if (document.getElementById('pojo-a11y-toolbar')) return;

        const toolbar = document.createElement('nav');
        toolbar.id = 'pojo-a11y-toolbar';
        toolbar.className = 'pojo-a11y-toolbar-right';
        toolbar.setAttribute('role', 'navigation');
        toolbar.setAttribute('aria-label', 'Accessibility toolbar');
        
        toolbar.innerHTML = `
            <div class="pojo-a11y-toolbar-toggle">
                <a href="javascript:void(0);" title="Accessibility Tools" id="a11y-toggle-btn" aria-expanded="false">
                    <span class="sr-only">Open accessibility toolbar</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor" width="24" height="24" aria-hidden="true">
                        <path d="M50 .8c5.7 0 10.4 4.7 10.4 10.4S55.7 21.6 50 21.6s-10.4-4.7-10.4-10.4S44.3.8 50 .8zM92.2 32l-21.9 2.3c-2.6.3-4.6 2.5-4.6 5.2V94c0 2.9-2.3 5.2-5.2 5.2H60c-2.7 0-4.9-2.1-5.2-4.7l-2.2-24.7c-.1-1.5-1.4-2.5-2.8-2.4-1.3.1-2.2 1.1-2.4 2.4l-2.2 24.7c-.2 2.7-2.5 4.7-5.2 4.7h-.5c-2.9 0-5.2-2.3-5.2-5.2V39.4c0-2.7-2-4.9-4.6-5.2L7.8 32c-2.6-.3-4.6-2.5-4.6-5.2v-.5c0-2.6 2.1-4.7 4.7-4.7h.5c19.3 1.8 33.2 2.8 41.7 2.8s22.4-.9 41.7-2.8c2.6-.2 4.9 1.6 5.2 4.3v1c-.1 2.6-2.1 4.8-4.8 5.1z"/>
                    </svg>
                </a>
            </div>
            <div class="pojo-a11y-toolbar-overlay" id="a11y-overlay">
                <p class="pojo-a11y-toolbar-title">Accessibility Tools</p>
                <ul class="pojo-a11y-toolbar-items">
                    <li>
                        <a href="#" class="pojo-a11y-btn-resize-plus" data-action="resize-plus" data-action-group="resize">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-plus-circle" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Increase Text</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-resize-minus" data-action="resize-minus" data-action-group="resize">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-minus-circle" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Decrease Text</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-grayscale" data-action="grayscale" data-action-group="schema">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-adjust" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Grayscale</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-high-contrast" data-action="high-contrast" data-action-group="schema">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-eye" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">High Contrast</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-negative-contrast" data-action="negative-contrast" data-action-group="schema">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-circle-o" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Negative Contrast</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-light-background" data-action="light-background" data-action-group="schema">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-sun-o" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Light Background</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-links-underline" data-action="links-underline" data-action-group="toggle">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-link" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Links Underline</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-readable-font" data-action="readable-font" data-action-group="toggle">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-font" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Readable Font</span>
                        </a>
                    </li>
                    <li>
                        <a href="#" class="pojo-a11y-btn-reset" data-action="reset">
                            <span class="pojo-a11y-toolbar-icon"><i class="fa fa-undo" aria-hidden="true"></i></span>
                            <span class="pojo-a11y-toolbar-text">Reset</span>
                        </a>
                    </li>
                </ul>
            </div>
        `;

        document.body.appendChild(toolbar);

        // Toggle overlay
        const toggleBtn = document.getElementById('a11y-toggle-btn');
        const overlay = document.getElementById('a11y-overlay');
        
        if (toggleBtn && overlay) {
            toggleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const expanded = toggleBtn.getAttribute('aria-expanded') === 'true' || false;
                toggleBtn.setAttribute('aria-expanded', !expanded);
                overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
            });
        }

        // Implement accessibility features
        let currentFontSize = 100; // percentage
        const body = document.body;

        overlay.addEventListener('click', (e) => {
            const target = e.target.closest('a[data-action]');
            if (!target) return;
            
            e.preventDefault();
            const action = target.dataset.action;

            switch(action) {
                case 'resize-plus':
                    currentFontSize = Math.min(currentFontSize + 10, 200);
                    body.style.fontSize = currentFontSize + '%';
                    Utils.setCookie('zra-font-size', currentFontSize);
                    break;
                    
                case 'resize-minus':
                    currentFontSize = Math.max(currentFontSize - 10, 70);
                    body.style.fontSize = currentFontSize + '%';
                    Utils.setCookie('zra-font-size', currentFontSize);
                    break;
                    
                case 'grayscale':
                    body.style.filter = body.style.filter === 'grayscale(100%)' ? 'none' : 'grayscale(100%)';
                    break;
                    
                case 'high-contrast':
                    body.classList.toggle('high-contrast');
                    break;
                    
                case 'negative-contrast':
                    body.classList.toggle('negative-contrast');
                    break;
                    
                case 'light-background':
                    body.classList.toggle('light-background');
                    break;
                    
                case 'links-underline':
                    body.classList.toggle('links-underline');
                    break;
                    
                case 'readable-font':
                    body.classList.toggle('readable-font');
                    break;
                    
                case 'reset':
                    body.style.fontSize = '';
                    body.style.filter = '';
                    body.classList.remove('high-contrast', 'negative-contrast', 'light-background', 'links-underline', 'readable-font');
                    currentFontSize = 100;
                    Utils.setCookie('zra-font-size', 100, 0);
                    break;
            }
        });

        // Load saved preferences
        const savedFontSize = Utils.getCookie('zra-font-size');
        if (savedFontSize) {
            currentFontSize = parseInt(savedFontSize);
            body.style.fontSize = currentFontSize + '%';
        }

        // Add necessary CSS
        const style = document.createElement('style');
        style.textContent = `
            .sr-only {
                position: absolute;
                width: 1px;
                height: 1px;
                padding: 0;
                margin: -1px;
                overflow: hidden;
                clip: rect(0,0,0,0);
                border: 0;
            }
            .high-contrast {
                filter: contrast(150%) brightness(110%);
            }
            .negative-contrast {
                filter: invert(100%) hue-rotate(180deg);
            }
            .light-background {
                background: #f0f7ff !important;
                color: #0f1a2a !important;
            }
            .links-underline a {
                text-decoration: underline !important;
            }
            .readable-font {
                font-family: 'Georgia', 'Times New Roman', serif !important;
            }
        `;
        document.head.appendChild(style);
    }

    // ===== SEARCH FUNCTIONALITY =====
    function initSearch() {
        const searchIcon = document.querySelector('.search-icon');
        if (!searchIcon) return;

        // Create search overlay
        const searchOverlay = document.createElement('div');
        searchOverlay.className = 'search-overlay';
        searchOverlay.innerHTML = `
            <div class="search-container">
                <button class="search-close" aria-label="Close search">&times;</button>
                <form class="search-form" action="/" method="get">
                    <input type="text" name="s" class="search-input" placeholder="Search for taxes, forms, guides..." autocomplete="off">
                    <button type="submit" class="search-submit"><i class="fa fa-search"></i> Search</button>
                </form>
                <div class="search-suggestions"></div>
            </div>
        `;

        document.body.appendChild(searchOverlay);

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .search-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.95);
                z-index: 10000;
                display: none;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s;
            }
            .search-overlay.active {
                display: flex;
                opacity: 1;
            }
            .search-container {
                width: 90%;
                max-width: 700px;
                position: relative;
            }
            .search-close {
                position: absolute;
                top: -60px;
                right: 0;
                background: none;
                border: none;
                color: #c0a062;
                font-size: 3rem;
                cursor: pointer;
                transition: 0.2s;
            }
            .search-close:hover {
                color: white;
                transform: scale(1.1);
            }
            .search-form {
                display: flex;
                gap: 10px;
            }
            .search-input {
                flex: 1;
                padding: 20px 25px;
                font-size: 1.2rem;
                border: none;
                border-radius: 50px;
                background: white;
                color: #0f1a2a;
            }
            .search-input:focus {
                outline: 3px solid #c0a062;
            }
            .search-submit {
                padding: 0 35px;
                background: #c0a062;
                color: white;
                border: none;
                border-radius: 50px;
                font-size: 1.1rem;
                font-weight: 600;
                cursor: pointer;
                transition: 0.2s;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .search-submit:hover {
                background: #a88648;
            }
            .search-suggestions {
                margin-top: 20px;
                color: white;
                font-size: 0.95rem;
            }
            @media (max-width: 768px) {
                .search-form {
                    flex-direction: column;
                }
                .search-close {
                    top: -50px;
                    font-size: 2.5rem;
                }
            }
        `;
        document.head.appendChild(style);

        // Open search
        searchIcon.addEventListener('click', (e) => {
            e.preventDefault();
            searchOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            searchOverlay.querySelector('.search-input').focus();
        });

        // Close search
        const closeBtn = searchOverlay.querySelector('.search-close');
        closeBtn.addEventListener('click', () => {
            searchOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && searchOverlay.classList.contains('active')) {
                searchOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Close on overlay click (but not on container)
        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) {
                searchOverlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Live search suggestions (demo)
        const searchInput = searchOverlay.querySelector('.search-input');
        const suggestionsDiv = searchOverlay.querySelector('.search-suggestions');

        searchInput.addEventListener('input', Utils.debounce(function() {
            const query = this.value.trim();
            if (query.length < 2) {
                suggestionsDiv.innerHTML = '';
                return;
            }

            // Demo suggestions - in production this would be an API call
            const suggestions = [
                'PAYE calculator',
                'Motor vehicle tax',
                'VAT return',
                'TPIN application',
                'Customs tariff',
                'Tax clearance'
            ].filter(item => item.toLowerCase().includes(query.toLowerCase()));

            if (suggestions.length > 0) {
                suggestionsDiv.innerHTML = '<strong>Suggestions:</strong> ' + suggestions.join(' · ');
            } else {
                suggestionsDiv.innerHTML = '';
            }
        }, 300));
    }

    // ===== FORM VALIDATION & HANDLING =====
    function initForms() {
        const forms = document.querySelectorAll('form:not(.search-form)');
        
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                // Basic validation
                let isValid = true;
                const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
                
                inputs.forEach(input => {
                    if (!input.value.trim()) {
                        isValid = false;
                        input.style.borderColor = '#dc3545';
                        
                        // Add error message if not exists
                        let error = input.parentNode.querySelector('.error-message');
                        if (!error) {
                            error = document.createElement('span');
                            error.className = 'error-message';
                            error.style.color = '#dc3545';
                            error.style.fontSize = '0.85rem';
                            error.textContent = 'This field is required';
                            input.parentNode.appendChild(error);
                        }
                    } else {
                        input.style.borderColor = '';
                        const error = input.parentNode.querySelector('.error-message');
                        if (error) error.remove();
                    }
                });

                if (isValid) {
                    // Simulate form submission
                    const submitBtn = form.querySelector('[type="submit"]');
                    const originalText = submitBtn.textContent;
                    
                    submitBtn.disabled = true;
                    submitBtn.textContent = 'Sending...';
                    
                    // Simulate API call
                    setTimeout(() => {
                        alert('Form submitted successfully! (Demo)');
                        submitBtn.disabled = false;
                        submitBtn.textContent = originalText;
                        form.reset();
                    }, 1000);
                }
            });
        });
    }

    // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // ===== LOAD MORE / INFINITE SCROLL (for news) =====
    function initInfiniteScroll() {
        const loadMoreBtn = document.querySelector('.load-more-btn');
        if (!loadMoreBtn) return;

        let currentPage = 1;
        const container = document.querySelector('.posts-container');

        loadMoreBtn.addEventListener('click', () => {
            currentPage++;
            
            // Show loading state
            loadMoreBtn.textContent = 'Loading...';
            loadMoreBtn.disabled = true;

            // Simulate AJAX request
            setTimeout(() => {
                // Create dummy content
                const dummy = document.createElement('div');
                dummy.className = 'post-item';
                dummy.innerHTML = `
                    <h3>New post ${currentPage}</h3>
                    <p>This is dynamically loaded content for page ${currentPage}.</p>
                `;
                
                if (container) {
                    container.appendChild(dummy);
                }

                loadMoreBtn.textContent = 'Load More';
                loadMoreBtn.disabled = false;

                if (currentPage >= 5) {
                    loadMoreBtn.style.display = 'none';
                }
            }, 800);
        });
    }

    // ===== INITIALIZE EVERYTHING =====
    function init() {
        // Core functionality
        initAnalytics();
        initStickyHeader();
        initMobileMenu();
        initDropdownMenus();
        initChatbot();
        initAccessibilityToolbar();
        initSearch();
        initForms();
        initSmoothScroll();
        initInfiniteScroll();

        // Dispatch ready event
        Utils.dispatchEvent('zra:ready');

        console.log('ZRA JavaScript initialized successfully');
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // ===== EXPOSE UTILITIES FOR DEBUGGING (optional) =====
    window.ZRA = {
        utils: Utils,
        config: CONFIG,
        version: '1.0.0'
    };

})();