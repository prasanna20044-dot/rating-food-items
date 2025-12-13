// ===================================
// FOOD RATING SYSTEM - JAVASCRIPT
// ===================================

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    initializeRatings();
    initializeFilters();
    loadSavedRatings();
});

// ===================================
// RATING FUNCTIONALITY
// ===================================

function initializeRatings() {
    const allStarContainers = document.querySelectorAll('.stars');

    allStarContainers.forEach(container => {
        const stars = container.querySelectorAll('.star');
        const foodId = container.dataset.foodId;

        stars.forEach(star => {
            // Click event - Set rating
            star.addEventListener('click', function () {
                const rating = parseInt(this.dataset.rating);
                setRating(container, rating, foodId);
            });

            // Hover event - Preview rating
            star.addEventListener('mouseenter', function () {
                const rating = parseInt(this.dataset.rating);
                previewRating(container, rating);
            });
        });

        // Mouse leave - Reset to current rating
        container.addEventListener('mouseleave', function () {
            const currentRating = getCurrentRating(foodId);
            displayRating(container, currentRating);
        });
    });
}

function setRating(container, rating, foodId) {
    // Save rating to localStorage
    localStorage.setItem(`rating_${foodId}`, rating);

    // Display the rating
    displayRating(container, rating);

    // Add animation effect
    const stars = container.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.style.animation = 'none';
            setTimeout(() => {
                star.style.animation = `starPop 0.3s ease ${index * 0.1}s`;
            }, 10);
        }
    });
}

function previewRating(container, rating) {
    const stars = container.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.add('hover');
        } else {
            star.classList.remove('hover');
        }
    });
}

function displayRating(container, rating) {
    const stars = container.querySelectorAll('.star');
    const ratingValue = container.querySelector('.rating-value');

    stars.forEach((star, index) => {
        star.classList.remove('hover');
        if (index < rating) {
            star.classList.add('filled');
        } else {
            star.classList.remove('filled');
        }
    });

    ratingValue.textContent = rating > 0 ? `${rating}/5` : '0/5';
}

function getCurrentRating(foodId) {
    const savedRating = localStorage.getItem(`rating_${foodId}`);
    return savedRating ? parseInt(savedRating) : 0;
}

function loadSavedRatings() {
    const allStarContainers = document.querySelectorAll('.stars');

    allStarContainers.forEach(container => {
        const foodId = container.dataset.foodId;
        const savedRating = getCurrentRating(foodId);
        if (savedRating > 0) {
            displayRating(container, savedRating);
        }
    });
}

// ===================================
// FILTER FUNCTIONALITY
// ===================================

function initializeFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(button => {
        button.addEventListener('click', function () {
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Filter food cards
            const category = this.dataset.category;
            filterFoodCards(category);
        });
    });
}

function filterFoodCards(category) {
    const foodCards = document.querySelectorAll('.food-card');

    foodCards.forEach((card, index) => {
        const cardCategory = card.dataset.category;

        if (category === 'all' || cardCategory === category) {
            // Show card with animation
            card.classList.remove('hidden', 'fade-out');
            card.style.animation = 'none';
            setTimeout(() => {
                card.style.animation = `fadeInUp 0.6s ease ${index * 0.1}s both`;
            }, 10);
        } else {
            // Hide card with animation
            card.classList.add('fade-out');
            setTimeout(() => {
                card.classList.add('hidden');
            }, 300);
        }
    });
}

// ===================================
// SMOOTH SCROLL ANIMATION
// ===================================

// Add intersection observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all food cards
document.querySelectorAll('.food-card').forEach(card => {
    observer.observe(card);
});

// ===================================
// UTILITY FUNCTIONS
// ===================================

// Clear all ratings (for testing purposes)
function clearAllRatings() {
    const allStarContainers = document.querySelectorAll('.stars');
    allStarContainers.forEach(container => {
        const foodId = container.dataset.foodId;
        localStorage.removeItem(`rating_${foodId}`);
        displayRating(container, 0);
    });
    console.log('All ratings cleared!');
}

// Get average rating across all items
function getAverageRating() {
    const allStarContainers = document.querySelectorAll('.stars');
    let total = 0;
    let count = 0;

    allStarContainers.forEach(container => {
        const foodId = container.dataset.foodId;
        const rating = getCurrentRating(foodId);
        if (rating > 0) {
            total += rating;
            count++;
        }
    });

    return count > 0 ? (total / count).toFixed(2) : 0;
}

// Export ratings data
function exportRatings() {
    const allStarContainers = document.querySelectorAll('.stars');
    const ratingsData = {};

    allStarContainers.forEach(container => {
        const foodId = container.dataset.foodId;
        const rating = getCurrentRating(foodId);
        const foodName = container.closest('.food-card').querySelector('.food-name').textContent;
        ratingsData[foodName] = rating;
    });

    console.log('Current Ratings:', ratingsData);
    console.log('Average Rating:', getAverageRating());
    return ratingsData;
}

// Make utility functions available in console
window.clearAllRatings = clearAllRatings;
window.exportRatings = exportRatings;
window.getAverageRating = getAverageRating;
