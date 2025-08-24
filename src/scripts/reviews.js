// Review management system
class ReviewManager {
  constructor() {
    this.reviews = [];
    this.currentFilter = 'all';
    this.currentSort = 'date-desc';
    this.init();
  }
  
  async init() {
    await this.loadReviews();
    this.setupEventListeners();
    this.renderReviews();
    this.setupRatingStars();
  }
  
  async loadReviews() {
    // Список файлов рецензий (для GitHub Pages нужно указывать вручную)
    const reviewFiles = [
      // Добавляйте новые файлы рецензий сюда
    ];
    
    for (const file of reviewFiles) {
      try {
        const response = await fetch(`reviews/${file}`);
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        const article = doc.querySelector('.review-article');
        
        if (article) {
          const review = this.parseReviewData(article);
          review.file = file;
          this.reviews.push(review);
        }
      } catch (error) {
        console.log(`Не удалось загрузить рецензию: ${file}`, error);
      }
    }
  }
  
  parseReviewData(article) {
    const posterImg = article.querySelector('.movie-poster');
    const introText = article.querySelector('.section.intro p');
    
    return {
      movie: article.dataset.movie || '',
      year: parseInt(article.dataset.year) || 0,
      genre: article.dataset.genre || '',
      rating: parseInt(article.dataset.rating) || 0,
      title: article.querySelector('h2')?.textContent || 'Без названия',
      author: article.querySelector('.author')?.textContent?.replace('Автор: ', '') || 'Анонимный автор',
      date: article.querySelector('.date')?.textContent?.replace('Дата публикации: ', '') || '',
      posterUrl: posterImg?.src || '',
      previewText: introText?.textContent?.substring(0, 150) + '...' || 'Предварительный текст недоступен...',
      director: article.querySelector('.meta-item span')?.textContent || 'Неизвестный режиссер',
      element: article.cloneNode(true)
    };
  }
  
