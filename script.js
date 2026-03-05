document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    // --- 1. Torch Light & Custom Cursor ---
    const torch = document.getElementById('torch');
    const cursor = document.getElementById('custom-cursor');

    document.addEventListener('mousemove', (e) => {
        // Update Torch
        if (torch) {
            torch.style.opacity = '1';
            torch.style.left = `${e.clientX}px`;
            torch.style.top = `${e.clientY}px`;
        }
        // Update Cursor
        if (cursor) {
            cursor.style.left = `${e.clientX}px`;
            cursor.style.top = `${e.clientY}px`;
        }
    });

    // Cursor Hover Effects
    const interactiveElements = document.querySelectorAll('a, button, input, textarea');
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });


    document.body.classList.add('loaded');


    // --- 2. Custom "One Page Scroll" Logic ---
    const sections = document.querySelectorAll('.full-screen-section');
    const navLinks = document.querySelectorAll('header nav a');
    let currentSectionIndex = 0;
    let isAnimating = false;
    const animationDuration = 1200; // Matches largest CSS duration (1.2s)

    // strict initialization
    sections.forEach((section, index) => {
        section.classList.remove('active', 'is-visible');
        if (index === 0) {
            section.classList.add('active', 'is-visible');
        }
    });

    // Handle generic section switching (index based)
    function scrollToSection(index) {
        if (isAnimating || index === currentSectionIndex) return;
        if (index < 0 || index >= sections.length) return;

        const direction = index > currentSectionIndex ? 'down' : 'up';

        isAnimating = true;

        const currentSection = sections[currentSectionIndex];
        const nextSection = sections[index];

        // Reset classes
        currentSection.classList.remove('active', 'enter-up', 'enter-down', 'exit-up', 'exit-down');
        nextSection.classList.remove('active', 'enter-up', 'enter-down', 'exit-up', 'exit-down');

        if (direction === 'down') {
            currentSection.classList.add('exit-up');
            nextSection.classList.add('enter-up');
            nextSection.classList.add('active');
        } else {
            currentSection.classList.add('exit-down');
            nextSection.classList.add('enter-down');
            nextSection.classList.add('active');
        }

        // Clean up after animation
        setTimeout(() => {
            currentSection.classList.remove('active', 'exit-up', 'exit-down');
            nextSection.classList.remove('enter-up', 'enter-down');

            currentSection.classList.remove('is-visible');
            nextSection.classList.add('is-visible');

            currentSectionIndex = index;
            updateNavState(index);
            isAnimating = false;
        }, animationDuration);
    }

    function updateNavState(index) {
        navLinks.forEach(link => link.classList.remove('nav-active'));
        // Map section ID to nav link
        const currentId = sections[index].id;
        const activeLink = document.querySelector(`header nav a[href="#${currentId}"]`);
        if (activeLink) activeLink.classList.add('nav-active');
    }

    // --- Navigation Click Handling ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');

            // Allow external links (like about.html) to work normally
            if (href && !href.startsWith('#') && !href.startsWith('index.html#')) {
                return;
            }

            // Handle hash links or index.html#hash
            e.preventDefault();

            let targetId = href;
            if (targetId.startsWith('index.html')) {
                targetId = targetId.split('index.html')[1];
            }

            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                const index = Array.from(sections).indexOf(targetSection);
                if (index !== -1) {
                    // Update active state manually for click
                    navLinks.forEach(l => l.classList.remove('nav-active'));
                    link.classList.add('nav-active');

                    if (index !== currentSectionIndex) {
                        // Only animate if different section
                        // sectionTransition(index); 
                        // Logic below duplicates sectionTransition mostly? 
                        // No, sectionTransition is main logic. Call it.
                        scrollToSection(index);
                    }
                }
            }
        });
    });

    // --- Event Listeners ---

    // Mouse Wheel
    window.addEventListener('wheel', (e) => {
        if (isAnimating) return;
        if (Math.abs(e.deltaY) < 20) return;

        if (e.deltaY > 0) {
            scrollToSection(currentSectionIndex + 1);
        } else {
            scrollToSection(currentSectionIndex - 1);
        }
    }, { passive: false });

    // Keyboard
    window.addEventListener('keydown', (e) => {
        if (sections.length === 0) return; // Allow default scrolling on non-home pages

        if (e.key === 'ArrowDown' || e.key === ' ') {
            scrollToSection(currentSectionIndex + 1);
        } else if (e.key === 'ArrowUp') {
            scrollToSection(currentSectionIndex - 1);
        }
    });
});