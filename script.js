document.addEventListener('DOMContentLoaded', () => {
    // Mobile navigation toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        hamburger.classList.toggle('active');
    });

    // Theme Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = document.getElementById('sun-icon');
    const moonIcon = document.getElementById('moon-icon');
    
    // Check saved theme or default to dark
    const currentTheme = localStorage.getItem('theme') || 'dark';
    if (currentTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        if(sunIcon && moonIcon) {
            sunIcon.style.display = 'block';
            moonIcon.style.display = 'none';
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            let theme = document.body.getAttribute('data-theme');
            if (theme === 'light') {
                document.body.removeAttribute('data-theme');
                localStorage.setItem('theme', 'dark');
                if(sunIcon && moonIcon) {
                    sunIcon.style.display = 'none';
                    moonIcon.style.display = 'block';
                }
            } else {
                document.body.setAttribute('data-theme', 'light');
                localStorage.setItem('theme', 'light');
                if(sunIcon && moonIcon) {
                    sunIcon.style.display = 'block';
                    moonIcon.style.display = 'none';
                }
            }
        });
    }

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Check pre-scroll position to apply scrolled class immediately
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    }

    // Scroll Animations using Intersection Observer
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom');
    
    const revealOptions = {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add active class to trigger CSS transition
                entry.target.classList.add('active');
                
                // Read delay if present
                const delayStr = entry.target.style.cssText;
                let delay = 0;
                if (delayStr && delayStr.includes('--delay')) {
                    const match = delayStr.match(/--delay\s*:\s*([\d.]+)s/);
                    if (match) delay = parseFloat(match[1]) * 1000;
                }

                // Unobserve after revealing to only trigger once
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            // Close mobile menu if open
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }

            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Parallax effect on scroll for ingredients section
    const parallaxBg = document.querySelector('.ingredients-bg img');
    const ingredientSection = document.querySelector('.ingredients');
    if (parallaxBg && ingredientSection) {
        window.addEventListener('scroll', () => {
            const rect = ingredientSection.getBoundingClientRect();
            // Calculate parallax amount when section is visible
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                // Determine how far through the scroll we are (from 0 to 1)
                const scrollProgress = 1 - (rect.bottom / (window.innerHeight + rect.height));
                // Move from -15% to 15% to create a parallax effect
                const translateY = (scrollProgress * 30) - 15;
                parallaxBg.style.transform = `translateY(${translateY}%)`;
            }
        });
    }

    // Hero Canvas Scrollytelling
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        const heroSection = document.getElementById('hero');
        const frameCount = 201;
        const currentFrame = index => (
            `assets/heroanimation/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
        );

        const images = [];
        let imagesLoaded = 0;

        const drawImageCover = (img) => {
            if (!img || !img.width) return;
            const canvasRatio = canvas.width / canvas.height;
            const imgRatio = img.width / img.height;
            let drawWidth, drawHeight, startX, startY;

            if (canvasRatio > imgRatio) {
                drawWidth = canvas.width;
                drawHeight = canvas.width / imgRatio;
                startX = 0;
                startY = (canvas.height - drawHeight) / 2;
            } else {
                drawWidth = canvas.height * imgRatio;
                drawHeight = canvas.height;
                startX = (canvas.width - drawWidth) / 2;
                startY = 0;
            }
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, startX, startY, drawWidth, drawHeight);
        };

        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);
            img.onload = () => {
                imagesLoaded++;
                if (imagesLoaded === 1) {
                    drawImageCover(images[0]); // Draw first frame when it loads
                }
            };
            images.push(img);
        }

        let lastIndex = 0;
        const updateImage = (index) => {
            if (images[index] && images[index].complete) {
                drawImageCover(images[index]);
                lastIndex = index;
            }
        };

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            updateImage(lastIndex);
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        window.addEventListener('scroll', () => {
            const rect = heroSection.getBoundingClientRect();
            // max scroll amount inside the hero section
            const maxScroll = heroSection.scrollHeight - window.innerHeight;
            const scrolled = -rect.top;
            
            if (scrolled >= 0 && scrolled <= maxScroll) {
                const scrollFraction = scrolled / maxScroll;
                const frameIndex = Math.min(
                    frameCount - 1,
                    Math.ceil(scrollFraction * frameCount)
                );
                requestAnimationFrame(() => updateImage(frameIndex));
            } else if (scrolled < 0) {
                updateImage(0);
            } else if (scrolled > maxScroll) {
                updateImage(frameCount - 1);
            }
        });
    }
});
