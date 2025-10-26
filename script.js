// Auction Data with persistent storage
let auctionData = JSON.parse(localStorage.getItem('auctionData')) || [
    {
        id: 1,
        title: "Vibrant Harmony",
        artist: "Mahek Sanghavi",
        image: "https://images.unsplash.com/photo-1579546929662-711aa81148cf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        currentBid: 320,
        minBid: 350,
        timeLeft: "2d 5h",
        bids: [
            { bidder: "John D.", amount: 320, time: "2 hours ago" },
            { bidder: "Sarah M.", amount: 300, time: "5 hours ago" },
            { bidder: "Mike R.", amount: 280, time: "1 day ago" }
        ]
    },
    {
        id: 2,
        title: "Serene Contemplation",
        artist: "Jeel Shah",
        image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        currentBid: 480,
        minBid: 500,
        timeLeft: "1d 8h",
        bids: [
            { bidder: "Emma L.", amount: 480, time: "1 hour ago" },
            { bidder: "David K.", amount: 450, time: "3 hours ago" },
            { bidder: "Lisa T.", amount: 420, time: "1 day ago" }
        ]
    },
    {
        id: 3,
        title: "Mountain Solitude",
        artist: "Mahek Sanghavi",
        image: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        currentBid: 275,
        minBid: 300,
        timeLeft: "3d 12h",
        bids: [
            { bidder: "Tom B.", amount: 275, time: "4 hours ago" },
            { bidder: "Anna S.", amount: 250, time: "1 day ago" }
        ]
    },
    {
        id: 4,
        title: "Urban Rhythm",
        artist: "Jeel Shah",
        image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        currentBid: 520,
        minBid: 550,
        timeLeft: "4h 22m",
        bids: [
            { bidder: "Robert P.", amount: 520, time: "30 minutes ago" },
            { bidder: "Maria G.", amount: 500, time: "1 hour ago" },
            { bidder: "James W.", amount: 480, time: "2 hours ago" }
        ]
    }
];

// Current user state with guest support
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || { 
    name: 'Guest', 
    isGuest: true,
    fullName: 'Guest User'
};
let currentAuction = null;
let bidUpdateInterval = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    loadAuctionItems();
    setupEventListeners();
    startCountdownTimers();
    updateAuthButtons();
    setupScrollSpy();
    startRealTimeUpdates();
}

function loadAuctionItems() {
    const grid = document.getElementById('auctionsGrid');
    if (grid) {
        grid.innerHTML = '';
        auctionData.forEach(auction => {
            const card = createAuctionCard(auction);
            grid.appendChild(card);
        });
    }
}

function createAuctionCard(auction) {
    const card = document.createElement('div');
    card.className = 'auction-card';
    card.innerHTML = `
        <img src="${auction.image}" alt="${auction.title}" class="auction-image">
        <div class="auction-details">
            <h3>${auction.title}</h3>
            <p class="artist">By ${auction.artist}</p>
            <div class="bid-info">
                <span class="current-bid">$${auction.currentBid}</span>
                <span class="time-left">${auction.timeLeft} left</span>
            </div>
            <button class="bid-button" data-id="${auction.id}">Place Bid</button>
        </div>
    `;
    return card;
}

function setupEventListeners() {
    // Navigation smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if(targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
                
                // Update active nav link
                updateActiveNavLink(targetId);
            }
        });
    });

    // Auth buttons
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const guestLoginBtn = document.getElementById('guestLoginBtn');
    
    if (loginBtn) loginBtn.addEventListener('click', () => openModal('loginModal'));
    if (registerBtn) registerBtn.addEventListener('click', () => openModal('registerModal'));
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (guestLoginBtn) guestLoginBtn.addEventListener('click', handleGuestLogin);

    // Hero buttons
    const exploreBtn = document.getElementById('exploreBtn');
    const howItWorksBtn = document.getElementById('howItWorksBtn');
    
    if (exploreBtn) exploreBtn.addEventListener('click', () => {
        document.getElementById('featured').scrollIntoView({ behavior: 'smooth' });
    });

    if (howItWorksBtn) howItWorksBtn.addEventListener('click', () => {
        openModal('howItWorksModal');
    });

    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', closeModal);
    });

    // Modal switches
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    const continueAsGuest = document.getElementById('continueAsGuest');
    
    if (switchToRegister) switchToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
        openModal('registerModal');
    });

    if (switchToLogin) switchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        closeModal();
        openModal('loginModal');
    });

    if (continueAsGuest) continueAsGuest.addEventListener('click', (e) => {
        e.preventDefault();
        handleGuestLogin();
    });

    // Form submissions
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const contactForm = document.getElementById('contactForm');
    const newsletterForm = document.getElementById('newsletterForm');
    const bidForm = document.getElementById('bidForm');
    
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (contactForm) contactForm.addEventListener('submit', handleContact);
    if (newsletterForm) newsletterForm.addEventListener('submit', handleNewsletter);
    if (bidForm) bidForm.addEventListener('submit', handleBid);

    // Bid button delegation
    const auctionsGrid = document.getElementById('auctionsGrid');
    if (auctionsGrid) {
        auctionsGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('bid-button')) {
                const auctionId = parseInt(e.target.getAttribute('data-id'));
                openBidModal(auctionId);
            }
        });
    }

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeModal();
        }
    });
}

