/**
 * NexLib - Library Management System
 * Vanilla JavaScript Implementation
 */

// --- Data Persistence Layer ---
const STORAGE_KEYS = {
    BOOKS: 'nexlib_books',
    USERS: 'nexlib_users',
    SESSION: 'nexlib_session',
    THEME: 'nexlib_theme'
};

const INITIAL_BOOKS = [
    { id: 1, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Non Fiction', isBorrowed: false, borrowedBy: null, dueDate: null },
    { id: 2, title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'History', isBorrowed: false, borrowedBy: null, dueDate: null },
    { id: 3, title: '1984', author: 'George Orwell', category: 'Science Fiction', isBorrowed: false, borrowedBy: null, dueDate: null },
    { id: 4, title: 'The Martian', author: 'Andy Weir', category: 'Technology', isBorrowed: false, borrowedBy: null, dueDate: null },
    { id: 5, title: 'A Short History of Nearly Everything', author: 'Bill Bryson', category: 'Technology', isBorrowed: false, borrowedBy: null, dueDate: null }
];

// --- Application State ---
let books = JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKS)) || INITIAL_BOOKS;
let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION)) || null;

// --- Helper Functions ---
const saveToStorage = () => {
    localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(currentUser));
};

// --- Theme Management ---
const toggleTheme = () => {
    const body = document.body;
    const isLight = body.classList.toggle('light-mode');
    const icon = document.getElementById('theme_icon');
    
    if (isLight) {
        icon.setAttribute('data-lucide', 'sun');
        localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    } else {
        icon.setAttribute('data-lucide', 'moon');
        localStorage.setItem(STORAGE_KEYS.THEME, 'dark');
    }
    lucide.createIcons();
};

const initTheme = () => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        document.getElementById('theme_icon').setAttribute('data-lucide', 'sun');
    }
    lucide.createIcons();
};

const switchView = (viewId) => {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    // Update navigation based on session
    const nav = document.getElementById('nav_links');
    const userDisplay = document.getElementById('user_display');
    
    if (currentUser) {
        nav.classList.remove('hidden');
        userDisplay.textContent = `Logged in as: ${currentUser.username} (${currentUser.type})`;
    } else {
        nav.classList.add('hidden');
    }

    // Refresh dashboard data whenever switching to them
    if (viewId === 'admin_dashboard_view') renderAdminDashboard();
    if (viewId === 'user_dashboard_view') renderUserDashboard();
};

// --- Authentication Logic ---
const handleAdminLogin = (e) => {
    e.preventDefault();
    const user = document.getElementById('admin_username').value;
    const pass = document.getElementById('admin_password').value;
    const errorEl = document.getElementById('admin_error');

    if (user === 'admin' && pass === 'admin123') {
        currentUser = { username: 'admin', type: 'admin' };
        errorEl.classList.add('hidden');
        saveToStorage();
        switchView('admin_dashboard_view');
    } else {
        errorEl.classList.remove('hidden');
    }
};

const handleUserSignup = (e) => {
    e.preventDefault();
    const username = document.getElementById('signup_username').value.trim();
    const password = document.getElementById('signup_password').value;
    const confirm = document.getElementById('signup_confirm').value;
    const errorEl = document.getElementById('signup_error');

    if (password !== confirm) {
        errorEl.textContent = "Passwords do not match!";
        errorEl.classList.remove('hidden');
        return;
    }

    if (users.find(u => u.username === username)) {
        errorEl.textContent = "Username already exists!";
        errorEl.classList.remove('hidden');
        return;
    }

    users.push({ username, password, borrowedCount: 0 });
    saveToStorage();
    alert('Account created successfully! Please log in.');
    switchView('login_user_view');
};

const handleUserLogin = (e) => {
    e.preventDefault();
    const username = document.getElementById('login_username').value;
    const password = document.getElementById('login_password').value;
    const errorEl = document.getElementById('login_error');

    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        currentUser = { username, type: 'user' };
        errorEl.classList.add('hidden');
        saveToStorage();
        switchView('user_dashboard_view');
    } else {
        errorEl.classList.remove('hidden');
    }
};

const handleLogout = () => {
    currentUser = null;
    saveToStorage();
    switchView('landing_view');
};

