// Main JavaScript functionality
class OpticalZoomSite {
  constructor() {
    this.audioContext = null;
    this.isAudioStarted = false;
    this.reviewManager = null;
    this.init();
  }

  init() {
    this.setupAudio();
    this.setupFormHandlers();
    this.setupInteractiveElements();
    this.initializeReviewSystem();
  }

  async initializeReviewSystem() {
    if (window.ReviewManager) {
      this.reviewManager = new ReviewManager();
      
      // Сохраняем экземпляр глобально для доступа к модальным окнам
      window.reviewManagerInstance = this.reviewManager;
      
      // Добавляем статистику после загрузки рецензий
      setTimeout(() => {
        this.displayStats();
      }, 1000);
    }
  }

  setupAudio() {
    // Автовоспроизведение звука при первом клике
    document.body.addEventListener('click', () => {
      if (this.audioContext?.state !== 'running') {
        this.startRetroMusic();
      }
    }, { once: true });
  }

  async startRetroMusic() {
    try {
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
      this.isAudioStarted = true;
    } catch (error) {
      console.log('Audio не может быть запущен:', error);
    }
  }

  setupFormHandlers() {
    // Обработчик формы гостевой книги
    const guestbookForm = document.querySelector('.guestbook-form form');
    if (guestbookForm) {
      guestbookForm.addEventListener('submit', this.handleGuestbookSubmit.bind(this));
    }

    // Обработчик кнопки отправки
    const submitButton = document.querySelector('.guestbook-form button');
    if (submitButton) {
      submitButton.addEventListener('click', this.handleGuestbookSubmit.bind(this));
    }
  }

  handleGuestbookSubmit(event) {
    event.preventDefault();
    
    const name = event.target.closest('form')?.querySelector('input[name="name"]')?.value;
    const message = event.target.closest('form')?.querySelector('textarea[name="message"]')?.value;
    
    if (name && message) {
      this.addGuestbookEntry(name, message);
      event.target.closest('form').reset();
    }
    
    alert('Ваше сообщение отправлено на модерацию. Благодарим за участие!');
  }

  addGuestbookEntry(name, message) {
    const guestbook = document.querySelector('.guestbook');
    const form = document.querySelector('.guestbook-form');
    
    const newEntry = document.createElement('div');
    newEntry.className = 'guestbook-entry';
    newEntry.innerHTML = `
      <p class="author">${this.escapeHtml(name)}:</p>
      <p>${this.escapeHtml(message)}</p>
    `;
    
    guestbook.insertBefore(newEntry, form);
  }

  setupInteractiveElements() {
    // Добавляем интерактивность к рецензиям
    const reviews = document.querySelectorAll('.review');
    reviews.forEach(review => {
      review.addEventListener('mouseenter', () => {
        review.style.transform = 'scale(1.02)';
        review.style.transition = 'transform 0.3s ease';
      });
      
      review.addEventListener('mouseleave', () => {
        review.style.transform = 'scale(1)';
      });
    });
  }

  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  displayStats() {
    if (!this.reviewManager) return;
    
    const stats = this.reviewManager.getStats();
    const newsSection = document.querySelector('.news-section');
    
    if (newsSection && stats.totalReviews > 0) {
      const statsHTML = `
        <section class="stats-section">
          <h2>СТАТИСТИКА КИНОКЛУБА</h2>
          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-value">${stats.totalReviews}</span>
              <span class="stat-label">Всего рецензий</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${stats.averageRating}</span>
              <span class="stat-label">Средний рейтинг</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${stats.genres.length}</span>
              <span class="stat-label">Жанров</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${stats.latestReview ? stats.latestReview.date : 'н/д'}</span>
              <span class="stat-label">Последняя рецензия</span>
            </div>
          </div>
        </section>
      `;
      
      newsSection.insertAdjacentHTML('beforebegin', statsHTML);
    }
  }
}

// Инициализация при загрузке DOM
document.addEventListener('DOMContentLoaded', () => {
  new OpticalZoomSite();
});