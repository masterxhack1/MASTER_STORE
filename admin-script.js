// Global variables
let currentUser = null;
let orders = [];
let filteredOrders = [];
let gamePrices = {};
let currentEditingPrice = null;
let currentEditingGame = null;

// DOM elements
const loginModal = document.getElementById('loginModal');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('loginForm');
const navItems = document.querySelectorAll('.nav-item:not(.logout)');
const logoutBtn = document.querySelector('.nav-item.logout');
const ordersContainer = document.getElementById('ordersContainer');
const statusFilter = document.getElementById('statusFilter');
const orderModal = document.getElementById('orderModal');
const priceModal = document.getElementById('priceModal');
const priceForm = document.getElementById('priceForm');
const closeBtn = document.querySelector('.close');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    checkAuthStatus();
    loadOrders();
    loadGamePrices();
});

function initializeEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            switchSection(section);
            updateActiveNav(this);
        });
    });
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Filter
    statusFilter.addEventListener('change', filterOrders);
    
    // Price form
    priceForm.addEventListener('submit', savePriceData);
    
    // Modal close
    closeBtn.addEventListener('click', () => {
        orderModal.style.display = 'none';
    });
    
    window.addEventListener('click', function(event) {
        if (event.target === orderModal) {
            orderModal.style.display = 'none';
        }
    });
}

function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (in real app, this would be server-side)
    if (username === 'admin' && password === 'admin123') {
        currentUser = { username: 'admin', role: 'administrator' };
        localStorage.setItem('adminAuth', JSON.stringify(currentUser));
        
        loginModal.style.display = 'none';
        dashboard.style.display = 'flex';
        
        loadOrders();
        loadGamePrices();
        updateStatistics();
        
        showNotification('تم تسجيل الدخول بنجاح', 'success');
    } else {
        showNotification('اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('adminAuth');
    
    loginModal.style.display = 'flex';
    dashboard.style.display = 'none';
    
    // Reset form
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    
    showNotification('تم تسجيل الخروج بنجاح', 'info');
}

function checkAuthStatus() {
    const savedAuth = localStorage.getItem('adminAuth');
    
    if (savedAuth) {
        currentUser = JSON.parse(savedAuth);
        loginModal.style.display = 'none';
        dashboard.style.display = 'flex';
    } else {
        loginModal.style.display = 'flex';
        dashboard.style.display = 'none';
    }
}

function switchSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + 'Section');
    if (targetSection) {
        targetSection.style.display = 'block';
    }
    
    // Update page title
    const titles = {
        'orders': 'طلبات الشحن',
        'statistics': 'الإحصائيات',
        'prices': 'إدارة الأسعار',
        'settings': 'الإعدادات'
    };
    
    document.getElementById('pageTitle').textContent = titles[sectionName] || 'لوحة الإدارة';
}

function updateActiveNav(activeItem) {
    navItems.forEach(item => {
        item.classList.remove('active');
    });
    activeItem.classList.add('active');
}

function loadOrders() {
    // Get orders from localStorage (simulating backend)
    const savedOrders = localStorage.getItem('masterStoreOrders');
    orders = savedOrders ? JSON.parse(savedOrders) : [];
    
    // Add some demo orders if none exist
    if (orders.length === 0) {
        orders = generateDemoOrders();
        localStorage.setItem('masterStoreOrders', JSON.stringify(orders));
    }
    
    filteredOrders = [...orders];
    renderOrders();
    updateStatistics();
}

function generateDemoOrders() {
    const demoOrders = [
        {
            id: 'MS1234567890',
            game: 'freefire',
            gameId: 'FF123456789',
            paymentMethod: 'vodafone',
            screenshot: 'demo_screenshot_1.jpg',
            timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
            status: 'pending',
            amount: 20
        },
        {
            id: 'MS1234567891',
            game: 'pubg',
            gameId: 'PUBG987654321',
            paymentMethod: 'orange',
            screenshot: 'demo_screenshot_2.jpg',
            timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hour ago
            status: 'pending',
            amount: 25
        },
        {
            id: 'MS1234567892',
            game: 'tiktok',
            gameId: 'TT555666777',
            paymentMethod: 'vodafone',
            screenshot: 'demo_screenshot_3.jpg',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
            status: 'completed',
            amount: 15
        }
    ];
    
    return demoOrders;
}