// --- Admin Dashboard Logic ---
const renderAdminDashboard = (searchQuery = '') => {
    const bookList = document.getElementById('admin_book_list');
    const logsTable = document.getElementById('borrowing_logs_table');
    
    // Stats
    document.getElementById('stat_total').textContent = books.length;
    document.getElementById('stat_borrowed').textContent = books.filter(b => b.isBorrowed).length;
    document.getElementById('stat_available').textContent = books.filter(b => !b.isBorrowed).length;

    // Filtered Books
    const filteredBooks = books.filter(b => 
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        b.author.toLowerCase().includes(searchQuery.toLowerCase())
    );

    bookList.innerHTML = filteredBooks.map(book => {
        const catClass = book.category?.toLowerCase().replace(' ', '-') || 'tech';
        return `
        <div class="book-card glass">
            <div>
                <div class="flex-between mb-2">
                    <span class="badge badge-${catClass}">${book.category || 'General'}</span>
                    <span class="badge ${book.isBorrowed ? 'badge-borrowed' : 'badge-available'}">
                        ${book.isBorrowed ? 'Borrowed' : 'Available'}
                    </span>
                </div>
                <div class="book-title">${book.title}</div>
                <div class="book-author">by ${book.author}</div>
            </div>
            <div class="mt-4 flex-col gap-2">
                <button class="btn btn-secondary btn-full" onclick="openEditModal(${book.id})">Edit</button>
                <button class="btn btn-danger btn-full" onclick="deleteBook(${book.id})">Delete</button>
            </div>
        </div>
    `;}).join('');

    // Logs
    logsTable.innerHTML = books.filter(b => b.isBorrowed).map(book => `
        <tr>
            <td>${book.title}</td>
            <td>${book.borrowedBy}</td>
            <td>${book.dueDate}</td>
            <td><span class="badge badge-borrowed">Out</span></td>
        </tr>
    `).join('');
};

const addOrUpdateBook = (e) => {
    e.preventDefault();
    const id = document.getElementById('edit_book_id').value;
    const title = document.getElementById('book_title').value;
    const author = document.getElementById('book_author').value;
    const category = document.getElementById('book_category').value;

    if (id) {
        // Update
        const index = books.findIndex(b => b.id == id);
        books[index] = { ...books[index], title, author, category };
    } else {
        // Add
        books.push({
            id: Date.now(),
            title,
            author,
            category,
            isBorrowed: false,
            borrowedBy: null,
            dueDate: null
        });
    }

    saveToStorage();
    closeModal();
    renderAdminDashboard();
};

const deleteBook = (id) => {
    if (confirm('Are you sure you want to delete this book?')) {
        books = books.filter(b => b.id !== id);
        saveToStorage();
        renderAdminDashboard();
    }
};