function handleGuestLogin() {
    currentUser = { 
        name: 'Guest_' + Math.random().toString(36).substr(2, 5),
        isGuest: true,
        fullName: 'Guest User'
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    closeModal();
    showNotification('Welcome! You can now place bids as a guest.', 'success');
    updateAuthButtons();
}

function startRealTimeUpdates() {
    // Simulate real-time bid updates from other users
    bidUpdateInterval = setInterval(() => {
        if (Math.random() < 0.3) { // 30% chance of new bid every 10 seconds
            simulateOtherUserBid();
        }
    }, 10000);

    // Check for updates from localStorage (other tabs)
    window.addEventListener('storage', (e) => {
        if (e.key === 'auctionData') {
            const newData = JSON.parse(e.newValue);
            if (JSON.stringify(newData) !== JSON.stringify(auctionData)) {
                auctionData = newData;
                loadAuctionItems();
                showNotification('New bid placed!', 'info');
            }
        }
    });
}

function simulateOtherUserBid() {
    const randomAuction = auctionData[Math.floor(Math.random() * auctionData.length)];
    const bidIncrease = Math.floor(Math.random() * 50) + 10;
    const newBid = randomAuction.currentBid + bidIncrease;
    
    const otherUsers = ['ArtLover', 'CollectorPro', 'GalleryFan', 'BidMaster', 'ArtEnthusiast'];
    const randomUser = otherUsers[Math.floor(Math.random() * otherUsers.length)];
    
    randomAuction.bids.unshift({
        bidder: randomUser,
        amount: newBid,
        time: 'Just now'
    });
    
    randomAuction.currentBid = newBid;
    randomAuction.minBid = newBid + 20;
    
    saveAuctionData();
    updateAuctionDisplay(randomAuction.id);
    
    // Show notification if user is viewing this auction
    if (currentAuction && currentAuction.id === randomAuction.id) {
        showNotification(`New bid: $${newBid} by ${randomUser}`, 'info');
        updateBidModal();
    }
}

function saveAuctionData() {
    localStorage.setItem('auctionData', JSON.stringify(auctionData));
}

function openBidModal(auctionId) {
    currentAuction = auctionData.find(a => a.id === auctionId);
    if (!currentAuction) return;

    const modal = document.getElementById('bidModal');
    if (modal) {
        updateBidModal();
        openModal('bidModal');
    }
}

function updateBidModal() {
    if (!currentAuction) return;
    
    document.getElementById('bidItemTitle').textContent = `Place Bid: ${currentAuction.title}`;
    document.getElementById('currentBidAmount').textContent = currentAuction.currentBid;
    document.getElementById('minBidAmount').textContent = currentAuction.minBid;
    document.getElementById('bidAmount').value = currentAuction.minBid;
    document.getElementById('bidAmount').min = currentAuction.minBid;

    // Load bid history
    const bidHistoryList = document.getElementById('bidHistoryList');
    bidHistoryList.innerHTML = '';
    
    if (currentAuction.bids.length === 0) {
        bidHistoryList.innerHTML = '<p>No bids yet</p>';
    } else {
        currentAuction.bids.forEach(bid => {
            const bidItem = document.createElement('div');
            bidItem.className = 'bid-history-item';
            bidItem.innerHTML = `
                <strong>${bid.bidder}</strong>: $${bid.amount} <small>(${bid.time})</small>
            `;
            bidHistoryList.appendChild(bidItem);
        });
    }
}

function handleBid(e) {
    e.preventDefault();
    const bidAmount = parseFloat(document.getElementById('bidAmount').value);
    const minBid = currentAuction.minBid;

    if (bidAmount < minBid) {
        showNotification(`Bid must be at least $${minBid}`, 'error');
        return;
    }

    // Simulate bid placement
    showNotification('Placing your bid...', 'info');
    
    setTimeout(() => {
        // Update auction data
        currentAuction.bids.unshift({
            bidder: currentUser.name,
            amount: bidAmount,
            time: 'Just now'
        });
        
        currentAuction.currentBid = bidAmount;
        currentAuction.minBid = bidAmount + 20;
        
        // Save to localStorage
        saveAuctionData();
        
        // Update the UI
        updateAuctionDisplay(currentAuction.id);
        updateBidModal();
        showNotification(`Bid of $${bidAmount} placed successfully!`, 'success');
    }, 1000);
}

function updateAuctionDisplay(auctionId) {
    const auction = auctionData.find(a => a.id === auctionId);
    const bidButton = document.querySelector(`.bid-button[data-id="${auctionId}"]`);
    if (bidButton) {
        const card = bidButton.closest('.auction-card');
        const currentBidElement = card.querySelector('.current-bid');
        
        if (currentBidElement) {
            currentBidElement.textContent = `$${auction.currentBid}`;
        }
    }
}

function updateAuthButtons() {
    const authButtons = document.querySelector('.auth-buttons');
    if (authButtons) {
        if (currentUser && !currentUser.isGuest) {
            authButtons.innerHTML = `
                <span class="welcome-user">Welcome, ${currentUser.fullName || currentUser.name}</span>
                <button class="btn btn-outline" id="logoutBtn">Logout</button>
            `;
            document.getElementById('logoutBtn').addEventListener('click', handleLogout);
        } else if (currentUser && currentUser.isGuest) {
            authButtons.innerHTML = `
                <span class="welcome-user">Welcome, Guest</span>
                <button class="btn btn-outline" id="loginBtn">Login</button>
                <button class="btn btn-primary" id="registerBtn">Register</button>
            `;
            document.getElementById('loginBtn').addEventListener('click', () => openModal('loginModal'));
            document.getElementById('registerBtn').addEventListener('click', () => openModal('registerModal'));
        } else {
            authButtons.innerHTML = `
                <button class="btn btn-outline" id="guestLoginBtn">Continue as Guest</button>
                <button class="btn btn-outline" id="loginBtn">Login</button>
                <button class="btn btn-primary" id="registerBtn">Register</button>
            `;
            document.getElementById('guestLoginBtn').addEventListener('click', handleGuestLogin);
            document.getElementById('loginBtn').addEventListener('click', () => openModal('loginModal'));
            document.getElementById('registerBtn').addEventListener('click', () => openModal('registerModal'));
        }
    }
}

function handleLogout() {
    currentUser = { 
        name: 'Guest', 
        isGuest: true,
        fullName: 'Guest User'
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    updateAuthButtons();
    showNotification('Logged out successfully', 'success');
}

function showNotification(message, type = 'info') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type === 'error' ? 'error' : ''}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);

    // Hide and remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

