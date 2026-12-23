// Presentation clock and sprite animation for the battlefield. Time advances
// once per displayed frame, even when the selected unit is painted twice.
const battleMotion = (() => {
    let time = 0;
    const defeats = [];
    const frames = new WeakMap();
    const tau = Math.PI * 2;
    const kick = {
        mason: 4, britney: 7, zach: 2, brady: 7, nathan: 8, knox: 3,
        rork: 4, boomer: 7, cody: 6, gregory: 3, james: 2, william: 2,
        radhesh: -8, selena: -6, bas: -4
    };
    const ejects = new Set(["mason", "britney", "zach", "brady", "nathan", "knox", "rork"]);

    function reset() {
        time = 0;
        defeats.length = 0;
    }

    function fire(unit, enemy, repeats) {
        const dx = enemy.x - unit.x;
        const dy = enemy.y - unit.y;
        const distance = Math.hypot(dx, dy) || 1;
        unit.attackMotion = { start: time, repeats, facing: dx < 0 ? -1 : 1, x: dx / distance, y: dy / distance };
        if (ejects.has(unit.type)) encounter.casing(unit,unit.attackMotion);
    }

    function tick(dt) {
        time += dt * 1000;
        const fade = Math.exp(-dt * 20);
        for (const enemy of enemies) {
            if (!enemy.hitFlash) continue;
            enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
            enemy.hitOffsetX = enemy.hitFlash ? enemy.hitOffsetX * fade : 0;
            enemy.hitOffsetY = enemy.hitFlash ? enemy.hitOffsetY * fade : 0;
        }
        for (const unit of survivors) {
            const attack = unit.attackMotion;
            if (!attack) continue;
            const age = time - attack.start;
            if (age >= 440) {
                unit.attackMotion = null;
                unit.recoilX = unit.recoilY = 0;
                continue;
            }
            // The short kick settles into the shoulder before the next round.
            const burst = attack.repeats > 1;
            const elapsed = burst ? age - Math.min(attack.repeats - 1, Math.floor(age / 55)) * 55 : age;
            const power = kick[unit.type] ?? 3;
            const impulse = power < 0
                ? Math.sin(Math.PI * Math.min(1, elapsed / 160))
                : Math.min(1, elapsed / 25) * Math.exp(-Math.max(0, elapsed - 25) / 57);
            const amount = fieldUI.options.quietFx ? 0 : power * impulse;
            unit.recoilX = -attack.x * amount;
            unit.recoilY = -attack.y * amount;
        }
        for (let i = defeats.length - 1; i >= 0; i--) {
            const d = defeats[i];
            if (d.shot && !d.shot.impacted) continue;
            d.age += dt;
            if (d.age >= d.duration || fieldUI.options.quietFx) defeats.splice(i, 1);
        }
    }

    function drawUnit(unit, image, x, top, facing) {
        const quiet = fieldUI.options.quietFx;
        const attack = unit.attackMotion;
        const age = attack ? time - attack.start : Infinity;
        const phase = time / 490 + unit.x * 0.039 + unit.y * 0.071;
        const breath = quiet || age < 240 ? 0 : Math.round(Math.sin(phase));
        const melee = unit.type === "radhesh" || unit.type === "selena";
        const swing = !quiet && unit.type === "radhesh" && age < 210;
        const lean = quiet || age >= 220 ? 0 : Math.sin(Math.PI * age / 220) * (melee ? 0.13 : -0.065);
        const dx = quiet ? 0 : Math.round((unit.recoilX || 0) * 0.48);
        const dy = quiet ? 0 : Math.round((unit.recoilY || 0) * 0.55);
        ctx.save();
        ctx.translate(x, top);
        ctx.scale(facing, 1);
        // Plant the boots while the torso breathes, braces and recovers.
        const waist = Math.round(image.naturalHeight * 0.72);
        const split = Math.round(waist * 64 / image.naturalHeight);
        ctx.drawImage(image, 0, waist, image.naturalWidth, image.naturalHeight - waist,
            -32, split, 64, 64 - split);
        ctx.translate(0, split);
        ctx.rotate(lean);
        ctx.translate(0, -split);
        const rise = dy + breath;
        const torso = split - rise + (lean ? 1 : 0);
        if (swing) {
            // The resting bat occupies rows 21-22. Extend the shirt and
            // hands under it, then pivot that same bat around the grip.
            const body = Math.round(torso * 21 / waist);
            ctx.drawImage(image, 0, 0, 32, 21, -32 + dx * facing, rise, 64, body);
            ctx.drawImage(image, 0, 20, 32, 1, -32 + dx * facing, rise + body, 64, torso - body);
            ctx.save();
            ctx.translate(-10 + dx * facing, rise + body + 2);
            ctx.rotate(-1.42 + 2.04 * Math.sin(Math.PI * age / 250));
            ctx.drawImage(image, 10, 21, 15, 2, -2, -2, 30, 4);
            ctx.restore();
        } else {
            ctx.drawImage(image, 0, 0, image.naturalWidth, waist,
                -32 + dx * facing, rise, 64, torso);
        }
        fieldArt.gear(unit, image, dx * facing, rise);
        ctx.restore();

        if (quiet) return;
        if (age < 420 && ejects.has(unit.type)) {
            for (let i = 0; i < attack.repeats; i++) {
                const t = (age - 55 * i) / 300;
                if (t < 0 || t > 1) continue;
                const shellX = x - attack.facing * (7 + (19 + i * 4) * t);
                const shellY = top + 30 - 62 * t + 94 * t * t;
                ctx.save();
                ctx.translate(Math.round(shellX), Math.round(shellY));
                ctx.rotate(10 * t);
                ctx.globalAlpha = Math.min(1, (1 - t) * 4);
                ctx.fillStyle = unit.type === "brady" ? "#ec5235" : "#ce8c33";
                ctx.fillRect(-3, -1, 5, 3);
                ctx.fillStyle = "#ffe58a";
                ctx.fillRect(-3, -1, 2, 3);
                ctx.restore();
            }
        }
        if (unit.type === "noah") {
            ctx.save();
            for (let i = 0; i < 3; i++) {
                const t = (time / 1650 + i / 3) % 1;
                const px = Math.round(x + Math.sin(t * tau + i) * 21);
                const py = Math.round(top + 62 - t * 41);
                ctx.globalAlpha = Math.sin(Math.PI * t) * 0.86;
                ctx.fillStyle = "#ffda76";
                ctx.fillRect(px - 2, py, 5, 1);
                ctx.fillRect(px, py - 2, 1, 5);
            }
            ctx.restore();
        }
    }

    // Build the silhouette at the actual drawing size so a small runner and
    // a scaled boss both get a sharp edge. No pixel reads or CORS needed.
    const outlines = new WeakMap();
    function drawOutline(image, x, y, width, height) {
        let sizes = outlines.get(image);
        if (!sizes) {
            sizes = new Map();
            outlines.set(image, sizes);
        }
        const key = width + "x" + height;
        const edge = height >= 80 ? 2 : 1;
        let mask = sizes.get(key);
        if (!mask) {
            mask = document.createElement("canvas");
            mask.width = width + 2 * edge;
            mask.height = height + 2 * edge;
            const g = mask.getContext("2d");
            g.imageSmoothingEnabled = false;
            for (let dx = -edge; dx <= edge; dx++) {
                for (let dy = -edge; dy <= edge; dy++) {
                    // Keep small gaps between legs open on the tiny sprites.
                    if (dx * dx + dy * dy > edge * edge) continue;
                    g.drawImage(image, edge + dx, edge + dy, width, height);
                }
            }
            g.globalCompositeOperation = "source-in";
            g.fillStyle = "#08070b";
            g.fillRect(0, 0, mask.width, mask.height);
            sizes.set(key, mask);
        }
        ctx.drawImage(mask, x - edge, y - edge);
    }

    // Wings and snake coils have continuous joints. Ground units keep
    // their original silhouette throughout the stride.
    function makeFrame(image, type, index) {
        const frame = document.createElement("canvas");
        frame.width = image.width;
        frame.height = image.height;
        const g = frame.getContext("2d");
        g.imageSmoothingEnabled = false;
        const phase = index * tau / 8;
        const step = Math.sin(phase);
        if (type === "underworldbat") {
            for (const dir of [-1, 1]) {
                const joint = dir < 0 ? 12 : 20;
                g.save();
                g.translate(joint, 15);
                g.rotate(dir * step * 0.85);
                g.translate(-joint, -15);
                const x = dir < 0 ? 0 : 20;
                g.drawImage(image, x, 0, 12, 32, x, 0, 12, 32);
                g.restore();
            }
            g.drawImage(image, 11, 0, 10, 32, 11, 0, 10, 32);
        } else if (type.includes("snake")) {
            for (let row = 0; row < 32; row++) {
                const dx = Math.round(Math.sin(phase - row * 0.25) * 1.5);
                g.drawImage(image, 0, row, 32, 1, dx, row, 32, 1);
            }
        }
        return frame;
    }

    function enemyPose(enemy, profile) {
        if (!profile.image.complete || !profile.image.naturalWidth) return {image:profile.image, lift:0};
        const still = gamePaused || fieldUI.options.quietFx || enemy.stunTimer > 0;
        const frame = still ? 0 : Math.floor((enemy.stride || 0) / (profile.isHeavy ? 10 : 6)) % 4;
        const image = fieldArt.enemyFrame(enemy, profile.image, /snake|bat/i.test(enemy.type) ? 0 : frame);
        if (still) return { image, lift:0 };
        const type = enemy.type.toLowerCase();
        const flying = type === "underworldbat";
        const ghost = type.includes("mutantman") || type.includes("hollow");
        const stride = profile.isHeavy ? 36 : type.includes("skitter") ? 22 : 29;
        const phase = flying || ghost
            ? time / (flying ? 225 : 1150) + (enemy.stride || 0) / 250
            : (enemy.stride || 0) / stride;
        const scale = enemy.sizeScale || 1;
        if (!flying && !type.includes("snake")) {
            const lift = ghost ? 2 + 1.5 * Math.sin(phase * tau)
                : (profile.isHeavy ? 1.6 : 1) * Math.abs(Math.sin(phase * tau));
            return { image, lift: Math.round(lift * scale) };
        }
        const index = Math.floor(phase * 8) % 8;
        let cycle = frames.get(image);
        if (!cycle) {
            cycle = [];
            frames.set(image, cycle);
        }
        if (!cycle[index]) cycle[index] = makeFrame(image, type, index);
        const lift = flying ? 4 + 3 * Math.sin(phase * tau) : 0;
        return { image: cycle[index], lift: Math.round(lift * scale) };
    }

    function drawStatus(enemy, x, y, w, h) {
        const quiet = fieldUI.options.quietFx;
        const phase = quiet ? 0 : time;
        ctx.save();
        if (enemy.burnTimer > 0 && !enemy.isFireImmune) {
            for (let i = 0; i < 4; i++) {
                const t = (phase / 520 + i * 0.37) % 1;
                const px = Math.round(x + (i % 2 ? 1 : -1) * w * 0.27 + Math.sin(t * tau) * 3);
                const py = Math.round(y + h * 0.13 - t * 19);
                ctx.globalAlpha = 0.9 - 0.7 * t;
                ctx.fillStyle = i % 2 ? "#ff6023" : "#ff9523";
                ctx.fillRect(px - 2, py - 2, 5, 7);
                ctx.fillStyle = "#fff3a7";
                ctx.fillRect(px, py, 2, 3);
            }
        }
        if (enemy.stunTimer > 0) {
            ctx.globalAlpha = 1;
            for (let i = 0; i < 3; i++) {
                const a = phase / 135 + tau * i / 3;
                const px = x + Math.round(Math.cos(a) * 10);
                const py = y - Math.round(h * 0.36 + Math.sin(a) * 3);
                ctx.fillStyle = "#80dcff";
                ctx.fillRect(px - 3, py - 1, 7, 3);
                ctx.fillStyle = "#edffff";
                ctx.fillRect(px - 1, py - 3, 3, 7);
            }
        }
        if (enemy.healFlash > 0) {
            const t = quiet ? 0.5 : 1 - enemy.healFlash / 0.35;
            ctx.globalAlpha = 1 - t;
            ctx.fillStyle = "#82ffb6";
            for (const dir of [-1, 1]) {
                const px = x + dir * Math.round(w * 0.32);
                const py = Math.round(y + dir * 4 - t * 14);
                ctx.fillRect(px - 3, py - 1, 7, 3);
                ctx.fillRect(px - 1, py - 3, 3, 7);
            }
        }
        ctx.restore();
    }

    function defeat(enemy) {
        if (fieldUI.options.quietFx) return;
        const profile = getEnemyProfile(enemy.type);
        if (!profile.image.complete || !profile.image.naturalWidth) return;
        const scale = enemy.sizeScale || 1;
        const width = Math.round(profile.spriteWidth * scale);
        const height = Math.round(profile.spriteHeight * scale);
        if (defeats.length >= 36) defeats.shift();
        const pose = enemyPose(enemy, profile);
        defeats.push({
            image: pose.image, lift: pose.lift,
            x: Math.round(enemy.x), y: Math.round(enemy.y + (enemy.visualLaneOffsetY || 0)),
            width, height, bottom: Math.round(height * (profile.spriteBottomRatio ?? 1)),
            kind: enemy.defeatShot ? getSurvivorDamageType(enemy.lastHitBy) : "fire",
            shot: enemy.defeatShot, age: 0, duration: enemy.isWaveBoss ? 0.65 : 0.34,
            dir: enemy.lastHitBy?.x > enemy.x ? -1 : 1,
            color: enemy.burnTimer > 0 || campaignSeries === "underworld" ? "#ff923d" : "#e8c085"
        });
    }

    function drawDefeats() {
        if (fieldUI.options.quietFx) return;
        for (const d of defeats) {
            // Combat has removed this enemy. Keep its last frame visible
            // until the killing projectile reaches the same point.
            const t = d.age / d.duration;
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.globalAlpha = 0.32 * (1 - t);
            ctx.fillStyle = "#120f15";
            ctx.beginPath();
            ctx.ellipse(0, 2, d.width * 0.31, 5, 0, 0, tau);
            ctx.fill();
            ctx.globalAlpha = Math.max(0, 1 - t * 1.5);
            ctx.save();
            const blast = d.kind === "explosive";
            const burn = d.kind === "fire";
            const slash = d.kind === "melee" || d.kind === "blunt";
            const push = blast ? 29 : d.kind === "shotgun" ? 22 : slash ? 14 : 10;
            ctx.translate(burn ? 0 : d.dir*t*push, -Math.sin(t*Math.PI)*(blast?19:4)-d.lift*(1-t));
            if (burn) {
                ctx.beginPath();
                ctx.rect(-d.width/2, -d.bottom+d.height*t, d.width, d.height);
                ctx.clip();
            } else ctx.rotate(d.dir*(slash ? t*2.3 : blast ? t*3.2 : t*t*2.5));
            drawOutline(d.image, -d.width / 2, -d.bottom, d.width, d.height);
            ctx.drawImage(d.image, -d.width / 2, -d.bottom, d.width, d.height);
            ctx.restore();
            if (t > 0) {
                ctx.globalAlpha = 1 - t;
                for (let i = 0; i < 8; i++) {
                    const vx = (i % 4 - 1.5) * (blast ? 19 : 11) + d.dir * 5;
                    const vy = 14 + (i * 13) % 27;
                    const px = Math.round(vx * t);
                    const py = Math.min(1, Math.round(-d.height*.22 - vy*t + (burn ? -17 : 46)*t*t));
                    ctx.fillStyle = burn ? (i%2 ? "#ffac38" : "#ee4921")
                        : slash ? "#dcdfeb" : d.kind === "piercing" ? "#47edc3"
                        : d.kind === "precision" ? "#acf6ff" : i % 3 ? "#392e2a" : d.color;
                    ctx.fillRect(px, py, 4 - (i % 2), 3);
                }
            }
            ctx.restore();
        }
    }

    return { get time() { return time; }, reset, tick, fire, drawUnit, enemyPose, drawOutline, drawStatus, defeat, drawDefeats };
})();

