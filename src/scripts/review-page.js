// Review page functionality
class ReviewPageManager {
  constructor() {
    this.reviews = [];
    this.currentReviewSlug = null;
    this.currentReviewIndex = -1;
    this.init();
  }

  async init() {
    // Получаем slug рецензии из URL параметров
    this.currentReviewSlug = this.getReviewSlugFromURL();
    
    if (!this.currentReviewSlug) {
      this.showError('Рецензия не найдена');
      return;
    }

    await this.loadAllReviews();
    await this.loadCurrentReview();
    this.setupNavigation();
    this.setupAudio();
  }

  getReviewSlugFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('review');
  }

  async loadAllReviews() {
    // Список файлов рецензий (такой же как в reviews.js)
    const reviewFiles = [
      'terminator-2-review.html'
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
          const review = this.parseReviewData(article, file);
          this.reviews.push(review);
        }
      } catch (error) {
        console.log(`Не удалось загрузить рецензию: ${file}`, error);
      }
    }

    // Находим индекс текущей рецензии
    this.currentReviewIndex = this.reviews.findIndex(r => r.movie === this.currentReviewSlug);
  }

  parseReviewData(article, filename) {
    return {
      movie: article.dataset.movie || '',
      year: parseInt(article.dataset.year) || 0,
      genre: article.dataset.genre || '',
      rating: parseInt(article.dataset.rating) || 0,
      title: article.querySelector('h2')?.textContent || 'Без названия',
      author: article.querySelector('.author')?.textContent?.replace('Автор: ', '') || 'Анонимный автор',
      date: article.querySelector('.date')?.textContent?.replace('Дата публикации: ', '') || '',
      filename: filename,
      element: article.cloneNode(true)
    };
  }

  async loadCurrentReview() {
    const review = this.reviews.find(r => r.movie === this.currentReviewSlug);
    
    if (!review) {
      this.showError('Рецензия не найдена');
      return;
    }

    // Обновляем заголовок страницы
    document.getElementById('page-title').textContent = `${review.title} - КИНОКЛУБ "ОПТИЧЕСКИЙ ЗУМ"`;
    
    // Вставляем рецензию в контейнер
    const contentContainer = document.getElementById('review-content');
    contentContainer.innerHTML = '';
    contentContainer.appendChild(review.element);

    // Настраиваем рейтинг звездами
    this.setupRatingStars();
  }

  setupNavigation() {
    const prevBtn = document.getElementById('prev-review');
    const nextBtn = document.getElementById('next-review');
    
    // Показываем кнопки навигации если есть другие рецензии
    if (this.reviews.length > 1) {
      const hasPrev = this.currentReviewIndex > 0;
      const hasNext = this.currentReviewIndex < this.reviews.length - 1;
      
      if (hasPrev) {
        prevBtn.style.display = 'inline-block';
        prevBtn.onclick = () => this.navigateToReview(-1);
      }
      
      if (hasNext) {
        nextBtn.style.display = 'inline-block';
        nextBtn.onclick = () => this.navigateToReview(1);
      }
    }
  }

  navigateToReview(direction) {
    const newIndex = this.currentReviewIndex + direction;
    if (newIndex >= 0 && newIndex < this.reviews.length) {
      const newReview = this.reviews[newIndex];
      window.location.href = `review.html?review=${newReview.movie}`;
    }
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

  setupAudio() {
    // Такая же логика аудио как на главной странице
    document.body.addEventListener('click', async () => {
      try {
        if (Tone.context.state !== 'running') {
          await Tone.start();
          
          const synth = new Tone.Synth().toDestination();
          const melody = ['C4', 'E4', 'G4', 'C5', 'A4', 'G4', 'E4', 'C4'];
          let index = 0;

          Tone.Transport.scheduleRepeat(time => {
            const note = melody[index % melody.length];
            synth.triggerAttackRelease(note, '8n', time);
            index++;
          }, '4n');

          Tone.Transport.start();
        }
      } catch (error) {
        console.log('Audio не может быть запущен:', error);
      }
    }, { once: true });
  }

  showError(message) {
    const contentContainer = document.getElementById('review-content');
    contentContainer.innerHTML = `
      <div class="error-message">
        <div class="error-icon">⚠️</div>
        <h2>Ошибка</h2>
        <p>${message}</p>
        <button onclick="goBack()" class="back-button">Вернуться к каталогу</button>
      </div>
    `;
  }
}

// Функция для возврата на главную страницу
function goBack() {
  window.location.href = 'index.html';
}

// Инициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
  new ReviewPageManager();
});