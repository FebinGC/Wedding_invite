    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    function resetScrollToTop() {
      const root = document.documentElement;
      const previousScrollBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      root.scrollTop = 0;
      document.body.scrollTop = 0;
      root.style.scrollBehavior = previousScrollBehavior;
    }

    resetScrollToTop();
    window.addEventListener("pageshow", () => {
      if (!document.body.classList.contains("invitation-open")) resetScrollToTop();
    });

    // Wedding ceremony time: 11 AM in India Standard Time.
    const weddingDate = "2027-04-24T11:00:00+05:30";

    const countdownUnits = document.getElementById("countdownUnits");
    const countdownMessage = document.getElementById("countdownMessage");
    const countdownParts = {
      days: document.getElementById("countdownDays"),
      hours: document.getElementById("countdownHours"),
      minutes: document.getElementById("countdownMinutes"),
      seconds: document.getElementById("countdownSeconds")
    };

    function updateCountdown() {
      if (!weddingDate.trim()) return;

      const targetTime = new Date(weddingDate).getTime();
      if (Number.isNaN(targetTime)) {
        countdownMessage.textContent = "Please enter a valid wedding date in the page script.";
        return;
      }

      const remaining = targetTime - Date.now();
      if (remaining <= 0) {
        countdownUnits.hidden = true;
        countdownMessage.hidden = false;
        countdownMessage.textContent = "Today is the day. Let the celebration begin!";
        return;
      }

      const secondsRemaining = Math.floor(remaining / 1000);
      const values = {
        days: Math.floor(secondsRemaining / 86400),
        hours: Math.floor((secondsRemaining % 86400) / 3600),
        minutes: Math.floor((secondsRemaining % 3600) / 60),
        seconds: secondsRemaining % 60
      };

      Object.keys(countdownParts).forEach((unit) => {
        countdownParts[unit].textContent = String(values[unit]).padStart(2, "0");
      });

      countdownMessage.hidden = true;
      countdownUnits.hidden = false;
    }

    updateCountdown();
    if (weddingDate.trim() && !Number.isNaN(new Date(weddingDate).getTime())) {
      window.setInterval(updateCountdown, 1000);
    }

    function addFallingPetals(layer, count) {
      const petals = document.createDocumentFragment();

      for (let index = 0; index < count; index += 1) {
        const petal = document.createElement("span");
        petal.className = "wedding-particle";
        petal.setAttribute("aria-hidden", "true");
        petal.style.setProperty("--particle-x", `${(index * 37 + 13) % 100}%`);
        petal.style.setProperty("--particle-size", `${6 + (index % 3) * 2}px`);
        petal.style.setProperty("--particle-duration", `${18 + (index % 5) * 2}s`);
        petal.style.setProperty("--particle-delay", `${-((index * 3) % 19)}s`);
        petal.style.setProperty("--particle-drift", `${(index % 2 === 0 ? -1 : 1) * (18 + (index % 4) * 10)}px`);
        petals.appendChild(petal);
      }

      layer.appendChild(petals);
    }

    document.querySelectorAll(".petal-field").forEach((field) => {
      addFallingPetals(field, 7);
    });
    addFallingPetals(document.getElementById("coverParticleLayer"), 10);

    const bookCover = document.getElementById("bookCover");
    bookCover.addEventListener("click", () => {
      if (bookCover.classList.contains("is-opening")) return;

      resetScrollToTop();
      document.body.classList.add("invitation-open");
      bookCover.classList.add("is-opening");
      if (backgroundMusic.paused) {
        backgroundMusic.play().catch(() => {
          updateMusicToggle();
        });
      }
      window.setTimeout(() => {
        bookCover.hidden = true;
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1250);
    });

    const detailsSection = document.getElementById("details");
    document.querySelectorAll('a[href="#details"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();

        const startY = document.documentElement.scrollTop;
        const targetY = detailsSection.getBoundingClientRect().top + startY + 20;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const duration = reducedMotion ? 0 : 650;
        const startTime = performance.now();
        const previousScrollBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = "auto";

        function scrollFrame(now) {
          const progress = duration === 0 ? 1 : Math.min((now - startTime) / duration, 1);
          const easedProgress = 1 - Math.pow(1 - progress, 3);
          document.documentElement.scrollTop = startY + (targetY - startY) * easedProgress;

          if (progress < 1) {
            window.requestAnimationFrame(scrollFrame);
          } else {
            document.documentElement.style.scrollBehavior = previousScrollBehavior;
          }
        }

        window.history.replaceState(null, "", "#details");
        window.requestAnimationFrame(scrollFrame);
      });
    });

    const backgroundMusic = document.getElementById("backgroundMusic");
    const musicToggle = document.getElementById("musicToggle");
    const musicToggleLabel = document.getElementById("musicToggleLabel");
    backgroundMusic.volume = 0.35;

    function updateMusicToggle() {
      if (backgroundMusic.error) {
        musicToggleLabel.textContent = "Music unavailable";
        musicToggle.setAttribute("aria-label", "Background music unavailable");
        musicToggle.setAttribute("aria-pressed", "false");
      } else if (backgroundMusic.paused) {
        musicToggleLabel.textContent = "Play music";
        musicToggle.setAttribute("aria-label", "Play background music");
        musicToggle.setAttribute("aria-pressed", "false");
      } else if (backgroundMusic.muted) {
        musicToggleLabel.textContent = "Unmute music";
        musicToggle.setAttribute("aria-label", "Unmute background music");
        musicToggle.setAttribute("aria-pressed", "false");
      } else {
        musicToggleLabel.textContent = "Mute music";
        musicToggle.setAttribute("aria-label", "Mute background music");
        musicToggle.setAttribute("aria-pressed", "true");
      }
    }

    musicToggle.addEventListener("click", async () => {
      if (backgroundMusic.paused) {
        backgroundMusic.muted = false;
        try {
          await backgroundMusic.play();
        } catch {
          backgroundMusic.muted = true;
          updateMusicToggle();
          return;
        }
      } else {
        backgroundMusic.muted = !backgroundMusic.muted;
      }

      updateMusicToggle();
    });

    backgroundMusic.addEventListener("play", updateMusicToggle);
    backgroundMusic.addEventListener("pause", updateMusicToggle);
    backgroundMusic.addEventListener("volumechange", updateMusicToggle);
    backgroundMusic.addEventListener("error", updateMusicToggle);
    updateMusicToggle();

    const invitationDialog = document.getElementById("invitationDialog");
    document.getElementById("viewInvitationButton").addEventListener("click", () => {
      invitationDialog.showModal();
    });
    document.getElementById("closeInvitationDialog").addEventListener("click", () => {
      invitationDialog.close();
    });
    invitationDialog.addEventListener("click", (event) => {
      if (event.target === invitationDialog) invitationDialog.close();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && invitationDialog.open) invitationDialog.close();
    });

