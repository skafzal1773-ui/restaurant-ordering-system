/**
 * SAVORIA RESTAURANT MANAGEMENT SYSTEM - FOOD MENU MODULE
 */

const Menu = {
  currentCategory: 'All',
  searchQuery: '',
  filterVegOnly: false,
  filterSpicyOnly: false,
  filterChefSpecial: false,
  sortBy: 'default',

  init() {
    this.renderCategoryPills();
    this.renderMenu();
  },

  setCategory(category) {
    this.currentCategory = category;
    this.renderCategoryPills();
    this.renderMenu();
  },

  setSearch(query) {
    this.searchQuery = query.trim().toLowerCase();
    this.renderMenu();
  },

  toggleFilter(type) {
    if (type === 'veg') this.filterVegOnly = !this.filterVegOnly;
    if (type === 'spicy') this.filterSpicyOnly = !this.filterSpicyOnly;
    if (type === 'special') this.filterChefSpecial = !this.filterChefSpecial;
    this.renderMenu();
  },

  setSort(sortValue) {
    this.sortBy = sortValue;
    this.renderMenu();
  },

  getFilteredItems() {
    let items = [...Store.data.menu];

    // Category filter
    if (this.currentCategory !== 'All') {
      items = items.filter(i => i.category.toLowerCase() === this.currentCategory.toLowerCase());
    }

    // Search query
    if (this.searchQuery) {
      items = items.filter(i => 
        i.name.toLowerCase().includes(this.searchQuery) || 
        i.description.toLowerCase().includes(this.searchQuery) ||
        i.category.toLowerCase().includes(this.searchQuery)
      );
    }

    // Dietary filters
    if (this.filterVegOnly) items = items.filter(i => i.isVeg);
    if (this.filterSpicyOnly) items = items.filter(i => i.isSpicy);
    if (this.filterChefSpecial) items = items.filter(i => i.isChefSpecial);

    // Sorting
    if (this.sortBy === 'price-low') {
      items.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'price-high') {
      items.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    }

    return items;
  },

  renderCategoryPills() {
    const categories = ['All', 'Starters', 'Main Course', 'Fast Food', 'Desserts', 'Beverages'];
    const container = document.getElementById('menuCategoriesContainer');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
      <button onclick="Menu.setCategory('${cat}')" 
        class="category-pill ${this.currentCategory === cat ? 'active' : ''}">
        ${this.getCategoryIcon(cat)}
        <span>${cat}</span>
      </button>
    `).join('');
  },

  getCategoryIcon(cat) {
    switch (cat.toLowerCase()) {
      case 'all': return '<i class="fa-solid fa-border-all"></i>';
      case 'starters': return '<i class="fa-solid fa-bowl-food"></i>';
      case 'main course': return '<i class="fa-solid fa-utensils"></i>';
      case 'fast food': return '<i class="fa-solid fa-burger"></i>';
      case 'desserts': return '<i class="fa-solid fa-cake-candles"></i>';
      case 'beverages': return '<i class="fa-solid fa-martini-glass-citrus"></i>';
      default: return '<i class="fa-solid fa-plate-wheat"></i>';
    }
  },

  renderMenu() {
    const container = document.getElementById('menuGridContainer');
    const countDisplay = document.getElementById('menuItemsCount');
    if (!container) return;

    const items = this.getFilteredItems();

    if (countDisplay) {
      countDisplay.textContent = `Showing ${items.length} ${items.length === 1 ? 'dish' : 'dishes'}`;
    }

    if (items.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-12">
          <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-2xl">
            <i class="fa-solid fa-magnifying-glass"></i>
          </div>
          <h4 class="text-lg font-bold text-slate-700">No dishes match your filter</h4>
          <p class="text-sm text-slate-500 mt-1">Try resetting search query or selecting a different category.</p>
          <button onclick="Menu.resetFilters()" class="btn-secondary text-xs mt-4">
            Reset Filters
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = items.map(item => `
      <div class="food-card">
        <div class="food-image-wrapper">
          <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'">
          
          <!-- Badges Overlay -->
          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <span class="bg-white/95 backdrop-blur-sm px-2 py-1 rounded-md text-[11px] font-bold text-slate-800 shadow-sm flex items-center gap-1.5">
              <span class="${item.isVeg ? 'badge-veg' : 'badge-nonveg'}"></span>
              ${item.isVeg ? 'Veg' : 'Non-Veg'}
            </span>
            ${item.isChefSpecial ? `
              <span class="bg-amber-500 text-white px-2 py-1 rounded-md text-[11px] font-bold shadow-sm flex items-center gap-1">
                <i class="fa-solid fa-crown text-[10px]"></i> Chef's Choice
              </span>
            ` : ''}
            ${item.isSpicy ? `
              <span class="bg-red-500 text-white px-2 py-1 rounded-md text-[11px] font-bold shadow-sm flex items-center gap-1">
                <i class="fa-solid fa-fire-flame-curved text-[10px]"></i> Spicy
              </span>
            ` : ''}
          </div>

          <div class="absolute bottom-3 right-3 bg-slate-950/80 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1">
            <i class="fa-solid fa-star text-amber-400 text-xs"></i>
            <span>${item.rating ? item.rating.toFixed(1) : '4.8'}</span>
            <span class="text-slate-400 text-[10px]">(${item.reviewsCount || 90})</span>
          </div>
        </div>

        <div class="p-5 flex flex-col flex-grow justify-between">
          <div>
            <div class="flex items-center justify-between text-xs text-slate-500 mb-1.5">
              <span class="font-semibold text-orange-600 uppercase tracking-wider text-[10px]">${item.category}</span>
              <span class="flex items-center gap-1">
                <i class="fa-regular fa-clock"></i> ${item.prepTime || '15 min'}
                &bull; ${item.calories || 450} kcal
              </span>
            </div>

            <h3 class="font-bold text-lg text-slate-900 mb-2 leading-snug cursor-pointer hover:text-orange-600 transition" onclick="Menu.openItemModal('${item.id}')">
              ${item.name}
            </h3>

            <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
              ${item.description}
            </p>
          </div>

          <div class="pt-3 border-t border-slate-100 flex items-center justify-between mt-auto">
            <div>
              <span class="text-xs text-slate-400 block">Price</span>
              <span class="text-xl font-extrabold text-slate-900">$${item.price.toFixed(2)}</span>
            </div>

            <button onclick="Cart.addItem(${JSON.stringify(item).replace(/"/g, '&quot;')})" 
              class="btn-primary py-2 px-3.5 text-xs font-bold rounded-lg shadow-sm">
              <i class="fa-solid fa-plus"></i> Add
            </button>
          </div>
        </div>
      </div>
    `).join('');
  },

  resetFilters() {
    this.currentCategory = 'All';
    this.searchQuery = '';
    this.filterVegOnly = false;
    this.filterSpicyOnly = false;
    this.filterChefSpecial = false;
    this.sortBy = 'default';

    const searchInput = document.getElementById('menuSearchInput');
    if (searchInput) searchInput.value = '';

    const vegCheckbox = document.getElementById('filterVegCheckbox');
    if (vegCheckbox) vegCheckbox.checked = false;

    this.renderCategoryPills();
    this.renderMenu();
  },

  openItemModal(itemId) {
    const item = Store.data.menu.find(i => i.id === itemId);
    if (!item) return;

    const modal = document.getElementById('foodDetailModal');
    const content = document.getElementById('foodDetailModalContent');
    if (!modal || !content) return;

    content.innerHTML = `
      <div class="relative">
        <img src="${item.image}" alt="${item.name}" class="w-full h-64 object-cover" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'">
        <button onclick="document.getElementById('foodDetailModal').classList.add('hidden')" class="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900 transition">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="p-6">
        <div class="flex items-center gap-2 mb-2">
          <span class="${item.isVeg ? 'badge-veg' : 'badge-nonveg'}"></span>
          <span class="text-xs font-bold uppercase tracking-wider text-orange-600">${item.category}</span>
          ${item.isChefSpecial ? '<span class="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded">Chef Special</span>' : ''}
        </div>

        <h2 class="text-2xl font-bold text-slate-900 mb-2">${item.name}</h2>
        <p class="text-slate-600 text-sm leading-relaxed mb-5">${item.description}</p>

        <div class="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl mb-6 text-center text-xs">
          <div>
            <span class="text-slate-400 block mb-1">Rating</span>
            <span class="font-bold text-slate-800 flex items-center justify-center gap-1">
              <i class="fa-solid fa-star text-amber-400 text-xs"></i> ${item.rating || 4.9}
            </span>
          </div>
          <div>
            <span class="text-slate-400 block mb-1">Prep Time</span>
            <span class="font-bold text-slate-800">${item.prepTime || '15 min'}</span>
          </div>
          <div>
            <span class="text-slate-400 block mb-1">Calories</span>
            <span class="font-bold text-slate-800">${item.calories || 450} kcal</span>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-slate-100">
          <div>
            <span class="text-xs text-slate-400 block">Unit Price</span>
            <span class="text-2xl font-black text-slate-900">$${item.price.toFixed(2)}</span>
          </div>
          <button onclick="Cart.addItem(${JSON.stringify(item).replace(/"/g, '&quot;')}); document.getElementById('foodDetailModal').classList.add('hidden')" class="btn-primary py-3 px-6">
            <i class="fa-solid fa-bag-shopping"></i> Add to Order
          </button>
        </div>
      </div>
    `;

    modal.classList.remove('hidden');
  }
};
