// ดึงข้อมูลศิลปินเริ่มต้นจากตัวแปรในไฟล์ data.js
let galleryData = typeof defaultGalleryData !== 'undefined' ? [...defaultGalleryData] : [];

let swiperInstance = null;
let sortableGridInstance = null;
let sortable3DInstance = null;
let isDeleteMode = false;
let isEditMode = false;
let selectedCrop = "top";

// ฟังก์ชันจำลองการเซฟ (เพราะเปิดไฟล์ธรรมดาตรงๆ จะเขียนทับไฟล์ .js ด้วยตัวโค้ดเองไม่ได้)
// มันจะพิมพ์ข้อความโครงสร้างล่าสุดลงใน Console (F12) ให้คุณก๊อปปี้กลับไปใส่ใน data.js ได้อย่างง่ายดาย
function saveToLocalStorage() {
    alert("อัปเดตรายการบนหน้าจอสำเร็จ! หากต้องการบันทึกแบบถาวร ให้กด F12 แล้วคัดลอกข้อความไปวางทับในไฟล์ js/data.js นะครับ");
    console.log("=== คัดลอกข้อความด้านล่างนี้ไปใส่ในไฟล์ js/data.js ===");
    console.log("const defaultGalleryData = " + JSON.stringify(galleryData, null, 2) + ";");
}

// ฟังก์ชันหลักที่สั่งให้เริ่มวาดหน้าจอทันทีโดยไม่ต้อง fetch
function initGallery() {
    renderGridView();
    render3DView();
    initSwiper();
    initDragAndDrop();
}

// สั่งให้ระบบเริ่มทำงานเมื่อโครงสร้างหน้าเว็บโหลดเสร็จสิ้น
document.addEventListener('DOMContentLoaded', () => {
    initGallery();
});

function renderGridView() {
    const grid = document.getElementById('gridWrapper');
    if (!grid) return;
    grid.innerHTML = '';
    
    galleryData.forEach((art, index) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.index = index;
        card.innerHTML = `
            <img src="${art.img}" alt="${art.name}" style="object-position: center ${art.crop || 'top'};">
            <div class="card-content-overlay">
                <div class="artist-name">${art.name}</div>
                <a href="${art.warp}" target="_blank" class="warp-btn"><i class="fa-solid fa-bolt"></i> วาร์ป</a>
            </div>
            <div class="action-overlay delete-overlay" onclick="deleteArtwork(${index}, event)">
                <i class="fa-solid fa-trash-can"></i>
            </div>
            <div class="action-overlay edit-overlay" onclick="openEditModal(${index}, event)">
                <i class="fa-solid fa-pen-to-square"></i>
            </div>
        `;
        grid.appendChild(card);
    });
}

function render3DView() {
    const wrapper = document.getElementById('swiperWrapper');
    if (!wrapper) return;
    wrapper.innerHTML = '';
    
    galleryData.forEach((art) => {
        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.innerHTML = `
            <img src="${art.img}" alt="${art.name}" style="object-position: center ${art.crop || 'top'};">
            <div class="slide-overlay">
                <h3>${art.name}</h3>
                <a href="${art.warp}" target="_blank" class="warp-btn"><i class="fa-solid fa-bolt"></i> ลิงก์วาร์ป</a>
            </div>
        `;
        wrapper.appendChild(slide);
    });
}

function initSwiper() {
    const swiperElem = document.querySelector('.swiper');
    if (!swiperElem) return;
    
    if (swiperInstance) swiperInstance.destroy(true, true);
    
    swiperInstance = new Swiper('.swiper', {
        effect: 'coverflow',
        grabCursor: true,
        centeredSlides: true,
        slidesPerView: 'auto',
        coverflowEffect: {
            rotate: 25,
            stretch: 0,
            depth: 150,
            modifier: 1.5,
            slideShadows: true,
        },
        loop: galleryData.length > 2,
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
        }
    });
}

function initDragAndDrop() {
    const grid = document.getElementById('gridWrapper');
    if (!grid || typeof Sortable === 'undefined') return;
    
    if (sortableGridInstance) sortableGridInstance.destroy();
    
    sortableGridInstance = new Sortable(grid, {
        animation: 150,
        ghostClass: 'sortable-ghost',
        onEnd: function() {
            const updatedData = [];
            grid.querySelectorAll('.card').forEach(card => {
                const index = parseInt(card.dataset.index);
                updatedData.push(galleryData[index]);
            });
            galleryData = updatedData;
            saveToLocalStorage();
            renderGridView();
            render3DView();
            initSwiper();
        }
    });
}

function toggleViewStyle() {
    const gridSection = document.getElementById('viewGrid');
    const view3DSection = document.getElementById('view3D');
    if (!gridSection || !view3DSection) return;

    if (gridSection.classList.contains('active')) {
        gridSection.classList.remove('active');
        view3DSection.classList.add('active');
        // ต้อง init ใหม่ทุกครั้งที่สลับมาโหมด 3D เพราะ Swiper คำนวณขนาดตอน element มองเห็นได้เท่านั้น
        setTimeout(() => {
            initSwiper();
        }, 100);
    } else {
        view3DSection.classList.remove('active');
        gridSection.classList.add('active');
        renderGridView();
        initDragAndDrop();
    }
}

