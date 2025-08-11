// Global variables
let selectedGame = '';
let selectedPaymentMethod = '';
let uploadedImage = null;
let gamePrices = {};

// DOM elements
const modal = document.getElementById('paymentModal');
const buyButtons = document.querySelectorAll('.buy-button');
const closeBtn = document.querySelector('.close');
const paymentMethods = document.querySelectorAll('.payment-method');
const nextStepBtn = document.getElementById('nextStep');
const submitOrderBtn = document.getElementById('submitOrder');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('screenshot');
const gameIdInput = document.getElementById('gameId');

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    createBackgroundEffects();
    loadGamePrices();
});

function initializeEventListeners() {
    // Buy button clicks
    buyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const gameCard = this.closest('.game-card');
            selectedGame = gameCard.dataset.game;
            openModal();
        });
    });

    // Close modal
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    // Payment method selection
    paymentMethods.forEach(method => {
        method.addEventListener('click', function() {
            selectPaymentMethod(this);
        });
    });

    // Next step button
    nextStepBtn.addEventListener('click', goToStep2);

    // File upload
    fileInput.addEventListener('change', handleFileUpload);
    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('drop', handleDrop);

    // Submit order
    submitOrderBtn.addEventListener('click', submitOrder);

    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function openModal() {
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    resetModal();
}

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    resetModal();
}

function resetModal() {
    // Reset to step 1
    document.getElementById('step1').style.display = 'block';
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step3').style.display = 'none';
    
    // Reset selections
    selectedPaymentMethod = '';
    uploadedImage = null;
    
    // Reset UI
    paymentMethods.forEach(method => {
        method.classList.remove('selected');
    });
    nextStepBtn.disabled = true;
    gameIdInput.value = '';
    document.getElementById('imagePreview').innerHTML = '';
}

function selectPaymentMethod(methodElement) {
    // Remove previous selection
    paymentMethods.forEach(method => {
        method.classList.remove('selected');
    });
    
    // Add selection to clicked method
    methodElement.classList.add('selected');
    selectedPaymentMethod = methodElement.dataset.method;
    
    // Enable next button
    nextStepBtn.disabled = false;
    
    // Add click animation
    methodElement.style.transform = 'scale(0.95)';
    setTimeout(() => {
        methodElement.style.transform = 'scale(1.02)';
    }, 150);
}

function goToStep2() {
    document.getElementById('step1').style.display = 'none';
    document.getElementById('step2').style.display = 'block';
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        uploadedImage = file;
        displayImagePreview(file);
    }
}

function handleDragOver(event) {
    event.preventDefault();
    uploadArea.style.borderColor = '#00d4ff';
    uploadArea.style.background = 'rgba(0, 212, 255, 0.1)';
}

function handleDrop(event) {
    event.preventDefault();
    uploadArea.style.borderColor = 'rgba(0, 212, 255, 0.5)';
    uploadArea.style.background = 'transparent';
    
    const files = event.dataTransfer.files;
    if (files.length > 0 && files[0].type.startsWith('image/')) {
        uploadedImage = files[0];
        displayImagePreview(files[0]);
    }
}

function displayImagePreview(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('imagePreview');
        preview.innerHTML = `
            <div class="image-preview-container">
                <img src="${e.target.result}" alt="Screenshot Preview" style="max-width: 100%; max-height: 200px; border-radius: 10px; margin-top: 15px;">
                <p style="margin-top: 10px; color: #00ff88;">✓ تم رفع الصورة بنجاح</p>
            </div>
        `;
    };
    reader.readAsDataURL(file);
}

function submitOrder() {
    // Validate inputs
    if (!uploadedImage) {
        showNotification('يرجى رفع صورة التحويل', 'error');
        return;
    }
    
    if (!gameIdInput.value.trim()) {
        showNotification('يرجى إدخال معرف اللعبة أو الحساب', 'error');
        return;
    }
    
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    if (!phoneNumber) {
        showNotification('يرجى إدخال رقم الهاتف المحول منه', 'error');
        return;
    }
    
    // Generate order ID
    const orderId = generateOrderId();
    
    // Convert screenshot to base64 and save order
    const reader = new FileReader();
    reader.onload = function(e) {
        // Create order object with base64 screenshot
        const order = {
            id: orderId,
            game: selectedGame,
            amount: window.selectedPackage ? window.selectedPackage.amount : 'غير محدد',
            price: window.selectedPackage ? window.selectedPackage.price : 'غير محدد',
            paymentMethod: selectedPaymentMethod,
            gameId: gameIdInput.value.trim(),
            phoneNumber: phoneNumber,
            screenshot: e.target.result, // Base64 data URL
            timestamp: new Date().toISOString(),
            status: 'pending'
        };
        
        // Save order
        saveOrder(order);
        
        // Show success step
        document.getElementById('step2').style.display = 'none';
        document.getElementById('step3').style.display = 'block';
        document.getElementById('orderId').textContent = orderId;
        
        // Add success animation
        setTimeout(() => {
            const successIcon = document.querySelector('.success-message i');
            if (successIcon) {
                successIcon.style.animation = 'pulse 1s ease-in-out';
            }
        }, 500);
    };
    reader.readAsDataURL(uploadedImage);
}

function generateOrderId() {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `MS${timestamp}${random}`.slice(-10);
}

