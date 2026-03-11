/* ============================================================
   FOR YOU — Hand-drawn flower, petals, and letter autosave
   ============================================================ */

(function () {
    "use strict";

    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    var IS_MOBILE = window.matchMedia("(max-width: 767px)").matches;
    var REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------
       SEEDED RANDOM
       ---------------------------------------------------------- */
    function seededRandom(seed) {
        var s = seed;
        return function () {
            s = (s * 16807 + 0) % 2147483647;
            return (s - 1) / 2147483646;
        };
    }

    /* ----------------------------------------------------------
       ROSE DEFINITIONS
       Canvas: 360 x 450. Rose head centred ~(180, 138).
       Petals are FILLED shapes that bloom open layer by layer,
       then detail strokes & spiral are drawn on top.
       ---------------------------------------------------------- */

    var STROKES = [
        // ======= STEM & LEAVES =======
        {
            name: "stem", color: "#6b8a6b", width: 2.2, type: "curve",
            delay: 0, duration: 900,
            points: [
                {x:180,y:420},{x:179,y:405},{x:177,y:390},{x:175,y:375},
                {x:174,y:360},{x:174,y:345},{x:175,y:330},{x:177,y:315},
                {x:179,y:300},{x:182,y:285},{x:184,y:270},{x:185,y:255},
                {x:184,y:240},{x:183,y:225},{x:181,y:210},{x:180,y:198}
            ]
        },
        {
            name: "leaf-left", color: "#6b8a6b", width: 1.7, type: "curve",
            delay: 750, duration: 600,
            points: [
                {x:175,y:340},{x:168,y:335},{x:158,y:332},{x:146,y:333},
                {x:135,y:337},{x:127,y:344},{x:124,y:352},{x:126,y:360},
                {x:132,y:365},{x:142,y:366},{x:153,y:362},{x:162,y:354},
                {x:170,y:346},{x:175,y:340}
            ]
        },
        {
            name: "leaf-left-vein", color: "rgba(107,138,107,0.5)", width: 1.0, type: "curve",
            delay: 1200, duration: 280,
            points: [{x:174,y:341},{x:160,y:340},{x:148,y:344},{x:136,y:350}]
        },
        {
            name: "leaf-right", color: "#6b8a6b", width: 1.7, type: "curve",
            delay: 1350, duration: 580,
            points: [
                {x:184,y:295},{x:192,y:290},{x:202,y:286},{x:213,y:285},
                {x:224,y:288},{x:232,y:294},{x:235,y:302},{x:233,y:310},
                {x:226,y:315},{x:216,y:316},{x:206,y:312},{x:197,y:305},
                {x:190,y:298},{x:184,y:295}
            ]
        },
        {
            name: "leaf-right-vein", color: "rgba(107,138,107,0.5)", width: 1.0, type: "curve",
            delay: 1800, duration: 260,
            points: [{x:186,y:296},{x:200,y:293},{x:212,y:296},{x:222,y:302}]
        },

        // ======= HEART-FLOWER — individual outline petals =======
        // Each petal is its own sketched loop. Together they form a heart.
        // Drawn one at a time, then stamens + gold dots at the tips.

        // Left lobe — outer petal (biggest, defines the left bump)
        {
            name: "petal-left-outer", color: "rgba(184,107,119,0.70)", width: 1.6, type: "curve",
            delay: 2100, duration: 800,
            points: [
                {x:180,y:175},{x:165,y:155},{x:145,y:130},{x:132,y:105},
                {x:130,y:85},{x:136,y:72},{x:150,y:66},{x:162,y:70},
                {x:170,y:80},{x:175,y:100},{x:178,y:130},{x:180,y:155},{x:180,y:175}
            ]
        },
        // Left lobe — inner petal
        {
            name: "petal-left-inner", color: "rgba(184,107,119,0.58)", width: 1.4, type: "curve",
            delay: 2600, duration: 650,
            points: [
                {x:180,y:172},{x:170,y:152},{x:155,y:128},{x:145,y:104},
                {x:144,y:86},{x:152,y:76},{x:162,y:78},
                {x:168,y:90},{x:174,y:112},{x:178,y:140},{x:180,y:160},{x:180,y:172}
            ]
        },
        // Center-left petal
        {
            name: "petal-center-left", color: "rgba(184,107,119,0.48)", width: 1.2, type: "curve",
            delay: 3000, duration: 550,
            points: [
                {x:180,y:168},{x:175,y:150},{x:166,y:125},{x:160,y:102},
                {x:162,y:86},{x:170,y:80},
                {x:175,y:90},{x:178,y:110},{x:180,y:140},{x:180,y:168}
            ]
        },
        // Center-right petal
        {
            name: "petal-center-right", color: "rgba(184,107,119,0.48)", width: 1.2, type: "curve",
            delay: 3300, duration: 550,
            points: [
                {x:180,y:168},{x:185,y:150},{x:194,y:125},{x:200,y:102},
                {x:198,y:86},{x:190,y:80},
                {x:185,y:90},{x:182,y:110},{x:180,y:140},{x:180,y:168}
            ]
        },
        // Right lobe — inner petal
        {
            name: "petal-right-inner", color: "rgba(184,107,119,0.58)", width: 1.4, type: "curve",
            delay: 3600, duration: 650,
            points: [
                {x:180,y:172},{x:190,y:152},{x:205,y:128},{x:215,y:104},
                {x:216,y:86},{x:208,y:76},{x:198,y:78},
                {x:192,y:90},{x:186,y:112},{x:182,y:140},{x:180,y:160},{x:180,y:172}
            ]
        },
        // Right lobe — outer petal (biggest, defines the right bump)
        {
            name: "petal-right-outer", color: "rgba(184,107,119,0.70)", width: 1.6, type: "curve",
            delay: 3950, duration: 800,
            points: [
                {x:180,y:175},{x:195,y:155},{x:215,y:130},{x:228,y:105},
                {x:230,y:85},{x:224,y:72},{x:210,y:66},{x:198,y:70},
                {x:190,y:80},{x:185,y:100},{x:182,y:130},{x:180,y:155},{x:180,y:175}
            ]
        },

        // ======= STAMENS (thin lines rising from the base) =======
        {
            name: "stamen-1", color: "rgba(153,77,90,0.45)", width: 0.9, type: "curve",
            delay: 4500, duration: 200,
            points: [{x:180,y:160},{x:174,y:145},{x:166,y:126},{x:160,y:112}]
        },
        {
            name: "stamen-2", color: "rgba(153,77,90,0.45)", width: 0.9, type: "curve",
            delay: 4620, duration: 180,
            points: [{x:180,y:160},{x:176,y:142},{x:172,y:120},{x:168,y:102}]
        },
        {
            name: "stamen-3", color: "rgba(153,77,90,0.45)", width: 0.9, type: "curve",
            delay: 4740, duration: 180,
            points: [{x:180,y:160},{x:180,y:140},{x:180,y:118},{x:180,y:100}]
        },
        {
            name: "stamen-4", color: "rgba(153,77,90,0.45)", width: 0.9, type: "curve",
            delay: 4860, duration: 180,
            points: [{x:180,y:160},{x:184,y:142},{x:188,y:120},{x:192,y:102}]
        },
        {
            name: "stamen-5", color: "rgba(153,77,90,0.45)", width: 0.9, type: "curve",
            delay: 4980, duration: 200,
            points: [{x:180,y:160},{x:186,y:145},{x:194,y:126},{x:200,y:112}]
        },

        // ======= STAMEN DOTS (warm gold tips) =======
        {
            name: "dot-1", color: "#c4a86b", width: 0, type: "dot",
            delay: 5050, duration: 150,
            points: [{x:160,y:112}], radius: 2.2
        },
        {
            name: "dot-2", color: "#c4a86b", width: 0, type: "dot",
            delay: 5120, duration: 150,
            points: [{x:168,y:102}], radius: 2.2
        },
        {
            name: "dot-3", color: "#c4a86b", width: 0, type: "dot",
            delay: 5190, duration: 150,
            points: [{x:180,y:100}], radius: 2.5
        },
        {
            name: "dot-4", color: "#c4a86b", width: 0, type: "dot",
            delay: 5260, duration: 150,
            points: [{x:192,y:102}], radius: 2.2
        },
        {
            name: "dot-5", color: "#c4a86b", width: 0, type: "dot",
            delay: 5330, duration: 150,
            points: [{x:200,y:112}], radius: 2.2
        }
    ];

    /* ----------------------------------------------------------
       PRE-COMPUTE JITTER
       ---------------------------------------------------------- */
    var jitterRng = seededRandom(7777);
    for (var s = 0; s < STROKES.length; s++) {
        var st = STROKES[s];
        st.jitterX = [];
        st.jitterY = [];
        for (var p = 0; p < st.points.length; p++) {
            st.jitterX.push((jitterRng() - 0.5) * 0.9);
            st.jitterY.push((jitterRng() - 0.5) * 0.9);
        }
    }

    /* ----------------------------------------------------------
       HAND-DRAWN FLOWER ANIMATION
       ---------------------------------------------------------- */

    function initFlowerDrawing() {
        var canvas = document.getElementById("flower-drawing");
        if (!canvas) return;

        var W = 360, H = 450;
        canvas.width = W * DPR;
        canvas.height = H * DPR;
        var ctx = canvas.getContext("2d");
        ctx.scale(DPR, DPR);

        var totalDuration = 0;
        for (var i = 0; i < STROKES.length; i++) {
            var end = STROKES[i].delay + STROKES[i].duration;
            if (end > totalDuration) totalDuration = end;
        }
        totalDuration += 200;

        if (REDUCED_MOTION) {
            drawAllStrokes(ctx, W, H, 1);
            finishDrawing(ctx, W, H);
            return;
        }

        var startTime = null;
        var finished = false;

        function tick(now) {
            if (!startTime) startTime = now;
            var elapsed = now - startTime;
            var globalProgress = Math.min(elapsed / totalDuration, 1);

            ctx.clearRect(0, 0, W, H);
            drawAllStrokes(ctx, W, H, elapsed);

            if (globalProgress < 1) {
                requestAnimationFrame(tick);
            } else if (!finished) {
                finished = true;
                finishDrawing(ctx, W, H);
            }
        }

        setTimeout(function () {
            requestAnimationFrame(tick);
        }, 600);
    }

    function drawAllStrokes(ctx, W, H, elapsed) {
        var drawAll = (elapsed === 1);

        for (var i = 0; i < STROKES.length; i++) {
            var stroke = STROKES[i];
            var progress;

            if (drawAll) {
                progress = 1;
            } else {
                if (elapsed < stroke.delay) continue;
                progress = Math.min((elapsed - stroke.delay) / stroke.duration, 1);
            }

            if (progress <= 0) continue;

            if (stroke.type === "dot") {
                drawDot(ctx, stroke, progress);
            } else if (stroke.type === "fill") {
                drawFilledPetal(ctx, stroke, progress);
            } else {
                drawStroke(ctx, stroke, progress);
            }
        }
    }

    /* Filled petal — fades in with subtle bloom scale */
    function drawFilledPetal(ctx, stroke, progress) {
        if (progress < 0.02) return;
        var pts = stroke.points;
        var fade = Math.min(progress / 0.55, 1);            // fade-in over first 55%
        var scl = 0.88 + 0.12 * Math.min(progress / 0.7, 1); // scale 0.88 → 1.0
        var cx = 180, cy = 123; // heart centre for scaling

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scl, scl);
        ctx.translate(-cx, -cy);

        // Build path
        ctx.beginPath();
        var p0 = pts[0];
        ctx.moveTo(p0.x + stroke.jitterX[0], p0.y + stroke.jitterY[0]);
        for (var i = 1; i < pts.length; i++) {
            var px = pts[i].x + stroke.jitterX[i];
            var py = pts[i].y + stroke.jitterY[i];
            if (i < pts.length - 1) {
                var ni = i + 1;
                var nx = pts[ni].x + stroke.jitterX[ni];
                var ny = pts[ni].y + stroke.jitterY[ni];
                ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
            } else {
                ctx.lineTo(px, py);
            }
        }
        ctx.closePath();

        // Fill
        ctx.globalAlpha = fade;
        ctx.fillStyle = stroke.fillColor;
        ctx.fill();

        // Subtle outline
        if (stroke.width > 0 && fade > 0.3) {
            ctx.globalAlpha = fade * 0.5;
            ctx.strokeStyle = stroke.outlineColor;
            ctx.lineWidth = stroke.width;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.stroke();
        }

        ctx.restore();
        ctx.globalAlpha = 1;
    }

    function drawStroke(ctx, stroke, progress) {
        var pts = stroke.points;
        var total = pts.length;
        var drawUpTo = Math.max(1, Math.floor(total * progress));

        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.88;

        var p0 = pts[0];
        ctx.moveTo(p0.x + stroke.jitterX[0], p0.y + stroke.jitterY[0]);

        for (var i = 1; i < drawUpTo; i++) {
            var px = pts[i].x + stroke.jitterX[i];
            var py = pts[i].y + stroke.jitterY[i];
            ctx.lineWidth = stroke.width + Math.sin(i * 0.9) * 0.35;

            if (i < total - 1) {
                var next = pts[Math.min(i + 1, total - 1)];
                var mx = (px + next.x + stroke.jitterX[Math.min(i + 1, total - 1)]) / 2;
                var my = (py + next.y + stroke.jitterY[Math.min(i + 1, total - 1)]) / 2;
                ctx.quadraticCurveTo(px, py, mx, my);
            } else {
                ctx.lineTo(px, py);
            }
        }

        var frac = (total * progress) - Math.floor(total * progress);
        if (drawUpTo < total && frac > 0) {
            var curr = pts[drawUpTo - 1];
            var nxt = pts[drawUpTo];
            var ix = curr.x + (nxt.x - curr.x) * frac + stroke.jitterX[drawUpTo] * frac;
            var iy = curr.y + (nxt.y - curr.y) * frac + stroke.jitterY[drawUpTo] * frac;
            ctx.lineTo(ix, iy);
        }

        ctx.stroke();
        ctx.globalAlpha = 1;
    }

    function drawDot(ctx, stroke, progress) {
        if (progress < 0.3) return;
        var p = stroke.points[0];
        var r = stroke.radius * Math.min((progress - 0.3) / 0.7, 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = stroke.color;
        ctx.globalAlpha = 0.85;
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    function finishDrawing(ctx, W, H) {
        // Redraw with a subtle glow
        ctx.clearRect(0, 0, W, H);
        ctx.shadowColor = "rgba(184, 107, 119, 0.12)";
        ctx.shadowBlur = 10;
        drawAllStrokes(ctx, W, H, 1);
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;

        // Show the caption
        var caption = document.querySelector(".drawing-caption");
        if (caption) caption.classList.add("visible");
    }

    /* ----------------------------------------------------------
       SUBTLE FALLING PETALS
       ---------------------------------------------------------- */

    var PETAL_COLORS = [
        [184, 107, 119],  // dusty rose
        [235, 200, 208],  // light blush
        [250, 243, 232],  // cream
    ];
    var MAX_PETALS = IS_MOBILE ? 5 : 8;
    var PETAL_SPAWN_MS = IS_MOBILE ? 3500 : 2500;

    function Petal(w, h, initial) {
        this.reset(w, h, initial);
    }
    Petal.prototype.reset = function (w, h, initial) {
        this.x = Math.random() * w;
        this.y = initial ? Math.random() * -h * 0.5 : -(10 + Math.random() * 20);
        this.originX = this.x;
        this.size = 5 + Math.random() * 8;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 0.8;
        this.fallSpeed = 0.15 + Math.random() * 0.2;
        this.swayAmp = 12 + Math.random() * 25;
        this.swaySpeed = 0.002 + Math.random() * 0.006;
        this.phase = Math.random() * Math.PI * 2;
        this.opacity = 0.08 + Math.random() * 0.16;
        this.color = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    };

    function initPetals() {
        if (REDUCED_MOTION) return;

        var canvas = document.getElementById("petal-overlay");
        if (!canvas) return;
        var ctx = canvas.getContext("2d");
        var w = window.innerWidth;
        var h = window.innerHeight;

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * DPR;
            canvas.height = h * DPR;
            canvas.style.width = w + "px";
            canvas.style.height = h + "px";
            ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        }
        resize();

        var resizeTimer;
        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 250);
        });

        var petals = [];
        var initial = Math.floor(MAX_PETALS * 0.3);
        for (var i = 0; i < initial; i++) {
            petals.push(new Petal(w, h, true));
        }

        var lastSpawn = 0;
        var frameInterval = IS_MOBILE ? 1000 / 20 : 0;
        var lastFrame = 0;

        function animate(now) {
            if (document.hidden) { requestAnimationFrame(animate); return; }
            if (frameInterval && now - lastFrame < frameInterval) { requestAnimationFrame(animate); return; }
            lastFrame = now;

            if (now - lastSpawn > PETAL_SPAWN_MS && petals.length < MAX_PETALS) {
                petals.push(new Petal(w, h, false));
                lastSpawn = now;
            }

            ctx.clearRect(0, 0, w, h);

            for (var i = petals.length - 1; i >= 0; i--) {
                var p = petals[i];
                p.y += p.fallSpeed;
                p.x = p.originX + Math.sin(now * p.swaySpeed + p.phase) * p.swayAmp;
                p.rotation += p.rotationSpeed;

                if (p.y > h + 30) {
                    petals.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation * Math.PI / 180);
                ctx.globalAlpha = p.opacity;
                ctx.beginPath();
                var sz = p.size;
                ctx.moveTo(0, -sz * 0.5);
                ctx.bezierCurveTo(sz * 0.3, -sz * 0.25, sz * 0.3, sz * 0.25, 0, sz * 0.5);
                ctx.bezierCurveTo(-sz * 0.3, sz * 0.25, -sz * 0.3, -sz * 0.25, 0, -sz * 0.5);
                var c = p.color;
                ctx.fillStyle = "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
                ctx.fill();
                ctx.globalAlpha = 1;
                ctx.restore();
            }

            requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
    }

    /* ----------------------------------------------------------
       SCROLL REVEAL
       ---------------------------------------------------------- */
    function initReveals() {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                }
            });
        }, { threshold: 0.12 });

        document.querySelectorAll(".reveal").forEach(function (el) {
            observer.observe(el);
        });
    }

    /* ----------------------------------------------------------
       LETTER AUTOSAVE
       ---------------------------------------------------------- */
    function initLetter() {
        var STORAGE_KEY = "aplog-letter-content";
        var content = document.querySelector(".letter-content");
        if (!content) return;

        // Load saved
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            if (saved && saved.replace(/<br\s*\/?>/gi, '').replace(/&nbsp;/gi, '').trim().length > 10) {
                content.innerHTML = saved;
            }
        } catch (e) { /* private browsing */ }

        // Save on input (debounced)
        var saveTimer;
        content.addEventListener("input", function () {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(function () {
                try {
                    localStorage.setItem(STORAGE_KEY, content.innerHTML);
                } catch (e) { /* quota or private */ }
            }, 500);
        });

        // Paper lift on focus
        var paper = content.closest(".letter-paper");
        if (paper) {
            content.addEventListener("focus", function () {
                paper.classList.add("writing");
            });
            content.addEventListener("blur", function () {
                paper.classList.remove("writing");
            });
        }
    }

    /* ----------------------------------------------------------
       INIT
       ---------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", function () {
        initFlowerDrawing();
        initPetals();
        initReveals();
        initLetter();
    });
})();
