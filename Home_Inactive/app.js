const cd = []; // Link cards removed

let lc, sb;
function buildLinkCards() {
    // Hidden — no cards to render
    lc = document.getElementById('lContainer');
    sb = document.getElementById('seeMoreBtn');
    if (sb) sb.style.display = 'none';
}

document.addEventListener('click', e => {
    if (e.target.closest('[data-auth="true"]')) {
        e.preventDefault();
        const em = prompt('Enter authorised email address:');
        if (!em || !em.trim()) return alert('Email required.');
        if (['sirbidhanbanerjee@gmail.com','bhattacharyachhanda31@gmail.com','hmonirul840@gmail.com','mondalsaswati2021@gmail.com','satabdidutta04@gmail.com'].includes(em.trim().toLowerCase())) {
            alert('✅ Access granted!');
            window.location = e.target.closest('a').href;
        } else alert('⚠️ ACCESS DENIED\nUnauthorized email address.');
    }
    if (e.target.closest('.see-more-btn')) {
        let btn = e.target.closest('.see-more-btn'), r = document.createElement('span'), rect = btn.getBoundingClientRect(), s = Math.max(rect.width, rect.height);
        r.style.cssText = `position:absolute; border-radius:50%; background:rgba(0,0,0,0.1); transform:scale(0); animation:pulse 0.6s linear; width:${s}px; height:${s}px; left:${e.clientX-rect.left-s/2}px; top:${e.clientY-rect.top-s/2}px;`;
        btn.appendChild(r); setTimeout(() => r.remove(), 600);
    }
});

function updateClock() {
    let n = new Date();
    let clockEl = document.getElementById('time-date');
    if (clockEl) clockEl.textContent = n.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}) + ' | ' + n.toLocaleDateString('en-IN',{weekday:'short',day:'2-digit',month:'short',year:'numeric'});
}

