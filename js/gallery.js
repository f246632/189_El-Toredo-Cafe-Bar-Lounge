// ========================================
// El Toredo - Gallery with Lightbox
// ========================================

'use strict';

class Gallery {
    constructor() {
        this.galleryItems = document.querySelectorAll('.gallery-item');
        this.lightboxOpen = false;

        this.init();
    }

    init() {
        this.createLightbox();
        this.attachEventListeners();
    }

    createLightbox() {
        // Create lightbox HTML
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.id = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-overlay"></div>
            <div class="lightbox-content">
                <button class="lightbox-close" aria-label="Close lightbox">&times;</button>
                <button class="lightbox-prev" aria-label="Previous image">&lsaquo;</button>
                <button class="lightbox-next" aria-label="Next image">&rsaquo;</button>
                <img src="" alt="" class="lightbox-image">
                <div class="lightbox-caption"></div>
            </div>
        `;

        document.body.appendChild(lightbox);

        // Add styles
        const style = document.createElement('style');
        style.textContent = `
            .lightbox {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 9999;
                display: none;
                opacity: 0;
                transition: opacity 0.3s ease;
            }

            .lightbox.active {
                display: flex;
                opacity: 1;
            }

            .lightbox-overlay {
                position: absolute;
                inset: 0;
                background: rgba(0, 0, 0, 0.95);
            }

            .lightbox-content {
                position: relative;
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 40px;
                z-index: 1;
            }

            .lightbox-image {
                max-width: 90%;
                max-height: 85vh;
                object-fit: contain;
                box-shadow: 0 10px 50px rgba(0, 0, 0, 0.5);
                border-radius: 5px;
            }

            .lightbox-close,
            .lightbox-prev,
            .lightbox-next {
                position: absolute;
                background: rgba(255, 255, 255, 0.1);
                border: 2px solid rgba(255, 255, 255, 0.3);
                color: white;
                font-size: 2rem;
                cursor: pointer;
                transition: all 0.3s ease;
                backdrop-filter: blur(10px);
                width: 50px;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
            }

            .lightbox-close {
                top: 20px;
                right: 20px;
                font-size: 2.5rem;
                line-height: 1;
            }

            .lightbox-prev {
                left: 20px;
                top: 50%;
                transform: translateY(-50%);
            }

            .lightbox-next {
                right: 20px;
                top: 50%;
                transform: translateY(-50%);
            }

            .lightbox-close:hover,
            .lightbox-prev:hover,
            .lightbox-next:hover {
                background: rgba(255, 255, 255, 0.3);
                border-color: rgba(255, 255, 255, 0.6);
                transform: translateY(-50%) scale(1.1);
            }

            .lightbox-close:hover {
                transform: scale(1.1) rotate(90deg);
            }

            .lightbox-caption {
                position: absolute;
                bottom: 40px;
                left: 50%;
                transform: translateX(-50%);
                color: white;
                font-size: 1.2rem;
                text-align: center;
                max-width: 80%;
                padding: 1rem 2rem;
                background: rgba(0, 0, 0, 0.7);
                border-radius: 50px;
                backdrop-filter: blur(10px);
            }

            @media screen and (max-width: 768px) {
                .lightbox-content {
                    padding: 20px;
                }

                .lightbox-image {
                    max-width: 95%;
                    max-height: 80vh;
                }

                .lightbox-close,
                .lightbox-prev,
                .lightbox-next {
                    width: 40px;
                    height: 40px;
                    font-size: 1.5rem;
                }

                .lightbox-close {
                    top: 10px;
                    right: 10px;
                }

                .lightbox-prev {
                    left: 10px;
                }

                .lightbox-next {
                    right: 10px;
                }

                .lightbox-caption {
                    font-size: 1rem;
                    padding: 0.7rem 1.5rem;
                    bottom: 20px;
                }
            }

            /* Loading animation */
            .lightbox-image {
                animation: fadeIn 0.3s ease;
            }

            @keyframes fadeIn {
                from {
                    opacity: 0;
                    transform: scale(0.95);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
        `;
        document.head.appendChild(style);

        // Store references
        this.lightbox = lightbox;
        this.lightboxImage = lightbox.querySelector('.lightbox-image');
        this.lightboxCaption = lightbox.querySelector('.lightbox-caption');
        this.lightboxClose = lightbox.querySelector('.lightbox-close');
        this.lightboxPrev = lightbox.querySelector('.lightbox-prev');
        this.lightboxNext = lightbox.querySelector('.lightbox-next');
        this.currentIndex = 0;
    }

    attachEventListeners() {
        // Gallery items
        this.galleryItems.forEach((item, index) => {
            item.addEventListener('click', () => this.openLightbox(index));
            item.style.cursor = 'pointer';

            // Keyboard accessibility
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openLightbox(index);
                }
            });
        });

        // Lightbox controls
        this.lightboxClose.addEventListener('click', () => this.closeLightbox());
        this.lightboxPrev.addEventListener('click', () => this.showPrevious());
        this.lightboxNext.addEventListener('click', () => this.showNext());

        // Overlay click to close
        this.lightbox.querySelector('.lightbox-overlay').addEventListener('click', () => this.closeLightbox());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!this.lightboxOpen) return;

            switch(e.key) {
                case 'Escape':
                    this.closeLightbox();
                    break;
                case 'ArrowLeft':
                    this.showPrevious();
                    break;
                case 'ArrowRight':
                    this.showNext();
                    break;
            }
        });

        // Touch swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        this.lightboxImage.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        this.lightboxImage.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
    }

    openLightbox(index) {
        this.currentIndex = index;
        this.updateLightboxImage();
        this.lightbox.classList.add('active');
        this.lightboxOpen = true;
        document.body.style.overflow = 'hidden';

        // Focus management for accessibility
        this.lightboxClose.focus();
    }

    closeLightbox() {
        this.lightbox.classList.remove('active');
        this.lightboxOpen = false;
        document.body.style.overflow = '';

        // Return focus to the gallery item
        this.galleryItems[this.currentIndex].focus();
    }

    showPrevious() {
        this.currentIndex = (this.currentIndex - 1 + this.galleryItems.length) % this.galleryItems.length;
        this.updateLightboxImage();
    }

    showNext() {
        this.currentIndex = (this.currentIndex + 1) % this.galleryItems.length;
        this.updateLightboxImage();
    }

    updateLightboxImage() {
        const currentItem = this.galleryItems[this.currentIndex];
        const img = currentItem.querySelector('img');
        const caption = currentItem.querySelector('.gallery-overlay span');

        // Update image
        this.lightboxImage.src = img.src;
        this.lightboxImage.alt = img.alt;

        // Update caption
        if (caption) {
            this.lightboxCaption.textContent = caption.textContent;
            this.lightboxCaption.style.display = 'block';
        } else {
            this.lightboxCaption.style.display = 'none';
        }

        // Hide/show navigation buttons based on number of images
        if (this.galleryItems.length <= 1) {
            this.lightboxPrev.style.display = 'none';
            this.lightboxNext.style.display = 'none';
        } else {
            this.lightboxPrev.style.display = 'flex';
            this.lightboxNext.style.display = 'flex';
        }
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                this.showNext();
            } else {
                this.showPrevious();
            }
        }
    }
}

// Initialize gallery when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new Gallery());
} else {
    new Gallery();
}