function saveOrder(order) {
    // Get existing orders from localStorage
    let orders = JSON.parse(localStorage.getItem('masterStoreOrders') || '[]');
    
    // Add new order with screenshot as base64
    orders.push(order);
    
    // Save back to localStorage
    localStorage.setItem('masterStoreOrders', JSON.stringify(orders));
    
    console.log('Order saved:', order);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add notification styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? 'rgba(255, 0, 110, 0.9)' : 'rgba(0, 212, 255, 0.9)'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        backdrop-filter: blur(10px);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function createBackgroundEffects() {
    // Create floating particles
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles-container';
    particlesContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
    `;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(0, 212, 255, 0.3);
            border-radius: 50%;
            animation: floatParticle ${5 + Math.random() * 10}s linear infinite;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation-delay: ${Math.random() * 5}s;
        `;
        particlesContainer.appendChild(particle);
    }
    
    document.body.appendChild(particlesContainer);
}

// Add CSS animations for particles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes floatParticle {
        0% {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 1;
        }
        90% {
            opacity: 1;
        }
        100% {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
        }
    }
    
    @keyframes pulse {
        0%, 100% {
            transform: scale(1);
        }
        50% {
            transform: scale(1.1);
        }
    }
`;
document.head.appendChild(style);

// Add scroll effects
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const parallax = document.querySelector('.hero');
    const speed = scrolled * 0.5;
    
    if (parallax) {
        parallax.style.transform = `translateY(${speed}px)`;
    }
    
    // Update navbar on scroll
    const navbar = document.querySelector('.navbar');
    if (scrolled > 100) {
        navbar.style.background = 'rgba(0, 0, 0, 0.8)';
        navbar.style.backdropFilter = 'blur(20px)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.1)';
        navbar.style.backdropFilter = 'blur(20px)';
    }
});

// Add intersection observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease forwards';
        }
    });
}, observerOptions);

// Observe game cards
document.querySelectorAll('.game-card').forEach(card => {
    observer.observe(card);
});

// Add fadeInUp animation
const fadeInUpStyle = document.createElement('style');
fadeInUpStyle.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(fadeInUpStyle);


// Load game prices from admin settings
function loadGamePrices() {
    const savedPrices = localStorage.getItem('websitePrices') || localStorage.getItem('masterStorePrices');
    if (savedPrices) {
        gamePrices = JSON.parse(savedPrices);
        updatePricesDisplay();
    }
}

function updatePricesDisplay() {
    // Update Free Fire prices
    if (gamePrices.freefire) {
        const freefireCard = document.querySelector('[data-game="freefire"] .prices');
        if (freefireCard) {
            freefireCard.innerHTML = gamePrices.freefire.map(price => 
                `<div class="price-item">${price.amount} - ${price.value} جنيه</div>`
            ).join('');
        }
    }
    
    // Update PUBG prices
    if (gamePrices.pubg) {
        const pubgCard = document.querySelector('[data-game="pubg"] .prices');
        if (pubgCard) {
            pubgCard.innerHTML = gamePrices.pubg.map(price => 
                `<div class="price-item">${price.amount} - ${price.value} جنيه</div>`
            ).join('');
        }
    }
    
    // Update TikTok prices
    if (gamePrices.tiktok) {
        const tiktokCard = document.querySelector('[data-game="tiktok"] .prices');
        if (tiktokCard) {
            tiktokCard.innerHTML = gamePrices.tiktok.map(price => 
                `<div class="price-item">${price.amount} - ${price.value} جنيه</div>`
            ).join('');
        }
    }
    
    // Update Roblox prices
    if (gamePrices.roblox) {
        const robloxCard = document.querySelector('[data-game="roblox"] .prices');
        if (robloxCard) {
            robloxCard.innerHTML = gamePrices.roblox.map(price => 
                `<div class="price-item">${price.amount} - ${price.value} جنيه</div>`
            ).join('');
        }
    }
}

// Check for price updates periodically
setInterval(() => {
    loadGamePrices();
}, 5000); // Check every 5 seconds


// تكامل البيانات المركزية مع واجهة المستخدم

// تحديث أرقام الدفع من البيانات المركزية
function updatePaymentNumbersInUI() {
    const paymentNumbers = getPaymentNumbers();
    
    // تحديث أرقام فودافون
    const vodafoneElements = document.querySelectorAll('.vodafone-number');
    vodafoneElements.forEach(el => {
        el.textContent = paymentNumbers.vodafone;
    });
    
    // تحديث أرقام أورانج
    const orangeElements = document.querySelectorAll('.orange-number');
    orangeElements.forEach(el => {
        el.textContent = paymentNumbers.orange;
    });
}

// تحديث الأسعار في بطاقات الألعاب
function updateGameCardPrices() {
    const gameCards = document.querySelectorAll('.game-card');
    
    gameCards.forEach(card => {
        const gameType = card.getAttribute('data-game');
        if (gameType) {
            const prices = getPrices(gameType);
            const pricesContainer = card.querySelector('.prices');
            
            if (pricesContainer && prices.length > 0) {
                // عرض أول 3 أسعار فقط في البطاقة
                const displayPrices = prices.slice(0, 3);
                pricesContainer.innerHTML = displayPrices.map(price => 
                    `<div class="price-item">${price.amount} - ${price.price} جنيه</div>`
                ).join('');
            }
        }
    });
}

// تحديث دالة buyPackage لحفظ البيانات الصحيحة
function buyPackage(game, packageData) {
    selectedGame = game;
    window.selectedPackage = packageData;
    
    // إظهار نافذة الدفع
    document.getElementById('paymentModal').style.display = 'block';
    
    // تحديث معلومات اللعبة في النافذة
    document.getElementById('selectedGame').textContent = getGameName(game);
    document.getElementById('selectedPackage').textContent = `${packageData.amount} - ${packageData.price} جنيه`;
}

// تحديث البيانات عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // تحديث أرقام الدفع
    if (typeof updatePaymentNumbersInUI === 'function') {
        updatePaymentNumbersInUI();
    }
    
    // تحديث أسعار بطاقات الألعاب
    if (typeof updateGameCardPrices === 'function') {
        updateGameCardPrices();
    }
});