// --- User Dashboard Logic ---
const renderUserDashboard = (filter = 'all', searchQuery = '', categoryFilter = 'all') => {
    const list = document.getElementById('user_book_list');
    const greeting = document.getElementById('user_greeting');
    const borrowedCountEl = document.getElementById('user_borrowed_count');
    const deadlineAlert = document.getElementById('near_deadline_alert');

    greeting.textContent = currentUser.username;
    
    const userBooks = books.filter(b => b.borrowedBy === currentUser.username);
    borrowedCountEl.textContent = `${userBooks.length}/3`;

    // Deadline Alert (simple UI check)
    const hasNearDeadline = userBooks.some(b => {
        const diff = new Date(b.dueDate) - new Date();
        return diff < (1000 * 60 * 60 * 24 * 2); // Less than 2 days
    });
    deadlineAlert.classList.toggle('hidden', !hasNearDeadline);

    let filtered = books;
    if (filter === 'available') filtered = books.filter(b => !b.isBorrowed);
    if (filter === 'mine') filtered = userBooks;

    if (categoryFilter !== 'all') {
        filtered = filtered.filter(b => b.category === categoryFilter);
    }

    if (searchQuery) {
        filtered = filtered.filter(b => 
            b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            b.author.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    list.innerHTML = filtered.map(book => {
        const catClass = book.category?.toLowerCase().replace(' ', '-') || 'tech';
        return `
        <div class="book-card glass">
            <div>
                <div class="flex-between mb-2">
                    <span class="badge badge-${catClass}">${book.category || 'General'}</span>
                    <span class="badge ${book.isBorrowed ? 'badge-borrowed' : 'badge-available'}">
                        ${book.isBorrowed ? (book.borrowedBy === currentUser.username ? 'Borrowed by You' : 'Issued') : 'Available'}
                    </span>
                </div>
                <div class="book-title">${book.title}</div>
                <div class="book-author">by ${book.author}</div>
                ${book.dueDate ? `<div class="text-muted mt-2 small">Due: ${book.dueDate}</div>` : ''}
            </div>
            <div class="mt-4">
                ${!book.isBorrowed 
                    ? `<button class="btn btn-primary btn-full" onclick="borrowBook(${book.id})">Borrow Book</button>`
                    : (book.borrowedBy === currentUser.username 
                        ? `<button class="btn btn-secondary btn-full" onclick="returnBook(${book.id})">Return Book</button>`
                        : `<button class="btn btn-secondary btn-full" disabled>Not Available</button>`
                    )
                }
            </div>
        </div>
    `;}).join('');
};

const borrowBook = (id) => {
    const userBooks = books.filter(b => b.borrowedBy === currentUser.username);
    if (userBooks.length >= 3) {
        alert("You cannot borrow more than 3 books at a time!");
        return;
    }

    const index = books.findIndex(b => b.id === id);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14); // 2 week deadline

    books[index] = {
        ...books[index],
        isBorrowed: true,
        borrowedBy: currentUser.username,
        dueDate: dueDate.toISOString().split('T')[0]
    };

    saveToStorage();
    renderUserDashboard();
};

const returnBook = (id) => {
    const index = books.findIndex(b => b.id === id);
    books[index] = {
        ...books[index],
        isBorrowed: false,
        borrowedBy: null,
        dueDate: null
    };

    saveToStorage();
    renderUserDashboard();
};

// --- Modal Controls ---
const openModal = () => {
    document.getElementById('modal_title').textContent = "Add New Book";
    document.getElementById('edit_book_id').value = "";
    document.getElementById('book_form').reset();
    document.getElementById('book_modal_overlay').style.display = 'flex';
};

const openEditModal = (id) => {
    const book = books.find(b => b.id === id);
    document.getElementById('modal_title').textContent = "Edit Book";
    document.getElementById('edit_book_id').value = book.id;
    document.getElementById('book_title').value = book.title;
    document.getElementById('book_author').value = book.author;
    document.getElementById('book_category').value = book.category || "";
    document.getElementById('book_modal_overlay').style.display = 'flex';
};

const closeModal = () => {
    document.getElementById('book_modal_overlay').style.display = 'none';
};

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    // Auth Forms
    document.getElementById('admin_login_form').addEventListener('submit', handleAdminLogin);
    document.getElementById('user_signup_form').addEventListener('submit', handleUserSignup);
    document.getElementById('user_login_form').addEventListener('submit', handleUserLogin);
    
    // UI Buttons
    document.getElementById('theme_toggle').addEventListener('click', toggleTheme);
    document.getElementById('logout_btn').addEventListener('click', handleLogout);
    document.getElementById('logo_btn').addEventListener('click', () => {
        if (!currentUser) switchView('landing_view');
    });
    
    document.getElementById('add_book_btn').addEventListener('click', openModal);
    document.getElementById('close_modal_btn').addEventListener('click', closeModal);
    document.getElementById('book_form').addEventListener('submit', addOrUpdateBook);

    // Search & Filters
    document.getElementById('admin_search').addEventListener('input', (e) => renderAdminDashboard(e.target.value));
    
    const handleUserFilters = () => {
        const query = document.getElementById('user_search').value;
        const cat = document.getElementById('category_filter').value;
        // Find active tab
        const activeTab = document.querySelector('.active_filter').id.replace('filter_', '');
        renderUserDashboard(activeTab, query, cat);
    };

    document.getElementById('user_search').addEventListener('input', handleUserFilters);
    document.getElementById('category_filter').addEventListener('change', handleUserFilters);
    
    ['filter_all', 'filter_available', 'filter_mine'].forEach(id => {
        document.getElementById(id).addEventListener('click', (e) => {
            document.querySelectorAll('.active_filter').forEach(btn => btn.classList.remove('active_filter'));
            e.target.classList.add('active_filter');
            handleUserFilters();
        });
    });

    // Check session on load
    initTheme();
    if (currentUser) {
        if (currentUser.type === 'admin') switchView('admin_dashboard_view');
        else switchView('user_dashboard_view');
    }
});
