// ملف مركزي لإدارة الأسعار وأرقام الدفع - MASTER STORE
const MASTER_STORE_DATA = {
    // أرقام الدفع
    paymentNumbers: {
        vodafone: '01092376753',
        orange: '01273075752'
    },
    
    // أسعار الألعاب
    prices: {
        'fc-mobile': [
            { amount: '40 نقطة', price: 35 },
            { amount: '100 نقطة', price: 75 },
            { amount: '500 نقطة', price: 300 },
            { amount: '1000 نقطة', price: 570 },
            { amount: '2000 نقطة', price: 1100 },
            { amount: '5000 نقطة', price: 2700 },
            { amount: '10000 نقطة', price: 5350 }
        ],
        
        'fc-points': [
            { amount: '48 نقطة', price: 35 },
            { amount: '120 نقطة', price: 75 },
            { amount: '624 نقطة', price: 295 },
            { amount: '1285 نقطة', price: 585 },
            { amount: '2640 نقطة', price: 1090 },
            { amount: '6900 نقطة', price: 2725 },
            { amount: '14400 نقطة', price: 5490 }
        ],
        
        'pes': [
            { amount: '130 نقطة', price: 70 },
            { amount: '300 نقطة', price: 155 },
            { amount: '550 نقطة', price: 245 },
            { amount: '750 نقطة', price: 350 },
            { amount: '1040 نقطة', price: 450 },
            { amount: '2130 نقطة', price: 880 },
            { amount: '3250 نقطة', price: 1350 },
            { amount: '5700 نقطة', price: 2200 },
            { amount: '12800 نقطة', price: 4350 }
        ],
        
        'freefire': [
            // جواهر عادية
            { amount: '100 جوهرة', price: 55, category: 'diamonds' },
            { amount: '200 جوهرة', price: 110, category: 'diamonds' },
            { amount: '310 جوهرة', price: 150, category: 'diamonds' },
            { amount: '410 جوهرة', price: 190, category: 'diamonds' },
            { amount: '520 جوهرة', price: 240, category: 'diamonds' },
            { amount: '1060 جوهرة', price: 440, category: 'diamonds' },
            { amount: '2180 جوهرة', price: 880, category: 'diamonds' },
            { amount: '3010 جوهرة', price: 1340, category: 'diamonds' },
            { amount: '4060 جوهرة', price: 1740, category: 'diamonds' },
            { amount: '5080 جوهرة', price: 2060, category: 'diamonds' },
            { amount: '5600 جوهرة', price: 2250, category: 'diamonds' },
            { amount: '10060 جوهرة', price: 4050, category: 'diamonds' },
            { amount: '11200 جوهرة', price: 4400, category: 'diamonds' },
            
            // خدمات إضافية
            { amount: 'دروب 49', price: 55, category: 'services' },
            { amount: 'دروب 99', price: 100, category: 'services' },
            { amount: 'شهري +500', price: 440, category: 'services' },
            { amount: 'أسبوعي +100', price: 80, category: 'services' },
            { amount: 'أسبوعي مخفف', price: 40, category: 'services' },
            { amount: 'مستوى أكونت كامل', price: 180, category: 'services' },
            { amount: 'عرض مستوى كامل ID', price: 200, category: 'services' },
            { amount: 'بويا باس ID', price: 80, category: 'services' },
            { amount: 'ايفو شهري', price: 130, category: 'services' },
            { amount: 'ايفو أسبوعي', price: 45, category: 'services' },
            
            // Free Fire ID
            { amount: '110 جوهرة ID', price: 60, category: 'id' },
            { amount: '230 جوهرة ID', price: 115, category: 'id' },
            { amount: '310 جوهرة ID', price: 165, category: 'id' },
            { amount: '410 جوهرة ID', price: 225, category: 'id' },
            { amount: '570 جوهرة ID', price: 270, category: 'id' },
            { amount: '1000 جوهرة ID', price: 470, category: 'id' },
            { amount: '2000 جوهرة ID', price: 930, category: 'id' },
            { amount: '3000 جوهرة ID', price: 1390, category: 'id' },
            { amount: '4000 جوهرة ID', price: 1800, category: 'id' },
            { amount: '5000 جوهرة ID', price: 2250, category: 'id' },
            { amount: '10000 جوهرة ID', price: 4400, category: 'id' },
            { amount: 'أسبوعي +100 ID', price: 125, category: 'id' },
            { amount: 'شهري +500 ID', price: 550, category: 'id' }
        ],
        
        'pubg': [
            { amount: '325 شدة', price: 220 },
            { amount: '385 شدة', price: 280 },
            { amount: '660 شدة', price: 430 },
            { amount: '1800 شدة', price: 1070 },
            { amount: '3850 شدة', price: 2150 },
            { amount: '8100 شدة', price: 4100 },
            { amount: '16200 شدة', price: 8100 },
            { amount: 'برايم عادي', price: 65, category: 'services' },
            { amount: 'برايم بلس', price: 440, category: 'services' },
            { amount: 'ازدهار 1$', price: 60, category: 'services' },
            { amount: 'ازدهار 3$', price: 150, category: 'services' },
            { amount: 'ازدهار 5$', price: 240, category: 'services' }
        ],
        
        'tiktok': [
            { amount: '70 عملة', price: 55 },
            { amount: '350 عملة', price: 230 },
            { amount: '700 عملة', price: 430 },
            { amount: '1400 عملة', price: 850 },
            { amount: '3500 عملة', price: 2150 },
            { amount: '7000 عملة', price: 4150 },
            { amount: '14000 عملة', price: 8100 },
            { amount: '17500 عملة', price: 10200 },
            { amount: '21000 عملة', price: 12200 },
            { amount: '28000 عملة', price: 16300 },
            { amount: '35000 عملة', price: 20300 },
            { amount: '42000 عملة', price: 24450 },
            { amount: '50000 عملة', price: 28850 }
        ],
        
        'roblox': [
            { amount: '80 روبوكس', price: 55 },
            { amount: '400 روبوكس', price: 240 },
            { amount: '800 روبوكس', price: 470 },
            { amount: '1700 روبوكس', price: 940 },
            { amount: '4500 روبوكس', price: 2350 },
            { amount: '10000 روبوكس', price: 4450 },
            { amount: '22500 روبوكس', price: 4900 }
        ]
    },
    
    // أسماء الألعاب
    gameNames: {
        'fc-mobile': 'FC Mobile',
        'fc-points': 'FC Points',
        'pes': 'PES eFootball',
        'freefire': 'Free Fire',
        'pubg': 'PUBG Mobile',
        'tiktok': 'TikTok',
        'roblox': 'Roblox'
    }
};

