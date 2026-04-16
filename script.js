document.addEventListener('DOMContentLoaded', () => {
    // === Navigation Indicator Logic ===
    const navLinksList = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');
    const indicator = document.querySelector('.nav-indicator');

    function updateIndicator(el) {
        if (!el || !indicator) return;
        const rect = el.getBoundingClientRect();
        const parentRect = navLinksList.getBoundingClientRect();
        
        indicator.style.width = `${rect.width}px`;
        indicator.style.left = `${rect.left - parentRect.left}px`;
    }

    function initIndicator() {
        const activeLink = document.querySelector('.nav-links a.active');
        if (activeLink) updateIndicator(activeLink);
    }

    window.addEventListener('load', () => {
        setTimeout(initIndicator, 300);
    });

    // === Force Active Link on Click ===
    let isClicking = false;

    navItems.forEach(link => {
        link.addEventListener('click', (e) => {
            isClicking = true;
            navItems.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            updateIndicator(link);
            setTimeout(() => {
                isClicking = false;
            }, 1000);
        });

        link.addEventListener('mouseenter', (e) => updateIndicator(e.target));
        link.addEventListener('mouseleave', () => {
            const activeLink = document.querySelector('.nav-links a.active');
            if (activeLink) updateIndicator(activeLink);
        });
    });

    // === Scroll Spy with Intersection Observer ===
    const sections = document.querySelectorAll('section');
    const observerOptions = {
        root: null,
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        if (isClicking) return;

        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                
                navItems.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                        updateIndicator(link);
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));

    // === Theme Toggle Logic ===
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const themeIcon = themeToggle.querySelector('i');

    const darkThemeIcon = 'fa-moon';
    const lightThemeIcon = 'fa-sun';

    const savedTheme = localStorage.getItem('rahul_portfolio_theme');
    if (savedTheme === 'light') {
        body.classList.add('light-mode');
        if (themeIcon) themeIcon.classList.replace(darkThemeIcon, lightThemeIcon);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('light-mode');
            const isLight = body.classList.contains('light-mode');
            
            if (themeIcon) {
                if (isLight) {
                    themeIcon.classList.replace(darkThemeIcon, lightThemeIcon);
                    localStorage.setItem('rahul_portfolio_theme', 'light');
                } else {
                    themeIcon.classList.replace(lightThemeIcon, darkThemeIcon);
                    localStorage.setItem('rahul_portfolio_theme', 'dark');
                }
            }
            setTimeout(initIndicator, 300);
        });
    }

    // === Navigation Logic ===
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');

    if (burger) {
        burger.addEventListener('click', () => {
            nav.classList.toggle('nav-active');
            burger.classList.toggle('toggle');
            document.body.style.overflow = nav.classList.contains('nav-active') ? 'hidden' : 'initial';
        });
    }

    window.addEventListener('resize', initIndicator);

    // === Scroll Fade-in Animations ===
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

    // === Back to Top & Scroll Progress ===
    const backToTop = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    // === To-Do App Logic ===
    const todoModal = document.getElementById('todo-modal');
    const todoList = document.getElementById('todo-list');
    const todoInput = document.getElementById('todo-text');

    window.openTodoModal = () => {
        if (todoModal) todoModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        renderTodos();
    };

    window.closeTodoModal = () => {
        if (todoModal) todoModal.style.display = 'none';
        document.body.style.overflow = 'initial';
    };

    window.addTodo = () => {
        const text = todoInput.value.trim();
        if (text) {
            const todos = getTodos();
            todos.push({ text, completed: false, id: Date.now() });
            saveTodos(todos);
            todoInput.value = '';
            renderTodos();
        }
    };

    window.toggleTodo = (id) => {
        const todos = getTodos();
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos(todos);
            renderTodos();
        }
    };

    window.deleteTodo = (id) => {
        const todos = getTodos().filter(t => t.id !== id);
        saveTodos(todos);
        renderTodos();
    };

    function getTodos() {
        return JSON.parse(localStorage.getItem('rahul_portfolio_todos') || '[]');
    }

    function saveTodos(todos) {
        localStorage.setItem('rahul_portfolio_todos', JSON.stringify(todos));
    }

    function renderTodos() {
        if (!todoList) return;
        const todos = getTodos();
        todoList.innerHTML = todos.map(todo => `
            <li class="todo-item ${todo.completed ? 'completed' : ''}">
                <span>${todo.text}</span>
                <div class="actions">
                    <button class="complete" onclick="toggleTodo(${todo.id})">
                        <i class="fas ${todo.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="delete" onclick="deleteTodo(${todo.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>
        `).join('');
    }

    if (todoInput) {
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === todoModal) closeTodoModal();
    });
});
