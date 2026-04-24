// --- State Management ---
const urlParams = new URLSearchParams(window.location.search);
const resId = parseInt(urlParams.get('id'));
let restaurants = JSON.parse(localStorage.getItem('mt_restaurants') || '[]');

if (isNaN(resId) || !restaurants[resId]) {
    alert('Invalid Restaurant ID');
    window.location.href = 'admin.html';
}

let state = restaurants[resId];

// --- Selectors ---
// ... existing selectors ...
const resNameInput = document.getElementById('res-name');
const primaryColorInput = document.getElementById('primary-color');
const secondaryColorInput = document.getElementById('secondary-color');
const resLogoInput = document.getElementById('res-logo');
const itemsContainer = document.getElementById('menu-items-editor-container');
const addItemBtn = document.getElementById('add-item-btn');
const saveMenuBtn = document.getElementById('save-menu-btn');
const generateQrBtn = document.getElementById('generate-qr-btn');
const printMenuBtn = document.getElementById('print-menu-btn');

// Preview elements
const pName = document.getElementById('p-name');
const pLogo = document.getElementById('p-logo');
const pItemsList = document.getElementById('p-items-list');
const qrModal = document.getElementById('qr-modal');
const qrcodeContainer = document.getElementById('qrcode-container');

// --- Functions ---
// (No changes to updatePreview or renderItemEditors)

/**
 * Syncs the UI state with the preview
 */
function updatePreview() {
    pName.textContent = state.restaurantName;
    document.documentElement.style.setProperty('--user-primary', state.primaryColor);
    document.documentElement.style.setProperty('--user-secondary', state.secondaryColor);
    
    if (state.logoUrl) {
        pLogo.src = state.logoUrl;
        pLogo.classList.remove('hidden');
    } else {
        pLogo.classList.add('hidden');
    }

    pItemsList.innerHTML = state.items.map(item => `
        <div class="preview-item">
            <div class="preview-item-info">
                <h4>${item.name || 'العنوان'}</h4>
                <p>${item.description || 'الوصف'}</p>
            </div>
            <span class="preview-item-price">${item.price || '0.00'} ج.س</span>
        </div>
    `).join('');
}

function renderItemEditors() {
    itemsContainer.innerHTML = '';
    state.items.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'menu-item-editor';
        div.innerHTML = `
            <button class="remove-item" data-index="${index}"><i data-lucide="trash-2"></i></button>
            <div class="form-group" style="margin-bottom: 0.5rem">
                <input type="text" placeholder="اسم الصنف" value="${item.name}" class="item-field" data-index="${index}" data-prop="name">
            </div>
            <div style="display: flex; gap: 0.5rem">
                <input type="text" placeholder="السعر" value="${item.price}" class="item-field" data-index="${index}" data-prop="price" style="width: 100px">
                <input type="text" placeholder="الوصف" value="${item.description}" class="item-field" data-index="${index}" data-prop="description" style="flex: 1">
            </div>
        `;
        itemsContainer.appendChild(div);
    });
    
    if (window.lucide) window.lucide.createIcons();
    
    document.querySelectorAll('.item-field').forEach(el => {
        el.addEventListener('input', (e) => {
            const { index, prop } = e.target.dataset;
            state.items[index][prop] = e.target.value;
            updatePreview();
        });
    });

    document.querySelectorAll('.remove-item').forEach(el => {
        el.addEventListener('click', (e) => {
            const index = e.currentTarget.dataset.index;
            state.items.splice(index, 1);
            renderItemEditors();
            updatePreview();
        });
    });
}

// --- Event Listeners ---

resNameInput.addEventListener('input', (e) => {
    state.restaurantName = e.target.value;
    updatePreview();
});

primaryColorInput.addEventListener('input', (e) => {
    state.primaryColor = e.target.value;
    updatePreview();
});

secondaryColorInput.addEventListener('input', (e) => {
    state.secondaryColor = e.target.value;
    updatePreview();
});

resLogoInput.addEventListener('input', (e) => {
    state.logoUrl = e.target.value;
    updatePreview();
});

addItemBtn.addEventListener('click', () => {
    state.items.push({ id: Date.now(), name: "", description: "", price: "0" });
    renderItemEditors();
    updatePreview();
});

saveMenuBtn.addEventListener('click', () => {
    restaurants[resId] = state;
    localStorage.setItem('mt_restaurants', JSON.stringify(restaurants));
    alert('تم حفظ بيانات المطعم بنجاح!');
});

generateQrBtn.addEventListener('click', () => {
    qrcodeContainer.innerHTML = '';
    const siteUrl = window.location.origin + window.location.pathname.replace('app.html', 'view.html') + '?id=' + resId; 
    
    if (window.QRCode) {
        new QRCode(qrcodeContainer, {
            text: siteUrl,
            width: 200,
            height: 200,
            colorDark : state.primaryColor,
            colorLight : "#ffffff",
        });
        qrModal.style.display = 'grid';
    }
});

printMenuBtn.addEventListener('click', () => {
    window.print();
});

function init() {
    if (sessionStorage.getItem('admin_auth') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    resNameInput.value = state.restaurantName;
    primaryColorInput.value = state.primaryColor;
    secondaryColorInput.value = state.secondaryColor;
    resLogoInput.value = state.logoUrl;

    if (window.lucide) window.lucide.createIcons();
    renderItemEditors();
    updatePreview();
}

document.addEventListener('DOMContentLoaded', init);
