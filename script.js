// --- Global State ---
let pagesData = [
    {
        backgroundImage: null,
        elements: [
            { id: 'text-1', text: "Your Heading", font: "'Oswald', sans-serif", fontSize: 48, color: '#ffffff', x: 50, y: 100 },
            { id: 'text-2', text: "Start your design here", font: "'Playfair Display', serif", fontSize: 24, color: '#ffffff', x: 50, y: 200 }
        ]
    }
];

let activePageIndex = 0;
let activeTextElementId = null;

// --- Swiper Initialization ---
const swiper = new Swiper('.swiper-container', {
    navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-next',
    },
    on: {
        slideChange: function () {
            activePageIndex = this.activeIndex;
            activeTextElementId = null;
            updateInspector();
            renderPages();
        },
    },
});

// --- UI Synchronization ---
function renderPages() {
    const canvasContainer = document.getElementById('canvas-pages');
    const thumbnailsContainer = document.getElementById('thumbnails');

    canvasContainer.innerHTML = '';
    thumbnailsContainer.innerHTML = '';

    pagesData.forEach((page, index) => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        if (page.backgroundImage) {
            slide.style.backgroundImage = `url('${page.backgroundImage}')`;
            slide.style.backgroundSize = 'cover';
        }

        page.elements.forEach(element => {
            const textElement = createTextElement(element);
            slide.appendChild(textElement);
        });

        canvasContainer.appendChild(slide);

        // Create and append thumbnail
        const thumbnail = document.createElement('div');
        thumbnail.className = `thumbnail ${index === activePageIndex ? 'active' : ''}`;
        thumbnail.style.backgroundImage = slide.style.backgroundImage;
        thumbnail.style.backgroundColor = slide.style.backgroundColor;
        thumbnail.setAttribute('draggable', true); // Make it draggable
        thumbnail.dataset.index = index; // Store its index
       
        thumbnail.onclick = () => swiper.slideTo(index);
        thumbnailsContainer.appendChild(thumbnail);
    });

    swiper.update();
    attachTextEventListeners();
    attachThumbnailEventListeners();
}

function updateInspector() {
    const textControls = document.getElementById('text-controls-panel');
    const activeTextData = pagesData[activePageIndex].elements.find(el => el.id === activeTextElementId);

    if (activeTextData) {
        textControls.style.display = 'block';
        document.getElementById('text-input').value = activeTextData.text;
        document.getElementById('font-select').value = activeTextData.font;
        document.getElementById('font-size-input').value = activeTextData.fontSize;
        document.getElementById('color-input').value = activeTextData.color;
    } else {
        textControls.style.display = 'none';
        // Clear inputs when no text element is selected
        document.getElementById('text-input').value = '';
    }
}

// --- Text Element Creation & Interaction ---
function createTextElement(data) {
    const el = document.createElement('div');
    el.className = 'text-element';
    el.id = data.id;
    el.textContent = data.text;
    el.style.fontFamily = data.font;
    el.style.fontSize = `${data.fontSize}px`;
    el.style.color = data.color;
    el.style.left = `${data.x}%`;
    el.style.top = `${data.y}%`;
    return el;
}

function attachTextEventListeners() {
    const textElements = document.querySelectorAll('.text-element');
    textElements.forEach(el => {
        el.addEventListener('mousedown', startDrag);
        el.addEventListener('click', selectElement);
    });
}

function selectElement(e) {
    e.stopPropagation();
    document.querySelectorAll('.text-element').forEach(el => el.classList.remove('active'));
    e.target.classList.add('active');
    activeTextElementId = e.target.id;
    updateInspector();
}

let isDragging = false;
let currentElement = null;
let initialX;
let initialY;

function startDrag(e) {
    e.preventDefault();
    isDragging = true;
    currentElement = e.target;
    initialX = e.clientX - currentElement.offsetLeft;
    initialY = e.clientY - currentElement.offsetTop;
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', stopDrag);
}

