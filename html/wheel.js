(function () {
    'use strict';

    // ===== Config (overridden by SETUP message from client) =====
    var keyCode = 69;              // E
    var startDelay = 700;          // ms before needle starts moving
    var defaultHelp = 'PRESS [ E ] IN LINE';
    var defaultZoneWidth = 30;     // tighter default hit zone (degrees)
    var defaultHitTolerance = 1.5; // crisp edge grace (degrees)

    // ===== Wheel constants =====
    var RADIUS = 78;
    var CIRC = 2 * Math.PI * RADIUS;
    var DEG_PER_SPEED = 14;        // needle deg/sec per 1 "speed" unit

    // ===== Elements =====
    var root = document.getElementById('sc-root');
    var needle = document.getElementById('scNeedle');
    var zone = document.getElementById('scZone');
    var wheelWrap = document.getElementById('scWheelWrap');
    var elTitle = document.getElementById('scTitle');
    var elHelp = document.getElementById('scHelp');
    var elKey = document.getElementById('scKey');
    var elSucc = document.getElementById('scSucc');
    var elSuccMax = document.getElementById('scSuccMax');
    var pipSuccess = document.getElementById('scPipSuccess');
    var pipFailed = document.getElementById('scPipFailed');

    // ===== State =====
    var running = false;
    var rafId = null;
    var lastTs = 0;
    var angle = 0;
    var speedDeg = 200;
    var zoneStart = 0;
    var zoneWidth = defaultZoneWidth;
    var hitTolerance = defaultHitTolerance;
    var successCount = 0, failedCount = 0, successMax = 5, failedMax = 5;
    var speedMin = 10, speedMax = 10;
    var locked = false;
    var wasInZone = false;
    var startTimer = null;
    var finishTimer = null;
    var flashTimer = null;

    // ===== Sounds =====
    var sounds = {
        clickOk: new Audio('sounds/click_success.mp3'),
        clickFail: new Audio('sounds/click_failed.mp3'),
        finishOk: new Audio('sounds/finsh_success.mp3'),
        finishFail: new Audio('sounds/finsh_failed.mp3')
    };
    Object.keys(sounds).forEach(function (k) { sounds[k].volume = 0.45; });

    function play(a) {
        try {
            a.pause();
            a.currentTime = 0;
            var p = a.play();
            if (p && p.catch) p.catch(function () {});
        } catch (e) {}
    }

    // ===== Build tick marks once =====
    (function buildTicks() {
        var g = document.getElementById('scTicks');
        var NS = 'http://www.w3.org/2000/svg';
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 60; i++) {
            var a = (i * 6) * Math.PI / 180;
            var major = i % 5 === 0;
            var r1 = major ? 86 : 88.5;
            var r2 = 92;
            var x1 = 100 + Math.sin(a) * r1, y1 = 100 - Math.cos(a) * r1;
            var x2 = 100 + Math.sin(a) * r2, y2 = 100 - Math.cos(a) * r2;
            var l = document.createElementNS(NS, 'line');
            l.setAttribute('x1', x1.toFixed(2));
            l.setAttribute('y1', y1.toFixed(2));
            l.setAttribute('x2', x2.toFixed(2));
            l.setAttribute('y2', y2.toFixed(2));
            l.setAttribute('class', 'sc-tick' + (major ? ' major' : ''));
            frag.appendChild(l);
        }
        g.appendChild(frag);
    })();

    // ===== Helpers =====
    function norm(a) {
        a = a % 360;
        return a < 0 ? a + 360 : a;
    }

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function post(name, data) {
        var resName = typeof GetParentResourceName === 'function'
            ? GetParentResourceName()
            : 'hy_skillcheck';
        return fetch('https://' + resName + '/' + name, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(data || {})
        }).catch(function () {});
    }

    function renderPips() {
        var sHtml = '';
        for (var i = 0; i < successMax; i++) {
            sHtml += '<div class="sc-pip' + (i < successCount ? ' on' : '') + '"></div>';
        }
        pipSuccess.innerHTML = sHtml;

        var fHtml = '';
        for (var j = 0; j < failedMax; j++) {
            fHtml += '<div class="sc-pip' + (j < failedCount ? ' on' : '') + '"></div>';
        }
        pipFailed.innerHTML = fHtml;

        elSucc.textContent = successCount;
        elSuccMax.textContent = successMax;
    }

    function angularDistance(a, b) {
        var d = Math.abs(norm(a) - norm(b));
        return d > 180 ? 360 - d : d;
    }

    function placeZone() {
        // Keep new zone at least 85deg away from current needle position
        var tries = 0;
        var s;
        do {
            s = rand(0, 360);
            tries++;
        } while (tries < 24 && angularDistance(s + zoneWidth / 2, angle) < 85);
        zoneStart = norm(s);

        var dash = CIRC * (zoneWidth / 360);
        zone.setAttribute('stroke-dasharray', dash.toFixed(2) + ' ' + (CIRC - dash).toFixed(2));
        zone.style.transform = 'rotate(' + (zoneStart - 90).toFixed(2) + 'deg)';
        setInZone(false);
    }

    function pickSpeed() {
        var sp = rand(speedMin, Math.max(speedMin, speedMax));
        speedDeg = sp * DEG_PER_SPEED;
    }

    function isHit() {
        var rel = norm(angle - zoneStart);
        return (rel <= zoneWidth + hitTolerance) || (rel >= 360 - hitTolerance);
    }

    function setInZone(state) {
        if (state === wasInZone) return;
        wasInZone = state;
        zone.classList.toggle('sc-zone-in', state);
        needle.classList.toggle('in-zone', state);
    }

    function flash(cls) {
        if (flashTimer) clearTimeout(flashTimer);
        wheelWrap.classList.remove('sc-hit', 'sc-miss');
        requestAnimationFrame(function () {
            wheelWrap.classList.add(cls);
            flashTimer = setTimeout(function () {
                wheelWrap.classList.remove(cls);
            }, 300);
        });
    }

    // ===== Ultra-smooth Game Loop =====
    function frame(ts) {
        if (!running) return;
        if (!lastTs) lastTs = ts;
        var dt = (ts - lastTs) * 0.001;
        lastTs = ts;
        if (dt > 0.05) dt = 0.05;

        if (!locked) {
            angle = norm(angle + speedDeg * dt);
            needle.style.transform = 'translate3d(0, 0, 0) rotate(' + angle.toFixed(3) + 'deg)';
            setInZone(isHit());
        }
        rafId = requestAnimationFrame(frame);
    }

    function finish(status) {
        locked = true;
        play(status ? sounds.finishOk : sounds.finishFail);
        if (finishTimer) clearTimeout(finishTimer);
        finishTimer = setTimeout(function () {
            stopGame();
            post('OnFinsh_Receive', {
                status: status,
                countSuccess: successCount,
                countFailed: failedCount
            });
        }, 550);
    }

    function press() {
        if (!running || locked) return;

        if (isHit()) {
            successCount++;
            play(sounds.clickOk);
            flash('sc-hit');
        } else {
            failedCount++;
            play(sounds.clickFail);
            flash('sc-miss');
        }
        renderPips();

        if (successCount >= successMax) { finish(true); return; }
        if (failedCount >= failedMax) { finish(false); return; }

        pickSpeed();
        placeZone();
    }

    function startGame(setup) {
        if (startTimer) { clearTimeout(startTimer); startTimer = null; }
        if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }

        speedMin = Number(setup.speedMin) || 10;
        speedMax = Number(setup.speedMax) || speedMin;
        successMax = Math.max(1, Number(setup.countSuccessMax) || 5);
        failedMax = Math.max(1, Number(setup.countFailedMax) || 5);
        zoneWidth = Math.max(14, Math.min(90, Number(setup.zoneWidth) || defaultZoneWidth));
        hitTolerance = Number(setup.hitTolerance) >= 0 ? Number(setup.hitTolerance) : defaultHitTolerance;

        successCount = 0;
        failedCount = 0;
        locked = true;
        angle = 0;
        wasInZone = false;

        elTitle.textContent = setup.textTitle || 'HY-BASE';
        elHelp.textContent = (setup.textHelp && String(setup.textHelp).length) ? setup.textHelp : defaultHelp;

        root.classList.remove('lay-bottom', 'lay-top');
        if (setup.layOut === 'bottom') root.classList.add('lay-bottom');
        if (setup.layOut === 'top') root.classList.add('lay-top');

        pickSpeed();
        placeZone();
        renderPips();
        needle.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';

        root.classList.remove('sc-hidden');
        running = true;
        lastTs = 0;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(frame);

        startTimer = setTimeout(function () {
            if (running) locked = false;
        }, startDelay);
    }

    function stopGame() {
        running = false;
        locked = false;
        if (startTimer) { clearTimeout(startTimer); startTimer = null; }
        if (finishTimer) { clearTimeout(finishTimer); finishTimer = null; }
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        setInZone(false);
        root.classList.add('sc-hidden');
    }

    // ===== NUI messages =====
    window.addEventListener('message', function (event) {
        var d = event.data;
        if (!d || !d.type) return;

        if (d.type === 'SETUP') {
            if (d.keyPress) {
                keyCode = Number(d.keyPress) || keyCode;
                elKey.textContent = String.fromCharCode(keyCode);
            }
            if (d.textHelp) defaultHelp = d.textHelp;
            if (d.isStartGameDelay !== undefined) startDelay = Number(d.isStartGameDelay) || startDelay;
            if (d.defaultZoneWidth) defaultZoneWidth = Number(d.defaultZoneWidth) || defaultZoneWidth;
            if (d.hitTolerance !== undefined) hitTolerance = Number(d.hitTolerance);
        } else if (d.type === 'GAME_SETUP') {
            if (d.IS_START && d.SETUP) startGame(d.SETUP);
            else stopGame();
        }
    });

    // ===== Input =====
    window.addEventListener('keydown', function (e) {
        if (e.repeat) return;
        if (e.keyCode === keyCode || e.keyCode === 32) {
            e.preventDefault();
            press();
        }
    });

    window.addEventListener('mousedown', function (e) {
        if (e.button === 0) press();
    });
})();