  setupEventListeners() {
    // Фильтры по жанрам
    const genreFilter = document.getElementById('genre-filter');
    if (genreFilter) {
      genreFilter.addEventListener('change', (e) => {
        this.currentFilter = e.target.value;
        this.renderReviews();
      });
    }
    
    // Сортировка
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.renderReviews();
      });
    }
    
    // Поиск
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderReviews();
      });
    }
  }
  
  renderReviews() {
    const container = document.querySelector('.reviews-container');
    if (!container) return;
    
    let filteredReviews = this.filterReviews();
    filteredReviews = this.sortReviews(filteredReviews);
    
    container.innerHTML = '';
    
    if (filteredReviews.length === 0) {
      container.innerHTML = `
        <div class="no-reviews-found">
          <div class="empty-icon">🎬</div>
          <div class="empty-title">Здесь скоро появятся рецензии</div>
          <div class="empty-description">Наши эксперты усердно работают над анализом кинематографических произведений</div>
        </div>
      `;
      return;
    }
    
    // Создаем контейнер для карточек
    const cardsGrid = document.createElement('div');
    cardsGrid.className = 'review-cards-grid';
    
    filteredReviews.forEach(review => {
      const card = this.createReviewCard(review);
      cardsGrid.appendChild(card);
    });
    
    container.appendChild(cardsGrid);
  }
  
  createReviewCard(review) {
    const card = document.createElement('div');
    card.className = 'review-card';
    card.dataset.movie = review.movie;
    
    // Генерируем звезды рейтинга
    const starsHtml = this.generateStarsHtml(review.rating);
    
    card.innerHTML = `
      <div class="card-header">
        <img src="${review.posterUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDIwIDAgTCAwIDAgMCAyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEiIG9wYWNpdHk9IjAuMyIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIgLz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJyZ2JhKDI2LCAyNiwgNzQsIDAuOCkiIC8+PHRleHQgeD0iNTAlIiB5PSI0MCUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNjY2NjY2MiIGZvbnQtc2l6ZT0iMjQiPvCfjqw8L3RleHQ+PHRleHQgeD0iNTAlIiB5PSI2MCUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNjY2NjY2MiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCI+0JjQt9C+0LHRgNCw0LbQtdC90LjQtSDQvdC10LTQvtGB0YLRg9C/0L3QvjwvdGV4dD48L3N2Zz4='}" alt="Постер ${review.title}" class="movie-poster" 
             onerror="this.onerror=null; this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjQ1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDIwIDAgTCAwIDAgMCAyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjEiIG9wYWNpdHk9IjAuMyIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIgLz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJyZ2JhKDI2LCAyNiwgNzQsIDAuOCkiIC8+PHRleHQgeD0iNTAlIiB5PSI0MCUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNjY2NjY2MiIGZvbnQtc2l6ZT0iMjQiPvCfjqw8L3RleHQ+PHRleHQgeD0iNTAlIiB5PSI2MCUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNjY2NjY2MiIGZvbnQtc2l6ZT0iMTQiIGZvbnQtZmFtaWx5PSJBcmlhbCI+0JjQt9C+0LHRgNCw0LbQtdC90LjQtSDQvdC10LTQvtGB0YLRg9C/0L3QvjwvdGV4dD48L3N2Zz4=';">{
        <div class="rating-overlay">
          <div class="stars">${starsHtml}</div>
          <span class="rating-number">${review.rating}/5</span>
        </div>
        <div class="year-badge">${review.year}</div>
      </div>
      <div class="card-body">
        <h3 class="movie-title">${review.title}</h3>
        <div class="movie-meta">
          <span class="meta-item">${review.genre}</span>
          <span class="meta-item">${review.director}</span>
        </div>
        <p class="preview-text">${review.previewText}</p>
        <div class="card-footer">
          <span class="author">${review.author}</span>
          <a href="review.html?review=${review.movie}" class="read-more">
            Читать полностью
          </a>
        </div>
      </div>
    `;
    
    return card;
  }
  
  generateStarsHtml(rating) {
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      const filled = i <= rating ? 'filled' : '';
      starsHtml += `<span class="star ${filled}">★</span>`;
    }
    return starsHtml;
  }
  
  filterReviews() {
    return this.reviews.filter(review => {
      const matchesGenre = this.currentFilter === 'all' || review.genre.includes(this.currentFilter);
      const matchesSearch = !this.searchQuery || 
        review.title.toLowerCase().includes(this.searchQuery) ||
        review.author.toLowerCase().includes(this.searchQuery);
      
      return matchesGenre && matchesSearch;
    });
  }
  
  sortReviews(reviews) {
    return reviews.sort((a, b) => {
      switch (this.currentSort) {
        case 'rating-desc':
          return b.rating - a.rating;
        case 'rating-asc':
          return a.rating - b.rating;
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'year-desc':
          return b.year - a.year;
        case 'year-asc':
          return a.year - b.year;
        case 'date-desc':
        default:
          return new Date(b.date.split('.').reverse().join('-')) - 
                 new Date(a.date.split('.').reverse().join('-'));
      }
    });
  }
  
  setupRatingStars() {
    document.querySelectorAll('.rating[data-rating]').forEach(rating => {
      const ratingValue = parseInt(rating.dataset.rating);
      const stars = rating.querySelectorAll('.star');
      
      stars.forEach((star, index) => {
        if (index < ratingValue) {
          star.classList.add('filled');
        } else {
          star.classList.remove('filled');
        }
      });
    });
  }
  
  // Метод для получения статистики
  getStats() {
    const totalReviews = this.reviews.length;
    const averageRating = this.reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
    const genres = [...new Set(this.reviews.flatMap(review => review.genre.split(', ')))];
    
    return {
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10,
      genres,
      latestReview: this.reviews.sort((a, b) => 
        new Date(b.date.split('.').reverse().join('-')) - 
        new Date(a.date.split('.').reverse().join('-'))
      )[0]
    };
  }
  
}

// Экспорт для использования в main.js
if (typeof window !== 'undefined') {
  window.ReviewManager = ReviewManager;
}