function drag(e) {
    if (!isDragging) return;
    const parentRect = currentElement.parentElement.getBoundingClientRect();
    let newLeft = e.clientX - initialX;
    let newTop = e.clientY - initialY;
   
    newLeft = Math.max(0, Math.min(newLeft, parentRect.width - currentElement.offsetWidth));
    newTop = Math.max(0, Math.min(newTop, parentRect.height - currentElement.offsetHeight));

    currentElement.style.left = `${(newLeft / parentRect.width) * 100}%`;
    currentElement.style.top = `${(newTop / parentRect.height) * 100}%`;

    const activeTextData = pagesData[activePageIndex].elements.find(el => el.id === activeTextElementId);
    if (activeTextData) {
        activeTextData.x = (newLeft / parentRect.width) * 100;
        activeTextData.y = (newTop / parentRect.height) * 100;
    }
}

function stopDrag() {
    isDragging = false;
    document.removeEventListener('mousemove', drag);
    document.removeEventListener('mouseup', stopDrag);
}

// --- Thumbnail Drag & Drop ---
let dragStartIndex = -1;

function attachThumbnailEventListeners() {
    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach(thumb => {
        thumb.addEventListener('dragstart', (e) => {
            dragStartIndex = e.target.dataset.index;
            e.dataTransfer.effectAllowed = 'move';
        });

        thumb.addEventListener('dragover', (e) => {
            e.preventDefault(); // Allows drop
            e.dataTransfer.dropEffect = 'move';
        });

        thumb.addEventListener('drop', (e) => {
            e.preventDefault();
            const dropEndIndex = e.target.closest('.thumbnail').dataset.index;

            if (dragStartIndex !== -1 && dropEndIndex !== -1 && dragStartIndex !== dropEndIndex) {
                const movedPage = pagesData.splice(dragStartIndex, 1)[0];
                pagesData.splice(dropEndIndex, 0, movedPage);

                // Update active page index to new position
                activePageIndex = parseInt(dropEndIndex, 10);
               
                renderPages();
                swiper.update();
                swiper.slideTo(activePageIndex, 0); // Slide to the new page
            }
            dragStartIndex = -1;
        });
    });
}

// --- Event Listeners for Forms and Buttons ---
document.getElementById('add-page-btn').addEventListener('click', () => {
    const newPage = {
        backgroundImage: null,
        elements: []
    };
    pagesData.push(newPage);
    activePageIndex = pagesData.length - 1;
    updateInspector();
    renderPages();
    swiper.slideTo(activePageIndex);
});

document.getElementById('add-text-btn').addEventListener('click', () => {
    const newId = `text-${Date.now()}`;
    const newTextData = {
        id: newId,
        text: "New Text",
        font: "Arial, sans-serif",
        fontSize: 24,
        color: '#ffffff',
        x: 50, y: 50
    };
    pagesData[activePageIndex].elements.push(newTextData);
    activeTextElementId = newId;
    updateInspector();
    renderPages();
});

document.getElementById('design-form').addEventListener('input', (e) => {
    const targetId = e.target.id;
   
    // Corrected logic for background image
    if (targetId === 'background-image-input') {
        const file = e.target.files[0];
        if (file) {
            pagesData[activePageIndex].backgroundImage = URL.createObjectURL(file);
        }
        renderPages();
        return;
    }
   
    // Logic for text controls
    if (!activeTextElementId) return;
    const activeTextData = pagesData[activePageIndex].elements.find(el => el.id === activeTextElementId);
    if (!activeTextData) return;

    switch (targetId) {
        case 'text-input':
            activeTextData.text = e.target.value;
            break;
        case 'font-select':
            activeTextData.font = e.target.value;
            break;
        case 'font-size-input':
            activeTextData.fontSize = e.target.value;
            break;
        case 'color-input':
            activeTextData.color = e.target.value;
            break;
    }
    renderPages();
});

document.getElementById('canvas-pages').addEventListener('click', (e) => {
    if (e.target.classList.contains('swiper-slide')) {
        document.querySelectorAll('.text-element').forEach(el => el.classList.remove('active'));
        activeTextElementId = null;
        updateInspector();
    }
});

// --- Mobile Toggles ---
const toggleSidebarBtn = document.getElementById('toggle-sidebar-btn');
const toggleInspectorBtn = document.getElementById('toggle-inspector-btn');
const sidebar = document.querySelector('.sidebar');
const inspector = document.querySelector('.inspector');

toggleSidebarBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    inspector.classList.remove('open');
});

toggleInspectorBtn.addEventListener('click', () => {
    inspector.classList.toggle('open');
    sidebar.classList.remove('open');
});

// Initial render
updateUI();