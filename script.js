// Filter functionality
const filterButtons = document.querySelectorAll('.filter button');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const filter = button.getAttribute('data-filter');
    galleryItems.forEach(item => {
      if (filter === 'all' || item.getAttribute('data-category') === filter) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });
  });
});

// ✅ Add download buttons under thumbnails dynamically if missing
galleryItems.forEach(item => {
  if (!item.querySelector('.thumb-download')) {
    const btn = document.createElement('button');
    btn.className = 'thumb-download';
    btn.innerText = '⬇ Download';
    item.appendChild(btn);

    // Download functionality for thumbnail button
    btn.addEventListener('click', e => {
      e.stopPropagation(); // prevent opening lightbox
      const imgSrc = item.querySelector('img').src;
      downloadImage(imgSrc);
    });
  }
});

// Lightbox functionality
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const closeLightbox = document.getElementById('closeLightbox');
const hamburgerBtn = document.getElementById('hamburgerBtn');
const dropdownMenu = document.getElementById('dropdownMenu');
const downloadLightbox = document.getElementById('downloadLightbox');
const shareBtn = document.getElementById('shareBtn');
const likeBtn = document.getElementById('likeBtn');

let currentImgSrc = '';

galleryItems.forEach(item => {
  // clicking on image area opens lightbox
  item.addEventListener('click', e => {
    // prevent if clicking on the thumb download button
    if (e.target.classList.contains('thumb-download')) return;

    const imgSrc = item.querySelector('img').src;
    currentImgSrc = imgSrc;
    lightboxImg.src = imgSrc;
    lightbox.style.display = 'flex';
  });
});

closeLightbox.addEventListener('click', () => {
  lightbox.style.display = 'none';
  lightboxImg.src = '';
  currentImgSrc = '';
  dropdownMenu.style.display = 'none';
});

// Close lightbox when clicking outside the image
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) {
    lightbox.style.display = 'none';
    lightboxImg.src = '';
    currentImgSrc = '';
    dropdownMenu.style.display = 'none';
  }
});



// ✅ Download helper
function downloadImage(url) {
  fetch(url)
    .then(res => res.blob())
    .then(blob => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = url.split('/').pop() || 'downloaded-image.jpg';
      link.click();
    })
    .catch(() => alert('Failed to download image'));
}



// ✅ Search functionality
const searchInput = document.getElementById('searchInput');

if (searchInput) {
  searchInput.addEventListener('keyup', () => {
    const searchTerm = searchInput.value.toLowerCase();
    galleryItems.forEach(item => {
      const caption = item.querySelector('.caption').textContent.toLowerCase();
      const category = item.getAttribute('data-category').toLowerCase();
      if (caption.includes(searchTerm) || category.includes(searchTerm)) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    });
  });
}

// ===== AUTO SHUFFLE / INTERCHANGE POSITIONS WHEN ALL ARE VISIBLE =====
const galleryContainer = document.querySelector('.gallery'); // or your gallery grid container
let shuffleInterval = null;

function shuffleItems() {
  const items = Array.from(galleryItems);
  // Fisher–Yates shuffle
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  // Append shuffled items back to the gallery container
  items.forEach(item => galleryContainer.appendChild(item));
}

// Check visibility and start/stop shuffle
function startShuffle() {
  stopShuffle(); // clear any existing interval
  shuffleInterval = setInterval(() => {
    if (allItemsVisible()) {
      shuffleItems();
    } else {
      stopShuffle();
    }
  }, 4000); // shuffle every 4 seconds
}

function stopShuffle() {
  if (shuffleInterval) {
    clearInterval(shuffleInterval);
    shuffleInterval = null;
  }
}

// Already defined above in your code:
function allItemsVisible() {
  return Array.from(galleryItems).every(
    item => item.style.display !== 'none'
  );
}

// Trigger shuffle based on filters/search
function checkAndShuffle() {
  if (allItemsVisible()) {
    startShuffle();
  } else {
    stopShuffle();
  }
}

// Call initially
checkAndShuffle();

// Hook into your filter & search events:
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    // after filter logic runs
    checkAndShuffle();
  });
});

if (searchInput) {
  searchInput.addEventListener('keyup', () => {
    // after search logic runs
    checkAndShuffle();
  });
};


// ====== AUTO SLIDE IN LIGHTBOX ======
let autoSlideInterval = null;

// Helper: get index of current image
function getCurrentIndex() {
  return Array.from(galleryItems).findIndex(item => {
    return item.querySelector('img').src === currentImgSrc;
  });
}

// Helper: show image at index in lightbox
function showImageAt(index) {
  const items = Array.from(galleryItems);
  if (items[index]) {
    const imgSrc = items[index].querySelector('img').src;
    currentImgSrc = imgSrc;
    lightboxImg.src = imgSrc;
  }
}

// Start auto-slide (every 5 seconds)
function startAutoSlide() {
  stopAutoSlide(); // clear if already running
  autoSlideInterval = setInterval(() => {
    const items = Array.from(galleryItems);
    let currentIndex = getCurrentIndex();
    let nextIndex = (currentIndex + 1) % items.length; // loop back to first
    showImageAt(nextIndex);
  }, 3000); // 3000 ms = 3 seconds
}

// Stop auto-slide
function stopAutoSlide() {
  if (autoSlideInterval) {
    clearInterval(autoSlideInterval);
    autoSlideInterval = null;
  }
}

// Start auto-slide when lightbox opens
galleryItems.forEach(item => {
  item.addEventListener('click', e => {
    if (e.target.classList.contains('thumb-download')) return;
    // Lightbox is shown above in your code
    startAutoSlide(); // start sliding once opened
  });
});

// Stop auto-slide when closing lightbox
closeLightbox.addEventListener('click', () => {
  stopAutoSlide();
});

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) {
    stopAutoSlide();
  }
});