// دوال مساعدة
function getPrices(game) {
    return MASTER_STORE_DATA.prices[game] || [];
}

function getPaymentNumbers() {
    return MASTER_STORE_DATA.paymentNumbers;
}

function getGameName(gameKey) {
    return MASTER_STORE_DATA.gameNames[gameKey] || gameKey;
}

function updatePrice(game, index, newPrice) {
    if (MASTER_STORE_DATA.prices[game] && MASTER_STORE_DATA.prices[game][index]) {
        MASTER_STORE_DATA.prices[game][index].price = newPrice;
        // حفظ في localStorage
        localStorage.setItem('masterStorePrices', JSON.stringify(MASTER_STORE_DATA.prices));
        return true;
    }
    return false;
}

function updatePaymentNumber(type, newNumber) {
    if (MASTER_STORE_DATA.paymentNumbers[type]) {
        MASTER_STORE_DATA.paymentNumbers[type] = newNumber;
        // حفظ في localStorage
        localStorage.setItem('masterStorePaymentNumbers', JSON.stringify(MASTER_STORE_DATA.paymentNumbers));
        return true;
    }
    return false;
}

// تحميل البيانات المحفوظة من localStorage عند بدء التشغيل
function loadSavedData() {
    const savedPrices = localStorage.getItem('masterStorePrices');
    if (savedPrices) {
        try {
            MASTER_STORE_DATA.prices = JSON.parse(savedPrices);
        } catch (e) {
            console.error('خطأ في تحميل الأسعار المحفوظة:', e);
        }
    }
    
    const savedPaymentNumbers = localStorage.getItem('masterStorePaymentNumbers');
    if (savedPaymentNumbers) {
        try {
            MASTER_STORE_DATA.paymentNumbers = JSON.parse(savedPaymentNumbers);
        } catch (e) {
            console.error('خطأ في تحميل أرقام الدفع المحفوظة:', e);
        }
    }
}

// تحميل البيانات عند تحميل الصفحة
if (typeof window !== 'undefined') {
    loadSavedData();
}