function toggleGridSize() {
    const gridContainer = document.getElementById('gridWrapper');
    const btn = document.getElementById('gridSizeBtn');
    if (!gridContainer || !btn) return;

    gridContainer.classList.toggle('compact-mode');

    if(gridContainer.classList.contains('compact-mode')) {
        btn.innerHTML = `📐 ขยายขนาดการ์ด`;
    } else {
        btn.innerHTML = `📱 ย่อขนาดการ์ด`;
    }
}

function toggleDeleteMode() {
    isDeleteMode = !isDeleteMode;
    isEditMode = false;
    
    document.body.classList.toggle('delete-mode', isDeleteMode);
    document.body.classList.remove('edit-mode');
    
    const delBtn = document.getElementById('deleteToggleBtn');
    const editBtn = document.getElementById('editToggleBtn');
    if(delBtn) delBtn.classList.toggle('active', isDeleteMode);
    if(editBtn) editBtn.classList.remove('active');
}

function toggleEditMode() {
    isEditMode = !isEditMode;
    isDeleteMode = false;
    
    document.body.classList.toggle('edit-mode', isEditMode);
    document.body.classList.remove('delete-mode');
    
    const editBtn = document.getElementById('editToggleBtn');
    const delBtn = document.getElementById('deleteToggleBtn');
    if(editBtn) editBtn.classList.toggle('active', isEditMode);
    if(delBtn) delBtn.classList.remove('active');
}

function deleteArtwork(index, event) {
    event.stopPropagation();
    if(confirm(`คุณแน่ใจนะว่าจะลบผลงานของ "${galleryData[index].name}" ?`)) {
        galleryData.splice(index, 1);
        saveToLocalStorage();
        initGallery();
        isDeleteMode = false;
        document.body.classList.remove('delete-mode');
        const delBtn = document.getElementById('deleteToggleBtn');
        if(delBtn) delBtn.classList.remove('active');
    }
}

function openModal() {
    const modal = document.getElementById('artModal');
    if (!modal) return;
    
    document.getElementById('modalTitle').innerText = "➕ เพิ่มผลงานศิลปินใหม่";
    document.getElementById('editIndex').value = "";
    document.getElementById('artistName').value = "";
    document.getElementById('warpUrl').value = "";
    document.getElementById('imageUrl').value = "";
    document.getElementById('cropRange').value = 0;
    document.getElementById('cropValue').innerText = "0%";
    selectedCrop = "0%";
    document.getElementById('cropPreview').style.objectPosition = "center 0%";
    updateCropPreview();
    modal.classList.add('active');
}

function openEditModal(index, event) {
    event.stopPropagation();
    const art = galleryData[index];
    const modal = document.getElementById('artModal');
    if (!modal) return;
    
    document.getElementById('modalTitle').innerText = "✏️ แก้ไขข้อมูลผลงาน";
    document.getElementById('editIndex').value = index;
    document.getElementById('artistName').value = art.name;
    document.getElementById('warpUrl').value = art.warp;
    document.getElementById('imageUrl').value = art.img;
    
    let cropVal = 0;
    if (art.crop === 'top') cropVal = 0;
    else if (art.crop === 'center') cropVal = 50;
    else if (art.crop === 'bottom') cropVal = 100;
    else if (art.crop && art.crop.includes('%')) cropVal = parseInt(art.crop);
    
    document.getElementById('cropRange').value = cropVal;
    document.getElementById('cropValue').innerText = `${cropVal}%`;
    selectedCrop = art.crop || "top";
    
    document.getElementById('cropPreview').style.objectPosition = `center ${selectedCrop}`;
    updateCropPreview();
    modal.classList.add('active');
}

function selectCrop(type) {
    selectedCrop = type;
    const preview = document.getElementById('cropPreview');
    if(preview) preview.style.objectPosition = `center ${selectedCrop}`;
    updateCropPreview();
}

function closeModal() {
    const modal = document.getElementById('artModal');
    if(modal) modal.classList.remove('active');
}

function updateCropPreview() {
    const url = document.getElementById('imageUrl').value;
    const preview = document.getElementById('cropPreview');
    if(preview) preview.src = url ? url : "https://placehold.co/400x300/141414/ff66b2?text=R18 Preview";
}

function setCropRange(value) {
    selectedCrop = `${value}%`;
    const preview = document.getElementById('cropPreview');
    if(preview) preview.style.objectPosition = `center ${selectedCrop}`;
    const txt = document.getElementById('cropValue');
    if(txt) txt.innerText = selectedCrop;
}

function saveArtwork() {
    const name = document.getElementById('artistName').value;
    const warp = document.getElementById('warpUrl').value;
    const img = document.getElementById('imageUrl').value;
    const editIndex = document.getElementById('editIndex').value;

    if(!name || !warp || !img) {
        alert("กรุณากรอกข้อมูลให้ครบถ้วนนะครับ!");
        return;
    }

    const newArt = { name, warp, img, crop: selectedCrop };

    if (editIndex !== "") {
        galleryData[editIndex] = newArt;
    } else {
        galleryData.push(newArt);
    }

    saveToLocalStorage();
    closeModal();
    initGallery();
    
    isDeleteMode = false; isEditMode = false;
    document.body.classList.remove('delete-mode', 'edit-mode');
    const delBtn = document.getElementById('deleteToggleBtn');
    const editBtn = document.getElementById('editToggleBtn');
    if(delBtn) delBtn.classList.remove('active');
    if(editBtn) editBtn.classList.remove('active');
}