function renderOrders() {
    if (filteredOrders.length === 0) {
        ordersContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>لا توجد طلبات</h3>
                <p>لم يتم العثور على أي طلبات بالمعايير المحددة</p>
            </div>
        `;
        return;
    }
    
    ordersContainer.innerHTML = filteredOrders.map(order => createOrderCard(order)).join('');
    
    // Add event listeners to action buttons
    addOrderEventListeners();
}

function createOrderCard(order) {
    const gameNames = {
        'freefire': 'Free Fire',
        'pubg': 'PUBG Mobile',
        'tiktok': 'TikTok',
        'roblox': 'Roblox',
        'fc-mobile': 'FC Mobile',
        'fc-points': 'FC Points',
        'pes': 'PES eFootball'
    };
    
    const paymentNames = {
        'vodafone': 'فودافون كاش',
        'orange': 'أورانج كاش'
    };
    
    const statusNames = {
        'pending': 'معلق',
        'completed': 'مكتمل',
        'cancelled': 'ملغي'
    };
    
    const timeAgo = getTimeAgo(order.timestamp);
    
    return `
        <div class="order-card glassmorphism" data-order-id="${order.id}">
            <div class="order-header">
                <div class="order-id">#${order.id}</div>
                <div class="order-status ${order.status}">${statusNames[order.status]}</div>
            </div>
            
            <div class="order-content">
                <div class="order-screenshot">
                    <img src="${order.screenshot || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjMDBkNGZmIiBmaWxsLW9wYWNpdHk9IjAuMiIvPgo8dGV4dCB4PSI1MCIgeT0iNTUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzAwZDRmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+U2NyZWVuc2hvdDwvdGV4dD4KPC9zdmc+'}" 
                         alt="Screenshot" 
                         onclick="viewScreenshot('${order.id}')"
                         style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; cursor: pointer;">
                    <p style="font-size: 0.8rem; margin-top: 5px; color: rgba(255,255,255,0.6);">اضغط للعرض</p>
                </div>
                
                <div class="order-details">
                    <div class="detail-item">
                        <span class="detail-label">اللعبة:</span>
                        <span class="detail-value">${gameNames[order.game] || order.game}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">الكمية:</span>
                        <span class="detail-value">${order.amount || 'غير محدد'}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">السعر:</span>
                        <span class="detail-value">${order.price || 'غير محدد'} جنيه</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">معرف اللعبة:</span>
                        <span class="detail-value">${order.gameId}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">طريقة الدفع:</span>
                        <span class="detail-value">${paymentNames[order.paymentMethod]}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">الوقت:</span>
                        <span class="detail-value">${timeAgo}</span>
                    </div>
                </div>
                
                <div class="order-actions">
                    ${order.status === 'pending' ? `
                        <button class="action-btn complete-btn" onclick="completeOrder('${order.id}')">
                            <i class="fas fa-check"></i>
                            تم الشحن
                        </button>
                        <button class="action-btn cancel-btn" onclick="cancelOrder('${order.id}')">
                            <i class="fas fa-times"></i>
                            إلغاء الشحن
                        </button>
                    ` : ''}
                    <button class="action-btn view-btn" onclick="viewOrderDetails('${order.id}')">
                        <i class="fas fa-eye"></i>
                        عرض التفاصيل
                    </button>
                </div>
            </div>
        </div>
    `;
}

function addOrderEventListeners() {
    // Event listeners are added via onclick attributes in the HTML
    // This function can be used for additional event listeners if needed
}

function completeOrder(orderId) {
    const orderIndex = orders.findIndex(order => order.id === orderId);
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'completed';
        orders[orderIndex].completedAt = new Date().toISOString();
        
        // Save to localStorage
        localStorage.setItem('masterStoreOrders', JSON.stringify(orders));
        
        // Refresh display
        loadOrders();
        
        showNotification('تم إكمال الطلب بنجاح', 'success');
    }
}

function cancelOrder(orderId) {
    const orderIndex = orders.findIndex(order => order.id === orderId);
    if (orderIndex !== -1) {
        orders[orderIndex].status = 'cancelled';
        orders[orderIndex].cancelledAt = new Date().toISOString();
        
        // Save to localStorage
        localStorage.setItem('masterStoreOrders', JSON.stringify(orders));
        
        // Refresh display
        loadOrders();
        
        showNotification('تم إلغاء الطلب', 'info');
    }
}

function viewScreenshot(orderId) {
    const order = orders.find(order => order.id === orderId);
    if (order) {
        // In a real implementation, this would show the actual screenshot
        showNotification('عرض لقطة الشاشة للطلب #' + orderId, 'info');
    }
}

function viewOrderDetails(orderId) {
    const order = orders.find(order => order.id === orderId);
    if (order) {
        const gameNames = {
            'freefire': 'Free Fire',
            'pubg': 'PUBG Mobile',
            'tiktok': 'TikTok',
            'roblox': 'Roblox',
            'fc-mobile': 'FC Mobile',
            'fc-points': 'FC Points',
            'pes': 'PES eFootball'
        };
        
        const paymentNames = {
            'vodafone': 'فودافون كاش',
            'orange': 'أورانج كاش'
        };
        
        const statusNames = {
            'pending': 'معلق',
            'completed': 'مكتمل',
            'cancelled': 'ملغي'
        };
        
        document.getElementById('orderDetails').innerHTML = `
            <div class="order-detail-content">
                <div class="detail-section">
                    <h3>معلومات الطلب</h3>
                    <div class="detail-grid">
                        <div class="detail-row">
                            <strong>رقم الطلب:</strong>
                            <span>${order.id}</span>
                        </div>
                        <div class="detail-row">
                            <strong>اللعبة:</strong>
                            <span>${gameNames[order.game] || order.game}</span>
                        </div>
                        <div class="detail-row">
                            <strong>الكمية:</strong>
                            <span>${order.amount || 'غير محدد'}</span>
                        </div>
                        <div class="detail-row">
                            <strong>السعر:</strong>
                            <span>${order.price || 'غير محدد'} جنيه</span>
                        </div>
                        <div class="detail-row">
                            <strong>معرف اللعبة:</strong>
                            <span>${order.gameId}</span>
                        </div>
                        <div class="detail-row">
                            <strong>رقم الهاتف المحول منه:</strong>
                            <span>${order.phoneNumber || 'غير محدد'}</span>
                        </div>
                        <div class="detail-row">
                            <strong>طريقة الدفع:</strong>
                            <span>${paymentNames[order.paymentMethod]}</span>
                        </div>
                        <div class="detail-row">
                            <strong>الحالة:</strong>
                            <span class="order-status ${order.status}">${statusNames[order.status]}</span>
                        </div>
                        <div class="detail-row">
                            <strong>تاريخ الطلب:</strong>
                            <span>${new Date(order.timestamp).toLocaleString('ar-EG')}</span>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3>لقطة شاشة التحويل</h3>
                    <div class="screenshot-container">
                        <img src="${order.screenshot || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDIwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjMDBkNGZmIiBmaWxsLW9wYWNpdHk9IjAuMiIvPgo8dGV4dCB4PSIxMDAiIHk9IjEwNSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE2IiBmaWxsPSIjMDBkNGZmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5TY3JlZW5zaG90PC90ZXh0Pgo8L3N2Zz4='}" 
                             alt="Payment Screenshot" 
                             style="max-width: 100%; max-height: 400px; border-radius: 10px; object-fit: contain;">
                    </div>
                </div>
                
                ${order.status === 'pending' ? `
                    <div class="detail-actions">
                        <button class="action-btn complete-btn" onclick="completeOrder('${order.id}'); orderModal.style.display='none';">
                            <i class="fas fa-check"></i>
                            تم الشحن
                        </button>
                        <button class="action-btn cancel-btn" onclick="cancelOrder('${order.id}'); orderModal.style.display='none';">
                            <i class="fas fa-times"></i>
                            إلغاء الشحن
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        orderModal.style.display = 'block';
    }
}

function filterOrders() {
    const filterValue = statusFilter.value;
    
    if (filterValue === 'all') {
        filteredOrders = [...orders];
    } else {
        filteredOrders = orders.filter(order => order.status === filterValue);
    }
    
    renderOrders();
}

function updateStatistics() {
    const pendingCount = orders.filter(order => order.status === 'pending').length;
    const completedCount = orders.filter(order => order.status === 'completed').length;
    const cancelledCount = orders.filter(order => order.status === 'cancelled').length;
    const totalRevenue = orders
        .filter(order => order.status === 'completed')
        .reduce((sum, order) => sum + (order.amount || 0), 0);
    
    // Update statistics cards
    document.getElementById('pendingOrders').textContent = pendingCount;
    document.getElementById('completedOrders').textContent = completedCount;
    document.getElementById('cancelledOrders').textContent = cancelledCount;
    document.getElementById('totalRevenue').textContent = totalRevenue + ' جنيه';
    
    // Update sidebar badge
    document.getElementById('pendingCount').textContent = pendingCount;
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now - time) / (1000 * 60));
    
    if (diffInMinutes < 1) {
        return 'الآن';
    } else if (diffInMinutes < 60) {
        return `منذ ${diffInMinutes} دقيقة`;
    } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        return `منذ ${hours} ساعة`;
    } else {
        const days = Math.floor(diffInMinutes / 1440);
        return `منذ ${days} يوم`;
    }
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'error' ? 'exclamation-circle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add notification styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'error' ? 'rgba(255, 0, 110, 0.9)' : 
                     type === 'success' ? 'rgba(40, 167, 69, 0.9)' : 
                     'rgba(0, 212, 255, 0.9)'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        backdrop-filter: blur(10px);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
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
    
    .detail-grid {
        display: grid;
        gap: 15px;
        margin-bottom: 20px;
    }
    
    .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .detail-section {
        margin-bottom: 30px;
    }
    
    .detail-section h3 {
        color: #00d4ff;
        margin-bottom: 20px;
        font-size: 1.2rem;
    }
    
    .screenshot-container {
        text-align: center;
        padding: 20px;
        background: rgba(255, 255, 255, 0.05);
        border-radius: 10px;
    }
    
    .detail-actions {
        display: flex;
        gap: 15px;
        justify-content: center;
        margin-top: 30px;
    }
`;
document.head.appendChild(style);

// Auto-refresh orders every 30 seconds
setInterval(() => {
    if (currentUser) {
        loadOrders();
    }
}, 30000);



// Price Management Functions
function loadGamePrices() {
    // Load prices from localStorage or set defaults
    const savedPrices = localStorage.getItem('masterStorePrices');
    if (savedPrices) {
        gamePrices = JSON.parse(savedPrices);
    } else {
        // Set default prices
        gamePrices = {
            freefire: [
                { id: 1, amount: '100 جوهرة', value: 20 },
                { id: 2, amount: '500 جوهرة', value: 90 },
                { id: 3, amount: '1000 جوهرة', value: 170 }
            ],
            pubg: [
                { id: 1, amount: '100 UC', value: 25 },
                { id: 2, amount: '500 UC', value: 120 },
                { id: 3, amount: '1000 UC', value: 230 }
            ],
            tiktok: [
                { id: 1, amount: '100 عملة', value: 15 },
                { id: 2, amount: '500 عملة', value: 70 },
                { id: 3, amount: '1000 عملة', value: 130 }
            ],
            roblox: [
                { id: 1, amount: '400 روبوكس', value: 30 },
                { id: 2, amount: '800 روبوكس', value: 55 },
                { id: 3, amount: '1700 روبوكس', value: 110 }
            ]
        };
        saveGamePrices();
    }
    
    renderAllPrices();
}

function saveGamePrices() {
    localStorage.setItem('masterStorePrices', JSON.stringify(gamePrices));
    // Also update the main website prices
    updateMainWebsitePrices();
}

function updateMainWebsitePrices() {
    // This would update the main website's localStorage in a real implementation
    // For now, we'll just save it separately
    localStorage.setItem('websitePrices', JSON.stringify(gamePrices));
}

function renderAllPrices() {
    Object.keys(gamePrices).forEach(game => {
        renderGamePrices(game);
    });
}

function renderGamePrices(game) {
    const container = document.getElementById(`${game}-prices`);
    if (!container) return;
    
    const prices = gamePrices[game] || [];
    
    if (prices.length === 0) {
        container.innerHTML = `
            <div class="empty-prices">
                <i class="fas fa-tags"></i>
                <p>لا توجد أسعار محددة لهذه اللعبة</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = prices.map(price => `
        <div class="price-item" data-price-id="${price.id}">
            <div class="price-info">
                <div class="price-amount">${price.amount}</div>
                <div class="price-value">${price.value} جنيه</div>
            </div>
            <div class="price-actions">
                <button class="edit-price-btn" onclick="editPrice('${game}', ${price.id})">
                    <i class="fas fa-edit"></i>
                    تعديل
                </button>
                <button class="delete-price-btn" onclick="deletePrice('${game}', ${price.id})">
                    <i class="fas fa-trash"></i>
                    حذف
                </button>
            </div>
        </div>
    `).join('');
}

function addNewPrice(game) {
    currentEditingGame = game;
    currentEditingPrice = null;
    
    document.getElementById('priceModalTitle').textContent = 'إضافة سعر جديد';
    document.getElementById('priceAmount').value = '';
    document.getElementById('priceValue').value = '';
    
    priceModal.style.display = 'block';
}

function editPrice(game, priceId) {
    currentEditingGame = game;
    currentEditingPrice = priceId;
    
    const price = gamePrices[game].find(p => p.id === priceId);
    if (!price) return;
    
    document.getElementById('priceModalTitle').textContent = 'تعديل السعر';
    document.getElementById('priceAmount').value = price.amount;
    document.getElementById('priceValue').value = price.value;
    
    priceModal.style.display = 'block';
}

function deletePrice(game, priceId) {
    if (confirm('هل أنت متأكد من حذف هذا السعر؟')) {
        gamePrices[game] = gamePrices[game].filter(p => p.id !== priceId);
        saveGamePrices();
        renderGamePrices(game);
        showNotification('تم حذف السعر بنجاح', 'success');
    }
}

function savePriceData(event) {
    event.preventDefault();
    
    const amount = document.getElementById('priceAmount').value.trim();
    const value = parseInt(document.getElementById('priceValue').value);
    
    if (!amount || !value || value <= 0) {
        showNotification('يرجى ملء جميع الحقول بشكل صحيح', 'error');
        return;
    }
    
    if (!gamePrices[currentEditingGame]) {
        gamePrices[currentEditingGame] = [];
    }
    
    if (currentEditingPrice) {
        // Edit existing price
        const priceIndex = gamePrices[currentEditingGame].findIndex(p => p.id === currentEditingPrice);
        if (priceIndex !== -1) {
            gamePrices[currentEditingGame][priceIndex] = {
                id: currentEditingPrice,
                amount: amount,
                value: value
            };
        }
        showNotification('تم تحديث السعر بنجاح', 'success');
    } else {
        // Add new price
        const newId = Math.max(...gamePrices[currentEditingGame].map(p => p.id), 0) + 1;
        gamePrices[currentEditingGame].push({
            id: newId,
            amount: amount,
            value: value
        });
        showNotification('تم إضافة السعر بنجاح', 'success');
    }
    
    saveGamePrices();
    renderGamePrices(currentEditingGame);
    closePriceModal();
}

function closePriceModal() {
    priceModal.style.display = 'none';
    currentEditingGame = null;
    currentEditingPrice = null;
}

// Update the login success handler to load prices
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (in real app, this would be server-side)
    if (username === 'admin' && password === 'admin123') {
        currentUser = { username: 'admin', role: 'administrator' };
        localStorage.setItem('adminAuth', JSON.stringify(currentUser));
        
        loginModal.style.display = 'none';
        dashboard.style.display = 'flex';
        
        loadOrders();
        loadGamePrices();
        updateStatistics();
        
        showNotification('تم تسجيل الدخول بنجاح', 'success');
    } else {
        showNotification('اسم المستخدم أو كلمة المرور غير صحيحة', 'error');
    }
}



// Price management functions using central data
function loadPricesFromCentralData() {
    const games = ['fc-mobile', 'fc-points', 'pes', 'freefire', 'pubg', 'tiktok', 'roblox'];
    
    games.forEach(game => {
        const prices = getPrices(game);
        const pricesContainer = document.getElementById(`${game}-prices`);
        if (pricesContainer && prices.length > 0) {
            pricesContainer.innerHTML = prices.map((price, index) => `
                <div class="price-item">
                    <span class="price-amount">${price.amount}</span>
                    <span class="price-value">${price.price} جنيه</span>
                    <div class="price-actions">
                        <button class="edit-price-btn" onclick="editPrice('${game}', ${index})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-price-btn" onclick="deletePrice('${game}', ${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }
    });
}

// Update payment numbers from central data
function updatePaymentNumbers() {
    const paymentNumbers = getPaymentNumbers();
    const vodafoneInput = document.getElementById('vodafoneNumber');
    const orangeInput = document.getElementById('orangeNumber');
    
    if (vodafoneInput) vodafoneInput.value = paymentNumbers.vodafone;
    if (orangeInput) orangeInput.value = paymentNumbers.orange;
}

// Edit price function
function editPrice(game, index) {
    const prices = getPrices(game);
    if (prices[index]) {
        const price = prices[index];
        document.getElementById('priceAmount').value = price.amount;
        document.getElementById('priceValue').value = price.price;
        document.getElementById('priceModalTitle').textContent = 'تعديل السعر';
        
        // Store current edit info
        window.currentEdit = { game, index };
        
        // Show modal
        document.getElementById('priceModal').style.display = 'block';
    }
}

// Add new price function
function addNewPrice(game) {
    document.getElementById('priceAmount').value = '';
    document.getElementById('priceValue').value = '';
    document.getElementById('priceModalTitle').textContent = 'إضافة سعر جديد';
    
    // Store current edit info
    window.currentEdit = { game, index: -1 };
    
    // Show modal
    document.getElementById('priceModal').style.display = 'block';
}

// Delete price function
function deletePrice(game, index) {
    if (confirm('هل أنت متأكد من حذف هذا السعر؟')) {
        const prices = getPrices(game);
        prices.splice(index, 1);
        
        // Save to localStorage
        localStorage.setItem('masterStorePrices', JSON.stringify(MASTER_STORE_DATA.prices));
        
        // Reload prices
        loadPricesFromCentralData();
        
        showNotification('تم حذف السعر بنجاح', 'success');
    }
}

// Close price modal
function closePriceModal() {
    document.getElementById('priceModal').style.display = 'none';
    window.currentEdit = null;
}

// Handle price form submission
document.addEventListener('DOMContentLoaded', function() {
    const priceForm = document.getElementById('priceForm');
    if (priceForm) {
        priceForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const amount = document.getElementById('priceAmount').value.trim();
            const price = parseInt(document.getElementById('priceValue').value);
            
            if (!amount || !price || price <= 0) {
                showNotification('يرجى إدخال بيانات صحيحة', 'error');
                return;
            }
            
            if (window.currentEdit) {
                const { game, index } = window.currentEdit;
                const prices = getPrices(game);
                
                if (index === -1) {
                    // Add new price
                    prices.push({ amount, price });
                    showNotification('تم إضافة السعر بنجاح', 'success');
                } else {
                    // Edit existing price
                    prices[index] = { amount, price };
                    showNotification('تم تحديث السعر بنجاح', 'success');
                }
                
                // Save to localStorage
                localStorage.setItem('masterStorePrices', JSON.stringify(MASTER_STORE_DATA.prices));
                
                // Reload prices
                loadPricesFromCentralData();
                
                // Close modal
                closePriceModal();
            }
        });
    }
    
    // Save payment numbers
    const saveBtn = document.querySelector('.save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', function() {
            const vodafoneNumber = document.getElementById('vodafoneNumber').value.trim();
            const orangeNumber = document.getElementById('orangeNumber').value.trim();
            
            if (vodafoneNumber && orangeNumber) {
                updatePaymentNumber('vodafone', vodafoneNumber);
                updatePaymentNumber('orange', orangeNumber);
                showNotification('تم حفظ أرقام الدفع بنجاح', 'success');
            } else {
                showNotification('يرجى إدخال أرقام صحيحة', 'error');
            }
        });
    }
    
    // Load prices and payment numbers on page load
    if (typeof loadPricesFromCentralData === 'function') {
        loadPricesFromCentralData();
    }
    if (typeof updatePaymentNumbers === 'function') {
        updatePaymentNumbers();
    }
});

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const priceModal = document.getElementById('priceModal');
    if (event.target === priceModal) {
        closePriceModal();
    }
});

