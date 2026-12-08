document.addEventListener('DOMContentLoaded', () => {
    /* ============================================================
       1. ПЛАВНОЕ ПОЯВЛЕНИЕ СЕКЦИЙ И КАРТОЧЕК ПРИ ПРОКРУТКЕ
       ============================================================ */
    const revealItems = document.querySelectorAll('[data-reveal]');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const el = entry.target;
            const siblings = el.parentElement
                ? Array.from(el.parentElement.children).filter(child => child.hasAttribute('data-reveal'))
                : [];
            const index = siblings.indexOf(el);
            if (index > 0) {
                el.style.transitionDelay = `${Math.min(index * 90, 360)}ms`;
            }

            el.classList.add('is-visible');

            const counter = el.querySelector('[data-count]');
            if (counter) {
                animateCounter(counter, Number(counter.dataset.count));
            }

            observer.unobserve(el);
        });
    }, { threshold: 0.15 });

    revealItems.forEach((item) => revealObserver.observe(item));

    function animateCounter(element, target) {
        let current = 0;
        const duration = 900;
        const stepTime = Math.max(Math.floor(duration / target), 120);

        const timer = setInterval(() => {
            current += 1;
            element.textContent = `${current} лошади`;
            if (current >= target) {
                clearInterval(timer);
            }
        }, stepTime);
    }

    /* ============================================================
       2. ЛЁГКИЙ 3D-НАКЛОН ФОТО В ПЕРВОМ ЭКРАНЕ ПРИ ДВИЖЕНИИ МЫШИ
       ============================================================ */
    const heroTilt = document.getElementById('heroTilt');
    if (heroTilt && window.matchMedia('(pointer: fine)').matches) {
        heroTilt.addEventListener('mousemove', (e) => {
            const rect = heroTilt.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            heroTilt.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
        });

        heroTilt.addEventListener('mouseleave', () => {
            heroTilt.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
        });
    }

    /* ============================================================
       3. ВЫБОР ИНТЕРЕСУЮЩЕГО НАПРАВЛЕНИЯ В СЕКЦИИ «УСЛУГИ»
       ============================================================ */
    const pills = document.querySelectorAll('.quiz-pill');
    const resetQuizBtn = document.getElementById('quizResetBtn');
    const serviceCards = document.querySelectorAll('.service-card');
    const quizHint = document.getElementById('quizHint');
    const quizHintText = document.getElementById('quizHintText');
    const quizHintLink = document.getElementById('quizHintLink');

    const recommendations = {
        training: {
            text: 'Вариант 01 — Посадка и база: выстроим независимую посадку, мягкий контакт и понимание средств управления.',
            topic: 'Индивидуальные тренировки (посадка и база)'
        },
        competition: {
            text: 'Вариант 02 — Выход на старт: разберём маршруты, темп, тактику и психологический настрой перед выездом.',
            topic: 'Подготовка к стартам'
        },
        young: {
            text: 'Вариант 03 — Молодая лошадь: бережная гимнастика, работа в руках и укрепление доверия без форсирования.',
            topic: 'Работа с молодой лошадью'
        }
    };

    function clearQuizSelection() {
        pills.forEach((btn) => btn.classList.remove('is-active'));
        serviceCards.forEach((card) => {
            card.classList.remove('is-highlighted', 'is-dimmed');
        });
        if (quizHint) quizHint.hidden = true;
        if (resetQuizBtn) resetQuizBtn.hidden = true;
    }

    pills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const target = pill.dataset.target;
            const alreadyActive = pill.classList.contains('is-active');

            if (alreadyActive) {
                clearQuizSelection();
                return;
            }

            pills.forEach((btn) => btn.classList.remove('is-active'));
            pill.classList.add('is-active');

            serviceCards.forEach((card) => {
                card.classList.remove('is-highlighted', 'is-dimmed');
                if (card.dataset.category === target) {
                    card.classList.add('is-highlighted');
                } else {
                    card.classList.add('is-dimmed');
                }
            });

            const info = recommendations[target];
            if (info && quizHint && quizHintText && quizHintLink) {
                quizHintText.textContent = info.text;
                quizHintLink.dataset.topic = info.topic;
                quizHint.hidden = false;
            }
            if (resetQuizBtn) resetQuizBtn.hidden = false;
        });
    });

    if (resetQuizBtn) {
        resetQuizBtn.addEventListener('click', clearQuizSelection);
    }

    /* ============================================================
       4. МОДАЛЬНОЕ ОКНО С АВТОПОДСТАНОВКОЙ ТЕМЫ И КОПИРОВАНИЕМ
       ============================================================ */
    const modal = document.getElementById('contact');
    const modalTopicBox = document.getElementById('modalTopicBox');
    const modalTopicText = document.getElementById('modalTopicText');
    const topicTriggers = document.querySelectorAll('[data-topic]');

    function openModal(topic) {
        if (!modal) return;
        if (topic && modalTopicBox && modalTopicText) {
            modalTopicText.textContent = topic;
            modalTopicBox.hidden = false;
        } else if (modalTopicBox) {
            modalTopicBox.hidden = true;
        }
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (window.location.hash === '#contact') {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
    }

    topicTriggers.forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(link.dataset.topic);
        });
    });

    if (modal) {
        modal.querySelectorAll('.modal__overlay, .modal__close, .modal__btn').forEach((closer) => {
            closer.addEventListener('click', (e) => {
                e.preventDefault();
                closeModal();
            });
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
            closeModal();
        }
    });

    const toast = document.getElementById('toast');
    let toastTimer = null;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 2400);
    }

    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy;
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Скопировано: ${value}`);
            } catch {
                showToast(`Контакт: ${value}`);
            }
        });
    });

    /* ============================================================
       5. ВСАДНИК С ЛОШАДЬЮ И ПРЫЖКИ ЧЕРЕЗ БАРЬЕРЫ ВНИЗУ HERO
       ============================================================ */
    const heroTrack = document.getElementById('heroTrack');
    const riderRunner = document.getElementById('riderRunner');
    const riderJump = document.getElementById('riderJump');
    const riderPitch = document.getElementById('riderPitch');

    if (heroTrack && riderRunner && riderJump && riderPitch) {
        const obstacles = Array.from(heroTrack.querySelectorAll('.obstacle'));
        const speed = 95;
        let posX = -120;
        let lastTime = performance.now();

        function animateHorse(now) {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            const trackWidth = heroTrack.offsetWidth;
            posX += speed * dt;

            if (posX > trackWidth + 130) {
                posX = -120;
            }

            const horseCenter = posX + 56;
            let jumpOffset = 0;
            let pitchAngle = Math.sin(now * 0.0096) * 2.5;
            let isJumping = false;

            for (const obs of obstacles) {
                const obsCenter = obs.offsetLeft;
                const jumpSpan = 88;
                const dist = horseCenter - obsCenter;

                if (Math.abs(dist) < jumpSpan) {
                    isJumping = true;
                    const t = (dist + jumpSpan) / (jumpSpan * 2);
                    const arc = Math.sin(t * Math.PI);

                    const jumpHeight = obs.offsetHeight + 24;
                    jumpOffset = -arc * jumpHeight;
                    pitchAngle = -Math.cos(t * Math.PI) * 20;
                    break;
                }
            }

            riderRunner.classList.toggle('is-jumping', isJumping);
            riderRunner.style.transform = `translate3d(${posX}px, 0, 0)`;
            riderJump.style.transform = `translate3d(0, ${jumpOffset}px, 0)`;
            riderPitch.style.transform = `rotate(${pitchAngle}deg)`;

            requestAnimationFrame(animateHorse);
        }

        requestAnimationFrame(animateHorse);
    }

    /* ============================================================
       6. МОБИЛЬНОЕ БУРГЕР-МЕНЮ И НАВИГАЦИЯ
       ============================================================ */
    const burgerBtn = document.getElementById('burgerBtn');
    const mainNav = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.header__link');

    // Функция переключения состояния меню
    function toggleMenu() {
        const isOpen = mainNav.classList.contains('is-open');
        mainNav.classList.toggle('is-open');
        burgerBtn.classList.toggle('is-active');
        burgerBtn.setAttribute('aria-expanded', !isOpen);
    }

    // Функция принудительного закрытия меню
    function closeMenu() {
        mainNav.classList.remove('is-open');
        burgerBtn.classList.remove('is-active');
        burgerBtn.setAttribute('aria-expanded', 'false');
    }

    // Обработчик клика по бургеру
    if (burgerBtn && mainNav) {
        burgerBtn.addEventListener('click', toggleMenu);
    }

    // Закрываем меню при клике на любую ссылку в навигации
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            closeMenu();
        });
    });

    // Закрываем меню при клике вне его области (для удобства)
    document.addEventListener('click', (e) => {
        if (mainNav && mainNav.classList.contains('is-open')) {
            if (!mainNav.contains(e.target) && !burgerBtn.contains(e.target)) {
                closeMenu();
            }
        }
    });
});