function startCountdownTimers() {
    // Update countdown every minute
    setInterval(() => {
        document.querySelectorAll('.time-left').forEach(element => {
            const text = element.textContent;
            // Simple countdown simulation - in real app, calculate actual time
            if (text.includes('h') && text.includes('m')) {
                const hours = parseInt(text.split('h')[0]);
                const minutes = parseInt(text.split('h')[1].split('m')[0]);
                
                if (minutes > 0) {
                    element.textContent = text.replace(`${hours}h ${minutes}m`, `${hours}h ${minutes - 1}m`);
                } else if (hours > 0) {
                    element.textContent = text.replace(`${hours}h 0m`, `${hours - 1}h 59m`);
                }
            }
        });
    }, 60000); // Update every minute
}

function setupScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -80% 0px',
        threshold: 0
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                updateActiveNavLink('#' + id);
            }
        });
    }, observerOptions);
    
    sections.forEach(section => {
        observer.observe(section);
    });
}

function updateActiveNavLink(targetId) {
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === targetId) {
            link.classList.add('active');
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

function handleLogin(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = formData.get('email');
    const password = formData.get('password');

    // Simulate login process
    showNotification('Logging in...', 'info');
    
    setTimeout(() => {
        currentUser = {
            name: email.split('@')[0], // Use username from email
            email: email,
            fullName: 'Demo User', // Default name
            isGuest: false
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        closeModal();
        showNotification('Login successful!', 'success');
        updateAuthButtons();
    }, 1500);
}

function handleRegister(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }

    // Simulate registration process
    showNotification('Creating account...', 'info');
    
    setTimeout(() => {
        currentUser = { 
            name: email.split('@')[0],
            email: email,
            fullName: name,
            isGuest: false
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        closeModal();
        showNotification('Registration successful!', 'success');
        updateAuthButtons();
    }, 1500);
}

function handleContact(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const subject = formData.get('subject');
    const message = formData.get('message');

    // Simulate form submission
    showNotification('Sending message...', 'info');
    
    setTimeout(() => {
        e.target.reset();
        showNotification('Message sent successfully! We will get back to you soon.', 'success');
    }, 1500);
}

function handleNewsletter(e) {
    e.preventDefault();
    const email = document.getElementById('newsletterEmail').value;
    
    showNotification('Subscribing to newsletter...', 'info');
    
    setTimeout(() => {
        e.target.reset();
        showNotification('Thank you for subscribing to our newsletter!', 'success');
    }, 1000);
}

// Utility function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Add some sample interactions when the page loads
window.addEventListener('load', () => {
    // Simulate some initial activity
    setTimeout(() => {
        if (Math.random() > 0.5) {
            showNotification('New auction starting soon!', 'info');
        }
    }, 3000);
});

// Enhanced smooth scrolling with offset
function smoothScrollTo(targetId) {
    const target = document.querySelector(targetId);
    if (target) {
        const offset = 80;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Add loading states for buttons
document.addEventListener('submit', (e) => {
    const button = e.target.querySelector('button[type="submit"]');
    if (button) {
        const originalText = button.textContent;
        button.innerHTML = '<div class="loading"></div>';
        button.disabled = true;
        
        // Revert after form processing (simulated)
        setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
        }, 1500);
    }
});

// Clean up intervals when page unloads
window.addEventListener('beforeunload', () => {
    if (bidUpdateInterval) {
        clearInterval(bidUpdateInterval);
    }
});