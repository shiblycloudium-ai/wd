
(function () {
  const env = document.getElementById("env");
  const seal = document.getElementById("seal");
  const hint = document.getElementById("hint");
  const envScene = document.getElementById("envScene");
  const cardScene = document.getElementById("cardScene");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let busy = false;

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  if (!reducedMotion) {
    document.querySelectorAll(".firefly").forEach((firefly) => {
      firefly.style.left = randomBetween(4, 96) + "%";
      firefly.style.top = randomBetween(8, 92) + "%";
      firefly.style.setProperty("--size", randomBetween(8, 16) + "px");
      firefly.style.setProperty("--drift-x", randomBetween(-34, 34) + "px");
      firefly.style.setProperty("--drift-y", randomBetween(-42, 42) + "px");
      firefly.style.setProperty("--drift-duration", randomBetween(7, 15) + "s");
      firefly.style.setProperty("--drift-delay", randomBetween(-12, 0) + "s");
      firefly.style.setProperty("--glow-duration", randomBetween(2.8, 5.5) + "s");
      firefly.style.setProperty("--glow-delay", randomBetween(-5, 0) + "s");
    });
  }

  function petals() {
    if (reducedMotion) return;

    for (let i = 0; i < 22; i++) {
      const petal = document.createElement("div");
      petal.className = "petal" + (i % 3 === 0 ? " c" : "");
      petal.style.left = Math.random() * 100 + "vw";
      petal.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      petal.style.animationDuration = (5 + Math.random() * 5) + "s";
      petal.style.animationDelay = (Math.random() * 2.5) + "s";
      document.body.appendChild(petal);
      window.setTimeout(() => petal.remove(), 11000);
    }
  }

  function openInvitation() {
    if (busy) return;
    busy = true;

    env.classList.add("open");
    hint.classList.add("gone");

    window.setTimeout(() => {
      envScene.classList.add("leave");
    }, 3500);

    window.setTimeout(() => {
      cardScene.classList.add("on");
      cardScene.scrollTop = 0;
      petals();
      busy = false;
    }, 3650);
  }

  seal.addEventListener("click", openInvitation);

  document.getElementById("replay").addEventListener("click", () => {
    cardScene.classList.remove("on");

    window.setTimeout(() => {
      envScene.classList.remove("leave");
      env.classList.remove("open");
      hint.classList.remove("gone");
    }, reducedMotion ? 0 : 1800);
  });

  // THREE INDEPENDENT DATE SCRATCH POPPERS

  const canvases = Array.from(
    document.querySelectorAll(".popper-foil")
  );

  const revealed = new Set();
  const progress = document.getElementById("scratchProgress");
  const finale = document.getElementById("dateFinale");
  const countdown = document.getElementById("countdown");
  const skip = document.getElementById("skip");

  function updateCountdown() {
    // No ceremony time is listed, so count down to midnight on the wedding day in Kolkata.
    const target = new Date("2026-12-26T00:00:00+05:30").getTime();
    const seconds = Math.max(0, Math.floor((target - Date.now()) / 1000));
    document.getElementById("countDays").textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
    document.getElementById("countHours").textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    document.getElementById("countMinutes").textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    document.getElementById("countSeconds").textContent = String(seconds % 60).padStart(2, "0");
  }
  let countdownInterval;

  function drawFoil(canvas) {
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(1, Math.round(rect.width));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = size * dpr;
    canvas.height = size * dpr;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, "#7d1022");
    gradient.addColorStop(0.48, "#a52a40");
    gradient.addColorStop(1, "#6a0d1b");

    const center = size / 2;
    const radius = center - 4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Gold floral pattern
    ctx.strokeStyle = "rgba(216,176,104,.48)";
    ctx.lineWidth = 1;
    const spacing = size * .22;

    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < 4; column++) {
        const x = center + (column - 1.5) * spacing;
        const y = center + (row - 1.5) * spacing;

        for (let k = 0; k < 6; k++) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(k * Math.PI / 3);
          ctx.beginPath();
          ctx.ellipse(0, -4, 2.2, 4.2, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
    ctx.strokeStyle = "rgba(246,224,163,.85)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.stroke();
  }

  function completeCircle(canvas) {
    if (revealed.has(canvas)) return;

    revealed.add(canvas);
    canvas.classList.add("scratched");

    const popper = canvas.closest(".popper");
    popper.classList.add("revealed");

    if (revealed.size === canvases.length) {
      if (progress) progress.textContent = "Your special day is revealed!";
      finale.hidden = false;
      countdown.hidden = false;
      updateCountdown();
      countdownInterval = countdownInterval || window.setInterval(updateCountdown, 1000);
      skip.hidden = true;
      petals();
    } else {
      const remaining = canvases.length - revealed.size;
      if (progress) {
        progress.textContent =
          remaining +
          " little surprise" +
          (remaining === 1 ? "" : "s") +
          " left to reveal";
      }
    }
  }

  function point(event, canvas) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  canvases.forEach((canvas) => {
    drawFoil(canvas);

    let drawing = false;
    let last = null;
    let lastMidpoint = null;
    let lastCheck = 0;

    function erase(points, finish) {
      const ctx = canvas.getContext("2d");
      const rect = canvas.getBoundingClientRect();

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 27 * Math.min(scaleX, scaleY);

      if (!points.length && finish) {
        ctx.beginPath();
        ctx.moveTo(lastMidpoint.x * scaleX, lastMidpoint.y * scaleY);
        ctx.lineTo(last.x * scaleX, last.y * scaleY);
        ctx.stroke();
      } else if (!points.length) {
        ctx.beginPath();
        ctx.arc(last.x * scaleX, last.y * scaleY, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(lastMidpoint.x * scaleX, lastMidpoint.y * scaleY);

        points.forEach((current) => {
          const midpoint = {
            x: (last.x + current.x) / 2,
            y: (last.y + current.y) / 2
          };

          ctx.quadraticCurveTo(
            last.x * scaleX,
            last.y * scaleY,
            midpoint.x * scaleX,
            midpoint.y * scaleY
          );
          last = current;
          lastMidpoint = midpoint;
        });

        if (finish) {
          ctx.lineTo(last.x * scaleX, last.y * scaleY);
        }

        ctx.stroke();
      }

      ctx.restore();
    }

    function checkProgress() {
      const ctx = canvas.getContext("2d");
      const pixels = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      ).data;

      let transparent = 0;
      let samples = 0;

      for (let i = 3; i < pixels.length; i += 64) {
        samples++;

        if (pixels[i] < 80) {
          transparent++;
        }
      }

      if (samples && transparent / samples > 0.42) {
        completeCircle(canvas);
      }
    }

    canvas.addEventListener("pointerdown", (event) => {
      if (revealed.has(canvas)) return;

      drawing = true;
      canvas.setPointerCapture(event.pointerId);

      last = point(event, canvas);
      lastMidpoint = last;
      erase([], false);

      event.preventDefault();
    });

    canvas.addEventListener("pointermove", (event) => {
      if (!drawing || revealed.has(canvas)) return;

      const samples = typeof event.getCoalescedEvents === "function"
        ? event.getCoalescedEvents()
        : [event];
      const points = samples.map((sample) => point(sample, canvas));
      const current = point(event, canvas);
      const lastSample = points[points.length - 1];

      if (!lastSample || lastSample.x !== current.x || lastSample.y !== current.y) {
        points.push(current);
      }

      erase(points, false);

      if (Date.now() - lastCheck > 350) {
        lastCheck = Date.now();
        checkProgress();
      }
    });

    function endStroke() {
      if (!drawing) return;

      erase([], true);
      drawing = false;
      checkProgress();
    }

    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);
  });

  // REVEAL ALL BUTTON

  skip.addEventListener("click", () => {
    canvases.forEach(completeCircle);
  });

  // REDRAW SCRATCH FOILS WHEN SCREEN SIZE CHANGES

  window.addEventListener("resize", () => {
    canvases.forEach((canvas) => {
      if (!revealed.has(canvas)) {
        drawFoil(canvas);
      }
    });
  });

  window.addEventListener("load", () => {
    canvases.forEach((canvas) => {
      if (!revealed.has(canvas)) {
        drawFoil(canvas);
      }
    });
  });
})();
