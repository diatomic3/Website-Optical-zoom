// Image fallback system
class ImageFallbackManager {
  constructor() {
    this.setupImageErrorHandlers();
    this.createPlaceholders();
  }

  setupImageErrorHandlers() {
    // Обработчик для всех изображений на странице
    document.addEventListener('error', (event) => {
      if (event.target.tagName === 'IMG') {
        this.handleImageError(event.target);
      }
    }, true);
    
    // Проверяем существующие изображения
    document.addEventListener('DOMContentLoaded', () => {
      this.checkExistingImages();
    });
  }

  handleImageError(img) {
    const isMoviePoster = img.classList.contains('movie-poster');
    const isGalleryImage = img.closest('.gallery-image');
    
    if (isMoviePoster) {
      this.replacePosterWithPlaceholder(img);
    } else if (isGalleryImage) {
      this.replaceGalleryImageWithPlaceholder(img);
    } else {
      this.replaceWithGenericPlaceholder(img);
    }
  }

  replacePosterWithPlaceholder(img) {
    const placeholder = this.createPosterPlaceholder();
    img.parentNode.replaceChild(placeholder, img);
  }

  replaceGalleryImageWithPlaceholder(img) {
    const placeholder = this.createGalleryPlaceholder();
    img.parentNode.replaceChild(placeholder, img);
  }

  replaceWithGenericPlaceholder(img) {
    const placeholder = this.createGenericPlaceholder();
    img.parentNode.replaceChild(placeholder, img);
  }

  createPosterPlaceholder() {
    const placeholder = document.createElement('div');
    placeholder.className = 'image-placeholder movie-poster-placeholder';
    placeholder.style.width = '100%';
    placeholder.style.height = '100%';
    placeholder.style.minHeight = '200px';
    
    placeholder.innerHTML = `
      <div class="placeholder-icon">🎬</div>
      <div class="placeholder-text">Изображение<br>недоступно</div>
    `;
    
    return placeholder;
  }

  createGalleryPlaceholder() {
    const placeholder = document.createElement('div');
    placeholder.className = 'image-placeholder gallery-image-placeholder';
    placeholder.style.width = '100%';
    placeholder.style.height = '200px';
    
    placeholder.innerHTML = `
      <div class="placeholder-icon">🖼️</div>
      <div class="placeholder-text">Изображение<br>недоступно</div>
    `;
    
    return placeholder;
  }

  createGenericPlaceholder() {
    const placeholder = document.createElement('div');
    placeholder.className = 'image-placeholder generic-placeholder';
    placeholder.style.width = '100%';
    placeholder.style.height = '200px';
    
    placeholder.innerHTML = `
      <div class="placeholder-icon">📷</div>
      <div class="placeholder-text">Изображение<br>недоступно</div>
    `;
    
    return placeholder;
  }

  checkExistingImages() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      // Проверяем, загружено ли изображение
      if (!img.complete || img.naturalHeight === 0) {
        // Ждем загрузку или ошибку
        img.addEventListener('load', () => {
          // Изображение загружено успешно
        });
        
        img.addEventListener('error', () => {
          this.handleImageError(img);
        });
        
        // Если src пустой или undefined
        if (!img.src || img.src.includes('undefined') || img.src === '') {
          this.handleImageError(img);
        }
      }
    });
  }

  // Метод для создания placeholder SVG
  createPlaceholderSVG(width, height, text = 'Изображение недоступно', icon = '🖼️') {
    const svg = `
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#333" stroke-width="1" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        <rect width="100%" height="100%" fill="rgba(26, 26, 74, 0.8)" />
        <text x="50%" y="40%" text-anchor="middle" fill="#cccccc" font-size="24">${icon}</text>
        <text x="50%" y="60%" text-anchor="middle" fill="#cccccc" font-size="14" font-family="Arial">${text}</text>
      </svg>
    `;
    
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  }

  // Генерируем placeholder URLs для использования в HTML
  static getPlaceholderUrls() {
    const manager = new ImageFallbackManager();
    
    return {
      poster: manager.createPlaceholderSVG(300, 450, 'Изображение недоступно', '🎬'),
      gallery: manager.createPlaceholderSVG(400, 300, 'Изображение недоступно', '🖼️'),
      generic: manager.createPlaceholderSVG(400, 300, 'Изображение недоступно', '📷')
    };
  }
}

// Автоматическая инициализация
if (typeof window !== 'undefined') {
  window.ImageFallbackManager = ImageFallbackManager;
  
  // Инициализируем при загрузке
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new ImageFallbackManager();
    });
  } else {
    new ImageFallbackManager();
  }
}