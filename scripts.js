// --- 1. LOADER LOGIC ---
        const staticCanvas = document.getElementById('static-canvas');
        const sCtx = staticCanvas.getContext('2d');
        function resizeStatic() {
            staticCanvas.width = window.innerWidth;
            staticCanvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeStatic);
        resizeStatic();
        
        let staticInterval = setInterval(() => {
            const idata = sCtx.createImageData(staticCanvas.width, staticCanvas.height);
            const d = idata.data;
            for(let i=0; i<d.length; i+=4) {
                const val = Math.random() * 255;
                d[i] = val; d[i+1] = val; d[i+2] = val; d[i+3] = 255;
            }
            sCtx.putImageData(idata, 0, 0);
        }, 50);

        const nameEl = document.getElementById('loader-name');
        const blocksEl = document.getElementById('loader-blocks');
        const pctEl = document.getElementById('loader-pct');
        const sysEl = document.getElementById('loader-sys');
        
        const sysLines = [
            "BOOT OK.............. <span class='check'>[✓]</span>",
            "NEURAL_LINK.......... <span class='check'>[✓]</span>",
            "PORTFOLIO_SYS........ <span class='check'>[✓]</span>",
            "USER: VIHANG.PATIL... <span class='check'>[✓]</span>"
        ];

        let pct = 0;
        let sysIdx = 0;
        const loadInterval = setInterval(() => {
            pct += Math.floor(Math.random() * 5) + 1;
            if(pct > 100) pct = 100;
            
            const blocksCount = Math.floor((pct / 100) * 16);
            blocksEl.innerText = '█'.repeat(blocksCount) + '░'.repeat(16 - blocksCount);
            pctEl.innerText = pct + '%';

            if(Math.random() > 0.7 && sysIdx < sysLines.length) {
                sysEl.innerHTML += sysLines[sysIdx] + "<br>";
                sysIdx++;
            }

            if(pct === 100) {
                clearInterval(loadInterval);
                resolveName();
            }
        }, 30);

        function resolveName() {
            const target = "VIHANG";
            const chars = "X#@!V%I^H&A*N!G";
            let iter = 0;
            const resInterval = setInterval(() => {
                nameEl.innerText = target.split('').map((c, i) => {
                    if(iter > i*3) return c;
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join('');
                iter++;
                if(iter > target.length * 3 + 5) {
                    clearInterval(resInterval);
                    clearInterval(staticInterval);
                    finishLoad();
                }
            }, 40);
        }

        function finishLoad() {
            const loader = document.getElementById('loader');
            loader.classList.add('split-wipe');
            setTimeout(() => {
                loader.style.display = 'none';
                document.getElementById('main').style.opacity = '1';
                startCounters();
            }, 800);
        }

        // --- 2. CURSOR SYSTEM ---
        const cInner = document.getElementById('cursor-inner');
        const cOuter = document.getElementById('cursor-outer');
        let mX = window.innerWidth/2, mY = window.innerHeight/2;
        let oX = mX, oY = mY;
        let trail = [];

        window.addEventListener('mousemove', e => {
            mX = e.clientX; mY = e.clientY;
            cInner.style.transform = `translate(calc(${mX}px - 50%), calc(${mY}px - 50%))`;
        });

        const interactives = document.querySelectorAll('.interactive');
        interactives.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cOuter.classList.add('hovered');
            });
            el.addEventListener('mouseleave', () => {
                cOuter.classList.remove('hovered');
            });
        });

        // Click ripple
        const rCanvas = document.getElementById('ripple-canvas');
        const rCtx = rCanvas.getContext('2d');
        function resizeRipple() {
            rCanvas.width = window.innerWidth; rCanvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeRipple);
        resizeRipple();
        let ripples = [];
        window.addEventListener('mousedown', e => {
            ripples.push({x: e.clientX, y: e.clientY, radius: 0, alpha: 1});
        });

        let spinAngle = 45;
        function renderCursor() {
            // Lerp outer
            oX += (mX - oX) * 0.15;
            oY += (mY - oY) * 0.15;
            
            if(cOuter.classList.contains('hovered')) {
                spinAngle += 2;
                cOuter.style.transform = `translate(calc(${oX}px - 50%), calc(${oY}px - 50%)) rotate(${spinAngle}deg)`;
            } else {
                spinAngle = 45;
                cOuter.style.transform = `translate(calc(${oX}px - 50%), calc(${oY}px - 50%)) rotate(45deg)`;
            }

            // Trail
            trail.push({x: mX, y: mY});
            if(trail.length > 8) trail.shift();
            
            document.querySelectorAll('.cursor-trail').forEach(t => t.remove());
            trail.forEach((pt, i) => {
                const t = document.createElement('div');
                t.className = 'cursor-trail';
                t.style.left = pt.x + 'px';
                t.style.top = pt.y + 'px';
                t.style.opacity = (i / trail.length) * 0.4;
                document.body.appendChild(t);
            });

            // Ripples
            rCtx.clearRect(0,0, rCanvas.width, rCanvas.height);
            for(let i=ripples.length-1; i>=0; i--) {
                let r = ripples[i];
                r.radius += 2;
                r.alpha -= 0.03;
                if(r.alpha <= 0) { ripples.splice(i, 1); continue; }
                rCtx.beginPath();
                rCtx.arc(r.x, r.y, r.radius, 0, Math.PI*2);
                rCtx.strokeStyle = `rgba(255, 107, 0, ${r.alpha})`;
                rCtx.lineWidth = 2;
                rCtx.stroke();
            }

            requestAnimationFrame(renderCursor);
        }
        renderCursor();

        // --- 3. PAGE GLITCH FLASH ---
        setInterval(() => {
            if(Math.random() > 0.5) {
                document.body.classList.add('glitch-flash');
                setTimeout(() => document.body.classList.remove('glitch-flash'), 150);
            }
        }, Math.random() * 7000 + 8000); // 8-15s

        // --- 4. TYPEWRITER ---
        const roles = ["FULL_STACK_DEV_", "AI_ML_ENGINEER_", "OPEN_SOURCE_BUILDER_"];
        let rIdx = 0, charIdx = 0, deleting = false;
        const twEl = document.getElementById('typewriter');
        function typeRole() {
            const current = roles[rIdx];
            if(deleting) charIdx--; else charIdx++;
            twEl.innerText = current.substring(0, charIdx);
            
            let speed = deleting ? 40 : 80;
            if(!deleting && charIdx === current.length) { speed = 2000; deleting = true; }
            else if(deleting && charIdx === 0) { deleting = false; rIdx = (rIdx+1)%roles.length; speed = 500; }
            
            setTimeout(typeRole, speed);
        }
        setTimeout(typeRole, 3500);

        // --- 5. STATS COUNTER ---
        function startCounters() {
            document.querySelectorAll('.counter').forEach(c => {
                const target = parseFloat(c.dataset.target);
                let current = 0;
                const inc = target / 40;
                const int = setInterval(() => {
                    current += inc;
                    if(current >= target) { current = target; clearInterval(int); }
                    c.innerText = current.toFixed(target % 1 === 0 ? 0 : 1);
                }, 40);
            });
        }

        // --- 6. SKILLS MATRIX ---
        const skillsData = {
            languages: [ {n:"PYTHON", l:12, txt:"ADVANCED"}, {n:"JAVASCRIPT", l:8, txt:"INTERMEDIATE"}, {n:"JAVA", l:4, txt:"BASIC"}, {n:"C", l:4, txt:"BASIC"} ],
            web: [ {n:"HTML/CSS", l:12, txt:"ADVANCED"}, {n:"ANGULAR", l:8, txt:"INTERMEDIATE"}, {n:"NODE.JS", l:10, txt:"ADVANCED"} ],
            backend: [ {n:"EXPRESS.JS", l:8, txt:"INTERMEDIATE"}, {n:"REST APIS", l:10, txt:"ADVANCED"}, {n:"SYSTEM_DESIGN", l:5, txt:"BASIC"} ],
            database: [ {n:"MONGODB", l:8, txt:"INTERMEDIATE"}, {n:"SUPABASE", l:6, txt:"BASIC"}, {n:"FIREBASE", l:6, txt:"BASIC"} ],
            aiml: [ {n:"NLP", l:8, txt:"INTERMEDIATE"}, {n:"MACHINE LEARNING", l:7, txt:"BASIC"}, {n:"SCIKIT-LEARN", l:6, txt:"BASIC"}, {n:"GENERATIVE AI", l:9, txt:"INTERMEDIATE"} ],
            tools: [ {n:"GIT/GITHUB", l:10, txt:"ADVANCED"}, {n:"VS CODE", l:12, txt:"ADVANCED"}, {n:"CURSOR AI", l:12, txt:"ADVANCED"}, {n:"VERCEL", l:8, txt:"INTERMEDIATE"} ]
        };
        const sDisplay = document.getElementById('skills-display');
        function renderCategory(cat) {
            sDisplay.innerHTML = '';
            skillsData[cat].forEach(s => {
                const row = document.createElement('div');
                row.className = 'skill-row';
                const bar = "█".repeat(s.l) + "░".repeat(12 - s.l);
                row.innerHTML = `<div class="skill-name">◈ ${s.n}</div><div class="skill-bar-wrap">${bar}</div><div class="skill-level">${s.txt}</div>`;
                sDisplay.appendChild(row);
            });
        }
        renderCategory('languages');
        document.querySelectorAll('.cat-btn').forEach(b => {
            b.addEventListener('click', () => {
                document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
                b.classList.add('active');
                const t = b.innerText.replace('>', '').replace(/\[.*\]/, '').trim();
                b.innerHTML = `<span>> ${t}</span><span>${b.innerText.match(/\[.*\]/)[0]}</span>`;
                renderCategory(b.dataset.cat);
            });
        });

        // --- 7. SCROLL ANIMATIONS ---
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if(e.isIntersecting) {
                    e.target.classList.add('in-view');
                }
            });
        }, { threshold: 0.2 });
        document.querySelectorAll('.scroll-anim').forEach(el => observer.observe(el));

        // --- 8. NAV HIGHLIGHTING ---
        const sections = document.querySelectorAll('section');
        const navItems = document.querySelectorAll('.nav-item[data-section], .mobile-nav a[data-section]');
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(sec => {
                if(pageYOffset >= sec.offsetTop - 300) current = sec.getAttribute('id');
            });
            navItems.forEach(n => {
                n.classList.remove('active');
                if(n.dataset.section === current) n.classList.add('active');
            });
        });

        // --- 9. 3D TICKER ---
        const tItems = document.querySelectorAll('.ticker-item');
        let tIdx = 0;
        setInterval(() => {
            const prev = tItems[tIdx];
            prev.classList.remove('active');
            prev.classList.add('prev');
            
            tIdx = (tIdx + 1) % tItems.length;
            const next = tItems[tIdx];
            next.classList.remove('prev');
            next.classList.add('active');
        }, 2000);

        // --- 10. CONTACT FORM ---
        document.getElementById('btn-transmit').addEventListener('click', () => {
            const prog = document.getElementById('transmit-progress');
            prog.style.display = 'block';
            let p = 0;
            const int = setInterval(() => {
                p += 10;
                const b = Math.floor(p/10);
                prog.innerText = `TRANSMITTING... [ ${"█".repeat(b)}${"░".repeat(10-b)} ] ${p}%`;
                if(p >= 100) {
                    clearInterval(int);
                    prog.innerText = "SIGNAL RECEIVED ✓\nTRANSMISSION COMPLETE.";
                }
            }, 150);
        });

        // --- 11. KONAMI CODE ---
        const kCode = "ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightba";
        let kInput = "";
        window.addEventListener('keydown', (e) => {
            kInput += e.key;
            if(kInput.length > kCode.length) kInput = kInput.substring(kInput.length - kCode.length);
            if(kInput === kCode) {
                document.body.classList.add('glitch-flash');
                setTimeout(() => {
                    document.body.classList.remove('glitch-flash');
                    document.getElementById('konami-modal').style.display = 'flex';
                }, 500);
            }
        });