async function initHomeGlimpses() {
    try {
        const res = await fetch(`https://gist.githubusercontent.com/saikat-pundit/8d3eda26f337ec08ea54c8e41f936b96/raw/GoodPractices.csv?t=${Date.now()}`);
        const txt = await res.text();
        const lines = txt.split('\n').filter(l => l.trim());
        let allImages = [];
        for (let i = 56; i < lines.length; i++) {
            const cols = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            if (!cols || cols.length < 8) continue;
            const col1 = cols[1] ? cols[1].replace(/(^"|"$)/g, '').trim() : '';
            const col2 = cols[2] ? cols[2].replace(/(^"|"$)/g, '').trim() : '';
            const caption = (col1 && col2) ? `${col1} - ${col2}` : (col1 || col2 || '');
            [5, 6, 7].forEach(idx => {
                let imgUrl = cols[idx] ? cols[idx].replace(/(^"|"$)/g, '').trim() : '';
                if (imgUrl && imgUrl.startsWith('http')) {
                    let fileId = '';
                    const idMatch = imgUrl.match(/[?&]id=([^&]+)/);
                    if (idMatch) fileId = idMatch[1];
                    else if (imgUrl.includes('/d/')) fileId = imgUrl.split('/d/')[1].split('/')[0];
                    if (fileId) {
                        allImages.push({
                            url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w300`,
                            caption: caption
                        });
                    }
                }
            });
        }
        const contentDiv = document.getElementById('home-marquee-content');
        const wrapperDiv = document.getElementById('home-marquee-wrapper');
        if (allImages.length === 0) {
            contentDiv.innerHTML = `<div style="display: flex; justify-content: center; align-items: center; width: 100%; padding: 20px 0;"><video src="https://cdnl.iconscout.com/lottie/premium/thumb/kids-in-school-bus-animation-gif-download-10473122.mp4" autoplay loop muted playsinline style="width: 80px; height: 80px; border-radius: 50%; box-shadow: 0 4px 15px rgba(0,0,0,0.2); object-fit: cover;"></video></div>`;
            return;
        }
        const htmlCards = allImages.reverse().map(img => `
            <div class="glimpse-card">
                <img src="${img.url}" loading="lazy" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'160\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'%23ffe6e6\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%23cc0000\\'>Failed</text></svg>'">
                <div class="glimpse-caption">${img.caption}</div>
            </div>
        `).join('');
        contentDiv.innerHTML = htmlCards + htmlCards;
        let pos = 0;
        let isPaused = false;
        let animId;
        let resumeTimeout;
        function scrollLoop() {
            if (!isPaused) {
                pos += 0.5;
                if (pos >= wrapperDiv.scrollWidth / 2) {
                    pos = 0;
                }
                wrapperDiv.scrollLeft = pos;
            } else {
                pos = wrapperDiv.scrollLeft;
            }
            animId = requestAnimationFrame(scrollLoop);
        }
        scrollLoop();
        const pauseAuto = () => {
            isPaused = true;
            if (resumeTimeout) clearTimeout(resumeTimeout);
            resumeTimeout = setTimeout(() => { isPaused = false; }, 4000);
        };
        ['touchstart', 'touchmove', 'wheel'].forEach(evt => {
            wrapperDiv.addEventListener(evt, pauseAuto, {passive: true});
        });
        let isDown = false, startX, scrollLeft;
        wrapperDiv.addEventListener('mousedown', (e) => {
            pauseAuto();
            isDown = true;
            startX = e.pageX - wrapperDiv.offsetLeft;
            scrollLeft = wrapperDiv.scrollLeft;
        });
        wrapperDiv.addEventListener('mouseleave', () => { isDown = false; });
        wrapperDiv.addEventListener('mouseup', () => { isDown = false; });
        wrapperDiv.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const walk = (e.pageX - wrapperDiv.offsetLeft - startX) * 1.5;
            wrapperDiv.scrollLeft = scrollLeft - walk;
        });
    } catch (error) {
        console.error("Error loading home glimpses:", error);
        document.getElementById('home-marquee-content').innerHTML = '<p style="color:red;">Error loading images.</p>';
    }
}

// Renders the farewell message with image above, below Glimpses of Good Practices
function renderFarewellMessage() {
    const wrapper = document.getElementById('home-marquee-wrapper');
    if (!wrapper) return;
    const farewell = document.createElement('div');
    farewell.id = 'farewell-message';
    farewell.style.cssText = 'max-width: 800px; margin: 40px auto 60px; padding: 30px 25px; text-align: center; font-family: Georgia, serif; line-height: 1.8; color: #333;';
    farewell.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://i.ibb.co/gMWzts9T/Screenshot.png" alt="Farewell" style="max-width: 100%; height: auto; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);">
        </div>
        <h2 style="font-size: 1.6em; margin-bottom: 20px; color: #1a237e;">Every Journey Has Its Finish Line. Every Story Leaves a Mark.</h2>
        <p style="margin-bottom: 16px;">Some journeys are measured in miles. Others are measured in memories, moments, and the lives we touch along the way.</p>
        <p style="margin-bottom: 16px;">This little website was never just a collection of pages, forms, and information. It was a shared space built with purpose, shaped by countless contributions, and made meaningful by the schools and people who became part of its journey.</p>
        <p style="margin-bottom: 16px;">As I move on to a new destination, this chapter of our journey must come to a close. It is difficult to switch off something that carries so many memories of the work, dedication, and togetherness we shared.</p>
        <p style="margin-bottom: 16px;">However, the spirit of sharing will continue. The Good Practices section will remain available, so that you can continue to showcase your school's initiatives, achievements, and inspiring work.</p>
        <p style="margin-bottom: 16px;">Perhaps this is not the end of the road. Life takes us on different tracks, through different turns, and towards new destinations. But roads have a way of bringing people together again.</p>
        <p style="margin-bottom: 16px; background: #fff8e1; padding: 18px; border-left: 4px solid #ffb300; border-radius: 4px; font-weight: 500; color: #5d4037; text-align: left;">
            We will meet again down the road. And when we do, may we have even more stories to share, more milestones to celebrate, and more reasons to be proud.
        </p>
        <p style="margin-bottom: 0;">Until then, keep doing the good work. Keep making a difference.</p>
    `;
    wrapper.parentNode.insertBefore(farewell, wrapper.nextSibling);
}

function onCaptchaSuccess() {
    document.getElementById('recaptcha-overlay').style.display = 'none';
    document.getElementById('main-website-content').style.display = 'block';
    buildLinkCards();       // hides link card container
    initHomeGlimpses();     // loads CSV glimpses
    renderFarewellMessage(); // adds farewell message with image below glimpses
    gw();
    setInterval(gw, 300000);
    updateClock();
    setInterval(updateClock, 1000);
}

async function gw() {
    try {
        let r = await fetch(`https://api.openweathermap.org/data/2.5/weather?id=1277029&units=metric&appid=9a61d32264aa8c10b35e3217a60e61f7`), d = await r.json();
        if (d.main) {
            let m = {'01d':'sun','01n':'moon','02d':'cloud-sun','02n':'cloud-moon','03d':'cloud','04d':'cloud','09d':'cloud-rain','10d':'cloud-sun-rain','11d':'bolt','13d':'snowflake','50d':'smog'};
            document.getElementById('w-icon').className = `fas fa-${m[d.weather[0].icon.replace('n','d')]||'cloud'} weather-icon`;
            let timeOpts = { hour: '2-digit', minute: '2-digit', hour12: true };
            let sunrise = new Date(d.sys.sunrise * 1000).toLocaleTimeString('en-IN', timeOpts);
            let sunset = new Date(d.sys.sunset * 1000).toLocaleTimeString('en-IN', timeOpts);
            document.getElementById('w-data').innerHTML = `<span><i class="fas fa-temperature-half"></i> ${Math.round(d.main.temp)}°C</span><span>${d.weather[0].description}</span><span><i class="fas fa-temperature-high"></i> Feel: ${Math.round(d.main.feels_like)}°C</span><span><i class="fas fa-tint"></i> ${d.main.humidity}%</span><span><i class="fas fa-wind"></i> ${Math.round(d.wind.speed)} m/s</span><span><i class="fas fa-eye"></i> ${(d.visibility/1000).toFixed(1)} km</span><span><i class="fas fa-sun"></i> ${sunrise}</span><span><i class="fas fa-moon"></i> ${sunset}</span>`;
        }
    } catch (e) {
        document.getElementById('w-data').innerHTML = '<span>Weather data unavailable</span>';
    }
}

document.getElementById('logoBtn').addEventListener('click', async () => {
    if (prompt("Enter password:") !== "sosojojo") return alert("Access denied.");
    document.getElementById('dtContainer').classList.add('active');
    document.getElementById('dtContainer').scrollIntoView({behavior:'smooth'});
    try {
        let r = await fetch('https://raw.githubusercontent.com/saikat-pundit/watchlists/refs/heads/main/Data/Yandex%20Drive%20Office.csv');
        let txt = await r.text(), rows = txt.split('\n').filter(r=>r.trim()!=='');
        let h = rows[0].split(','), dr = rows.slice(1).map(r=>r.split(',')).sort((a,b)=>new Date(b[2])-new Date(a[2]));
        document.getElementById('loadingInd').style.display = 'none';
        let tbl = `<table class="data-table"><thead><tr>${h.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${dr.map(r=>`<tr>${r.map((c,i)=>i===r.length-1?`<td><a href="${c.trim().replace(/^"|"$/g, '')}" target="_blank" rel="noreferrer" class="download-link">Download</a></td>`:`<td>${c.trim()}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        document.getElementById('tContent').innerHTML = tbl;
    } catch (e) { document.getElementById('tContent').innerHTML = `<div style="color:red;text-align:center;">Error: ${e.message}</div>`; }
});

document.getElementById('sInput').addEventListener('input', e => {
    let f = e.target.value.toLowerCase(), match = false;
    document.querySelectorAll('.data-table tbody tr').forEach(r => {
        let v = r.querySelector('td')?.textContent.toLowerCase() || '';
        r.style.display = v.includes(f) ? '' : 'none';
        if (v.includes(f)) match = true;
    });
    if (!match && f) {
        if (!document.getElementById('noMatch')) document.getElementById('tContent').insertAdjacentHTML('beforeend', '<div id="noMatch" style="text-align:center;color:red;padding:10px">No match found</div>');
    } else if (document.getElementById('noMatch')) document.getElementById('noMatch').remove();
});
