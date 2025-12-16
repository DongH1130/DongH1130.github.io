// DOM이 완전히 로드된 후 실행
document.addEventListener('DOMContentLoaded', () => {
    // 커스텀 커서 요소 캐싱
    const cursor = document.querySelector('.cursor');
    const cursorDot = document.querySelector('.cursor-dot');
    
    // 커서 요소가 없는 경우를 대비한 안전장치
    if (!cursor || !cursorDot) return;

    // 리사이즈 디바운싱을 위한 변수
    let isCursorMoving = false;
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;
    const ease = 0.15; // 부드러운 움직임을 위한 감속 계수

    // 부드러운 커서 움직임을 위한 애니메이션 프레임
    const animateCursor = () => {
        if (!cursor || !cursorDot) return;
        
        // 부드러운 움직임 계산
        cursorX += (mouseX - cursorX) * ease;
        cursorY += (mouseY - cursorY) * ease;
        
        // 커서 위치 업데이트
        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
        cursorDot.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
        
        requestAnimationFrame(animateCursor);
    };
    
    // 애니메이션 시작
    animateCursor();

    // 마우스 이동 이벤트 핸들러 (디바운싱 적용)
    const handleMouseMove = (e) => {
        mouseX = e.clientX - (cursor.offsetWidth / 2);
        mouseY = e.clientY - (cursor.offsetHeight / 2);
        
        if (!isCursorMoving) {
            isCursorMoving = true;
            cursor.style.opacity = '1';
            cursorDot.style.opacity = '1';
        }
    };

    // 마우스가 화면을 벗어났을 때
    const handleMouseLeave = () => {
        cursor.style.opacity = '0';
        cursorDot.style.opacity = '0';
        isCursorMoving = false;
    };

    // 이벤트 리스너 등록
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // 링크와 버튼에 대한 호버 효과
    const interactiveElements = document.querySelectorAll('a, button, [role="button"], [tabindex="0"]');
    
    const handleMouseEnter = () => {
        if (cursor) cursor.classList.add('cursor-hover');
        if (cursorDot) cursorDot.classList.add('cursor-dot-hover');
    };
    
    const handleElementMouseLeave = () => {
        if (cursor) cursor.classList.remove('cursor-hover');
        if (cursorDot) cursorDot.classList.remove('cursor-dot-hover');
    };

    // 인터랙티브 요소에 이벤트 리스너 추가
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', handleMouseEnter);
        element.addEventListener('mouseleave', handleElementMouseLeave);
        
        // 키보드 포커스 시에도 호버 효과 적용
        element.addEventListener('focus', handleMouseEnter);
        element.addEventListener('blur', handleElementMouseLeave);
    });

    // Intersection Observer를 사용한 스크롤 애니메이션
    const animateOnScroll = () => {
        const sections = document.querySelectorAll('.section, .project-card, .skill-category');
        
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const handleIntersection = (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // 한 번만 실행하고 싶은 경우 관찰 중지
                    // observer.unobserve(entry.target);
                }
            });
        };
        
        const observer = new IntersectionObserver(handleIntersection, observerOptions);
        
        sections.forEach(section => {
            observer.observe(section);
        });
    };
    
    // 스크롤 애니메이션 초기화
    animateOnScroll();
    
    // 다크/라이트 모드 토글
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            // 아이콘 업데이트
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        });
        
        // 저장된 테마 불러오기
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // 아이콘 초기 설정
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    // 접근성을 위한 스킵 네비게이션
    const skipLink = document.querySelector('.skip-to-content');
    if (skipLink) {
        skipLink.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = skipLink.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.setAttribute('tabindex', '-1');
                targetElement.focus();
                
                // 일시적으로 포커스 스타일을 추가
                targetElement.classList.add('focus-visible');
                setTimeout(() => {
                    targetElement.classList.remove('focus-visible');
                }, 2000);
            }
        });
    }
});

// 로딩 상태 표시
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // 로딩 애니메이션 종료 후 제거
    const loader = document.querySelector('.loader');
    if (loader) {
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }
});

// 오류 처리
window.addEventListener('error', (event) => {
    console.error('An error occurred:', event.error);
    // 오류 보고 로직 추가 가능
}, true);