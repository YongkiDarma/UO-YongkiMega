document.addEventListener("DOMContentLoaded", () => {

  // ==================== ASSET PRELOADER (0% - 100%) ====================
  const assetLoader = document.getElementById("assetLoader");
  const assetLoaderFill = document.getElementById("assetLoaderFill");
  const assetLoaderText = document.getElementById("assetLoaderText");

  function runAssetPreloader() {
    if (!assetLoader) return;

    // Daftar aset gambar penting yang wajib selesai diunduh sebelum halaman tampil
    const criticalAssets = [
      "assets/left-bg.png",
      "assets/right-bg.jpg",
      "assets/bg-ukiran-bali.jpg",
      "assets/ukiran-bawah-kiri.png",
      "assets/ukiran-bawah-kanan.png",
      "assets/groom-1.jpg",
      "assets/groom-2.jpg",
      "assets/bride-1.jpg",
      "assets/bride-2.jpg",
      "assets/slideshow/slide-1.jpg",
      "assets/slideshow/slide-2.jpg",
      "assets/slideshow/slide-3.jpg",
      "assets/slideshow/slide-4.jpg",
      "assets/slideshow/slide-5.jpg",
      "assets/prewed-1.jpg",
      "assets/prewed-2.jpg",
      "assets/prewed-3.jpg",
      "assets/prewed-4.jpg",
      "assets/bingkai-bunga/bunga-1.png",
      "assets/bingkai-bunga/bunga-2.png",
      "assets/BCA-logo.webp",
      ...Array.from({ length: 10 }, (_, i) => `assets/moments/foto-${i + 1}.jpg`),
    ];

    let loadedCount = 0;
    let isClosed = false;
    const total = criticalAssets.length;

    const finishLoading = () => {
      if (isClosed) return;
      isClosed = true;
      if (assetLoaderFill) assetLoaderFill.style.width = "100%";
      if (assetLoaderText) assetLoaderText.textContent = "Siap dibuka • 100%";
      setTimeout(() => {
        assetLoader.classList.add("is-done");
      }, 300);
    };

    const updateProgress = () => {
      loadedCount += 1;
      const pct = Math.min(100, Math.round((loadedCount / total) * 100));
      if (assetLoaderFill) assetLoaderFill.style.width = `${pct}%`;
      if (assetLoaderText) assetLoaderText.textContent = `Memuat undangan... ${pct}%`;
      if (loadedCount >= total) finishLoading();
    };

    criticalAssets.forEach((src) => {
      const img = new Image();
      img.onload = updateProgress;
      img.onerror = updateProgress; // Tetap lanjut jika ada 1 file yang gagal/tidak ketemu
      img.src = src;
    });

    // Pengaman maksimal 12 detik agar pengunjung di sinyal lambat tidak terjebak selamanya
    setTimeout(finishLoading, 12000);
  }

  runAssetPreloader();

  // 1. Nama tamu dari URL (?kode=yk-01 atau fallback ?to=Nama+Tamu)
  const params = new URLSearchParams(window.location.search);
  const kodeParam = (params.get("kode") || "").trim();
  const guestParam = (params.get("to") || "").trim();
  const guestNameEl = document.getElementById("guestName");
  const senderNameEl = document.getElementById("senderName");
  const rsvpForm = document.getElementById("rsvpForm");
  const openTriggerBtn = document.getElementById("startAnimationBtn");

  function revealOpenButton() {
    if (openTriggerBtn) openTriggerBtn.classList.add("is-visible");
  }

  let resolvedGuestName = guestParam;

  function applyGuestInputLock(name) {
    if (!senderNameEl) return;
    const cleanName = String(name || "").trim();
    if (kodeParam && cleanName) {
      resolvedGuestName = cleanName;
      senderNameEl.value = cleanName;
      senderNameEl.classList.add("is-hidden-by-code");
      senderNameEl.required = false;

      let badge = document.getElementById("guestLockedInfo");
      if (!badge && rsvpForm) {
        badge = document.createElement("p");
        badge.id = "guestLockedInfo";
        badge.className = "guest-code-badge";
        rsvpForm.insertBefore(badge, senderNameEl);
      }
      if (badge) badge.textContent = `Mengirim sebagai: ${cleanName}`;
    } else {
      senderNameEl.classList.remove("is-hidden-by-code");
      senderNameEl.required = true;
      const badge = document.getElementById("guestLockedInfo");
      if (badge) badge.remove();
    }
  }

  if (guestParam) {
    if (guestNameEl) guestNameEl.textContent = guestParam;
    if (senderNameEl && !senderNameEl.value) senderNameEl.value = guestParam;
    revealOpenButton();
  }

  // 2. Musik Latar
  const bgMusic = document.getElementById("bgMusic");
  const audioToggle = document.getElementById("audioToggle");
  const audioIcon = document.getElementById("audioIcon");
  let isPlaying = false;

  function fadeInAudio(audio, targetVolume = 0.45) {
    if (!audio) return;
    audio.volume = 0;
    audio
      .play()
      .then(() => {
        isPlaying = true;
        if (audioToggle) audioToggle.classList.remove("hidden");
        if (audioIcon) audioIcon.textContent = "🔊";
        const step = setInterval(() => {
          if (audio.volume < targetVolume - 0.05) {
            audio.volume = Math.min(targetVolume, audio.volume + 0.05);
          } else {
            audio.volume = targetVolume;
            clearInterval(step);
          }
        }, 120);
      })
      .catch(() => {
        if (audioToggle) audioToggle.classList.remove("hidden");
        if (audioIcon) audioIcon.textContent = "🔇";
      });
  }

  if (audioToggle && bgMusic) {
    audioToggle.addEventListener("click", () => {
      if (isPlaying) {
        bgMusic.pause();
        if (audioIcon) audioIcon.textContent = "🔇";
      } else {
        bgMusic.play().catch(() => { });
        if (audioIcon) audioIcon.textContent = "🔊";
      }
      isPlaying = !isPlaying;
    });
  }

  // 3. Replayable Section Animation
  const replaySections = Array.from(document.querySelectorAll(".replay-section"));
  const visitedOnce = new WeakSet();

  function triggerSectionReplay(section, rectTop) {
    section.classList.remove("is-exiting");
    section.classList.add("in-focus");
    section.querySelectorAll(".reveal").forEach((el) => {
      el.classList.remove("visible");
      void el.offsetWidth;
      el.classList.add("visible");
    });
    if (typeof rectTop === "number") section.dataset.lastTop = String(rectTop);
    visitedOnce.add(section);
  }

  if (replaySections.length > 0 && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const sec = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
            triggerSectionReplay(sec, entry.boundingClientRect.top);
          } else if (!entry.isIntersecting && visitedOnce.has(sec) && sec.id !== "eventSection") {
            sec.classList.remove("in-focus");
            sec.classList.add("is-exiting");
            sec.querySelectorAll(".reveal").forEach((el) => el.classList.remove("visible"));
          }
        });
      },
      { threshold: [0, 0.12, 0.3], rootMargin: "-4% 0px -4% 0px" }
    );
    replaySections.forEach((sec) => sectionObserver.observe(sec));
  } else {
    replaySections.forEach((sec) => triggerSectionReplay(sec, 0));
  }

  // 4. Kelopak Ambient
  const ambientPetalLayer = document.getElementById("petalLayer");
  if (ambientPetalLayer) {
    for (let i = 0; i < 12; i++) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${Math.random() * 100}%`;
      petal.style.animationDuration = `${8 + Math.random() * 7}s`;
      petal.style.animationDelay = `${Math.random() * 6}s`;
      petal.style.setProperty("--swing", `${-35 + Math.random() * 70}px`);
      petal.style.setProperty("--rotate", `${180 + Math.random() * 240}deg`);
      ambientPetalLayer.appendChild(petal);
    }
  }

  // 5. Rangkaian Acara (4 Acara + Countdown + Maps + Google Calendar & ICS)
  const RANGKAIAN_ACARA = [
    {
      id: "ngidih-adat",
      title: "Prosesi Peminangan (Ngidih) Adat Bali",
      dateLabel: "Senin, 04 Januari 2027",
      timeLabel: "Berangkat 08.00 WITA · Perkiraan Tiba 11.00 WITA",
      placeLabel: "Kediaman Mempelai Wanita",
      note: "Rombongan mempelai pria menuju kediaman mempelai wanita.",
      lat: -8.340737780682277,
      lng: 115.61470265413249,
      startIso: "2027-01-04T08:00:00+08:00",
      endIso: "2027-01-04T13:00:00+08:00",
    },
    {
      id: "pernikahan-adat-cinta",
      title: "Pernikahan Adat Cina",
      dateLabel: "Selasa, 05 Januari 2027",
      timeLabel: "Mulai Pukul 07.00 WITA – Selesai",
      placeLabel: "Kediaman Mempelai Pria",
      note: "Dilaksanakan di rumah mempelai pria.",
      lat: -8.538371865112234,
      lng: 115.17480555089755,
      startIso: "2027-01-05T07:00:00+08:00",
      endIso: "2027-01-05T12:00:00+08:00",
    },
    {
      id: "adat-bali-pawiwahan",
      title: "Prosesi Adat Bali",
      dateLabel: "Jumat, 08 Januari 2027",
      timeLabel: "Pukul 07.00 – 15.00 WITA",
      placeLabel: "Kediaman Mempelai Pria",
      note: "Rangkaian adat di rumah mempelai pria.",
      lat: -8.538371865112234,
      lng: 115.17480555089755,
      startIso: "2027-01-08T07:00:00+08:00",
      endIso: "2027-01-08T15:00:00+08:00",
    },
    {
      id: "resepsi-pawiwahan",
      title: "Resepsi Pawiwahan",
      dateLabel: "Jumat, 08 Januari 2027",
      timeLabel: "Pukul 15.00 WITA – Selesai",
      placeLabel: "Taman Ayu Sari Luwak Coffee",
      note: "Resepsi pernikahan Yongki & Mega.",
      lat: -8.538208703756313,
      lng: 115.17393301182811,
      startIso: "2027-01-08T15:00:00+08:00",
      endIso: "2027-01-08T20:00:00+08:00",
    },
  ];

  function toLocalCalStamp(isoString) {
    const d = new Date(isoString);
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Makassar",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).formatToParts(d);
    const get = (t) => parts.find((p) => p.type === t)?.value || "00";
    return `${get("year")}${get("month")}${get("day")}T${get("hour")}${get("minute")}${get("second")}`;
  }

  function buildGoogleCalendarUrl(acara) {
    const mapsUrl = `https://maps.google.com/?q=${acara.lat},${acara.lng}`;
    const start = toLocalCalStamp(acara.startIso);
    const end = toLocalCalStamp(acara.endIso);
    const query = new URLSearchParams({
      action: "TEMPLATE",
      text: `${acara.title} - Yongki & Mega`,
      dates: `${start}/${end}`,
      ctz: "Asia/Makassar",
      location: `${acara.placeLabel} (${acara.lat}, ${acara.lng})`,
      details: `${acara.note}\nLokasi: ${mapsUrl}`,
    });
    return `https://calendar.google.com/calendar/render?${query.toString()}`;
  }

  function downloadCalendarIcs(acara) {
    const mapsUrl = `https://maps.google.com/?q=${acara.lat},${acara.lng}`;
    const start = toLocalCalStamp(acara.startIso);
    const end = toLocalCalStamp(acara.endIso);
    const stamp = toLocalCalStamp(new Date().toISOString());
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Pawiwahan Yongki & Mega//ID",
      "BEGIN:VEVENT",
      `UID:${acara.id}-2027@pawiwahan-yongkimega`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Makassar:${start}`,
      `DTEND;TZID=Asia/Makassar:${end}`,
      `SUMMARY:${acara.title} - Yongki & Mega`,
      `LOCATION:${acara.placeLabel} (${acara.lat}, ${acara.lng})`,
      `DESCRIPTION:${acara.note} Maps: ${mapsUrl}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${acara.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function renderRangkaianAcara() {
    const container = document.getElementById("acaraList");
    if (!container) return;

    container.innerHTML = RANGKAIAN_ACARA.map((acara) => {
      const mapsUrl = `https://maps.google.com/?q=${acara.lat},${acara.lng}`;
      const gcalUrl = buildGoogleCalendarUrl(acara);
      return `
        <article class="acara-card" data-acara-id="${acara.id}">
          <h3>${escapeHTML(acara.title)}</h3>
          <p class="acara-date">${escapeHTML(acara.dateLabel)}</p>
          <p class="acara-time">${escapeHTML(acara.timeLabel)}</p>
          <p class="acara-place">${escapeHTML(acara.placeLabel)}</p>
          <p class="acara-note">${escapeHTML(acara.note)}</p>

          <div class="acara-countdown" id="cd-${acara.id}">
            <div><strong data-unit="days">00</strong><span>Hari</span></div>
            <div><strong data-unit="hours">00</strong><span>Jam</span></div>
            <div><strong data-unit="minutes">00</strong><span>Menit</span></div>
            <div><strong data-unit="seconds">00</strong><span>Detik</span></div>
          </div>

          <div class="acara-actions">
            <a class="btn-acara" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">
              Buka Google Maps
            </a>
            <div class="acara-calendar-wrap">
              <button type="button" class="btn-acara primary" data-cal-toggle="${acara.id}" aria-expanded="false">
                Simpan ke Kalender
              </button>
              <div class="calendar-menu" id="cal-menu-${acara.id}">
                <a href="${gcalUrl}" target="_blank" rel="noopener noreferrer">Google Calendar (Android / Web)</a>
                <button type="button" data-ics-id="${acara.id}">Apple / File Kalender (.ics)</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    container.querySelectorAll("[data-cal-toggle]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.calToggle;
        const menu = document.getElementById(`cal-menu-${id}`);
        const isOpen = menu?.classList.contains("open");
        container.querySelectorAll(".calendar-menu.open").forEach((m) => m.classList.remove("open"));
        container.querySelectorAll("[data-cal-toggle]").forEach((b) => b.setAttribute("aria-expanded", "false"));
        if (menu && !isOpen) {
          menu.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", () => {
      container.querySelectorAll(".calendar-menu.open").forEach((m) => m.classList.remove("open"));
      container.querySelectorAll("[data-cal-toggle]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    });

    container.querySelectorAll("[data-ics-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const acara = RANGKAIAN_ACARA.find((item) => item.id === btn.dataset.icsId);
        if (acara) downloadCalendarIcs(acara);
      });
    });

    const tick = () => {
      const now = Date.now();
      RANGKAIAN_ACARA.forEach((acara) => {
        const el = document.getElementById(`cd-${acara.id}`);
        if (!el) return;
        const diff = Math.max(0, new Date(acara.startIso).getTime() - now);
        el.querySelector('[data-unit="days"]').textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
        el.querySelector('[data-unit="hours"]').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, "0");
        el.querySelector('[data-unit="minutes"]').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
        el.querySelector('[data-unit="seconds"]').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      });
    };

    tick();
    setInterval(tick, 1000);
  }

  renderRangkaianAcara();

  // 5b. Slideshow Foto Groom & Bride (Berganti setiap 5 detik)
  function startPortraitSlideshow(containerId, intervalMs = 5000) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const slides = Array.from(box.querySelectorAll(".portrait-slide"));
    if (slides.length <= 1) return;

    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % slides.length;
      slides.forEach((img, i) => img.classList.toggle("active", i === idx));
    }, intervalMs);
  }

  startPortraitSlideshow("groomSlideshow", 5000);
  startPortraitSlideshow("brideSlideshow", 5000);

  // 6. RSVP & Ucapan (Hanya dari Spreadsheet + Validasi ?kode=)
  const GAS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzrQcDb_x8vTT5dxU_j3NeCrYE0RywsSiG70DbhWCByNyI-9UhogRvE0PrjrVjHNfb06w/exec";
  const wishesList = document.getElementById("wishesList");
  const formStatus = document.getElementById("formStatus");
  const localSummary = { hadir: 0, ragu: 0, tidakHadir: 0, totalRespon: 0 };

  function renderEmptyWishes(text = "Belum ada ucapan yang masuk.") {
    if (!wishesList) return;
    wishesList.innerHTML = `<p class="wishes-empty">${escapeHTML(text)}</p>`;
  }

  function updateSummaryUI(summaryObj) {
    const hadirEl = document.getElementById("countHadir");
    const raguEl = document.getElementById("countRagu");
    const tidakHadirEl = document.getElementById("countTidakHadir");
    const totalEl = document.getElementById("countTotal");
    if (hadirEl) hadirEl.textContent = Number(summaryObj.hadir) || 0;
    if (raguEl) raguEl.textContent = Number(summaryObj.ragu) || 0;
    if (tidakHadirEl) tidakHadirEl.textContent = Number(summaryObj.tidakHadir) || 0;
    if (totalEl) totalEl.textContent = Number(summaryObj.totalRespon) || 0;
  }

  function applyAttendanceToLocalSummary(attendance) {
    const val = String(attendance || "").toLowerCase();
    if (val === "hadir") localSummary.hadir += 1;
    else if (val === "ragu") localSummary.ragu += 1;
    else if (val === "tidak hadir") localSummary.tidakHadir += 1;
    localSummary.totalRespon = localSummary.hadir + localSummary.ragu + localSummary.tidakHadir;
    updateSummaryUI(localSummary);
  }

  function renderWishItem({ name, attendance, message }, prepend = true) {
    if (!wishesList) return;
    const emptyEl = wishesList.querySelector(".wishes-empty");
    if (emptyEl) emptyEl.remove();

    const safeName = String(name || "").trim() || "Tamu Undangan";
    const safeAttendance = String(attendance || "").trim() || "Hadir";
    const safeMessage = String(message || "").trim();

    const item = document.createElement("div");
    item.className = "wish-item";
    item.innerHTML = `<div class="wish-header"><strong>${escapeHTML(safeName)}</strong><span class="badge">${escapeHTML(safeAttendance)}</span></div><p>${escapeHTML(safeMessage)}</p>`;
    if (prepend) wishesList.prepend(item);
    else wishesList.appendChild(item);
  }

  async function loadWishesFromSheet() {
    if (wishesList) wishesList.innerHTML = "";
    updateSummaryUI({ hadir: 0, ragu: 0, tidakHadir: 0, totalRespon: 0 });

    if (!GAS_ENDPOINT || GAS_ENDPOINT.includes("TEMPEL_")) {
      renderEmptyWishes();
      revealOpenButton();
      return;
    }

    try {
      const url = kodeParam
        ? `${GAS_ENDPOINT}?kode=${encodeURIComponent(kodeParam)}`
        : GAS_ENDPOINT;
      const res = await fetch(url, { cache: "no-store" });
      const result = await res.json();

      const resolvedName =
        result.status === "ok" && result.tamu?.nama
          ? String(result.tamu.nama).trim()
          : guestParam;

      if (resolvedName) {
        if (guestNameEl) guestNameEl.textContent = resolvedName;
        applyGuestInputLock(resolvedName);
        revealOpenButton();
      } else if (kodeParam) {
        applyGuestInputLock("");
        revealOpenButton();
      } else {
        revealOpenButton();
      }

      if (result.status === "ok" && result.summary) {
        localSummary.hadir = Number(result.summary.hadir) || 0;
        localSummary.ragu = Number(result.summary.ragu) || 0;
        localSummary.tidakHadir = Number(result.summary.tidakHadir) || 0;
        localSummary.totalRespon = Number(result.summary.totalRespon) || 0;
        updateSummaryUI(localSummary);
      }

      if (result.status === "ok" && Array.isArray(result.data) && wishesList) {
        wishesList.innerHTML = "";
        if (result.data.length === 0) {
          renderEmptyWishes();
        } else {
          result.data.forEach((entry) => renderWishItem(entry, false));
        }
      } else {
        renderEmptyWishes();
      }
    } catch (err) {
      console.error("Gagal memuat ucapan:", err);
      renderEmptyWishes("Gagal memuat ucapan dari spreadsheet.");
      revealOpenButton();
    }
  }

  loadWishesFromSheet();

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (
        kodeParam && resolvedGuestName
          ? resolvedGuestName
          : document.getElementById("senderName")?.value.trim()
      ) || "";
      const attendance = document.getElementById("attendance")?.value || "";
      const message = document.getElementById("wishMessage")?.value.trim() || "";
      if (!name || !attendance || !message) return;

      const payload = {
        kodeTamu: kodeParam,
        name,
        attendance,
        message,
        timestamp: new Date().toISOString(),
      };
      renderWishItem(payload, true);
      applyAttendanceToLocalSummary(attendance);

      if (GAS_ENDPOINT && !GAS_ENDPOINT.includes("TEMPEL_")) {
        if (formStatus) formStatus.textContent = "Menyimpan ucapan ke spreadsheet...";
        try {
          await fetch(GAS_ENDPOINT, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
          });
          if (formStatus) formStatus.textContent = "Suksma! Ucapan dan konfirmasi Anda telah tercatat.";
        } catch (err) {
          console.error(err);
          if (formStatus) formStatus.textContent = "Ucapan tampil di layar, namun gagal mengirim ke server.";
        }
      } else if (formStatus) {
        formStatus.textContent = "Suksma! Ucapan & rekap hadir diperbarui di layar.";
      }
      rsvpForm.reset();
      if (kodeParam && resolvedGuestName && senderNameEl) {
        senderNameEl.value = resolvedGuestName;
      }
    });
  }

  // 7. Salin Rekening
  document.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.copyTarget;
      const textToCopy = document.getElementById(targetId)?.textContent.trim() || "";
      if (!textToCopy) return;
      const originalText = btn.textContent;
      try { await navigator.clipboard.writeText(textToCopy); } catch (_) { }
      btn.textContent = "Tersalin ✓";
      setTimeout(() => { btn.textContent = originalText; }, 2000);
    });
  });

  // 8. Galeri Our Moments — 10 Foto
  const MOMENTS_LIST = Array.from({ length: 10 }, (_, idx) => ({
    src: `assets/moments/foto-${idx + 1}.jpg`,
    caption: `Momen Bahagia Yongki & Mega #${idx + 1}`,
  }));

  const momentsMainStage = document.querySelector(".moments-main-stage");
  const momentsMainImg = document.getElementById("momentsMainImg");
  const momentsCounter = document.getElementById("momentsCounter");
  const momentsThumbsStrip = document.getElementById("momentsThumbsStrip");
  const momentsPrevBtn = document.getElementById("momentsPrevBtn");
  const momentsNextBtn = document.getElementById("momentsNextBtn");
  const momentsExpandBtn = document.getElementById("momentsExpandBtn");
  const momentsToggleStripBtn = document.getElementById("momentsToggleStripBtn");
  const momentsToggleStripIcon = document.getElementById("momentsToggleStripIcon");

  const lightbox = document.getElementById("lightbox");
  const lbImage = document.getElementById("lbImage");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");

  let currentPhotoIndex = 0;
  let fadeSwapTimeout = null;
  let isStripDragged = false;
  const thumbButtons = [];

  function syncLightboxPhoto(index) {
    if (!MOMENTS_LIST.length || !lbImage) return;
    currentPhotoIndex = (index + MOMENTS_LIST.length) % MOMENTS_LIST.length;
    const item = MOMENTS_LIST[currentPhotoIndex];
    lbImage.decoding = "async";
    lbImage.src = item.src;
    lbImage.alt = item.caption;
    if (lbCaption) lbCaption.textContent = `${item.caption} (${currentPhotoIndex + 1} / ${MOMENTS_LIST.length})`;
  }

  function selectMomentPhoto(index, useFade = true) {
    if (!MOMENTS_LIST.length) return;
    currentPhotoIndex = (index + MOMENTS_LIST.length) % MOMENTS_LIST.length;
    const item = MOMENTS_LIST[currentPhotoIndex];

    if (momentsCounter) momentsCounter.textContent = `${currentPhotoIndex + 1} / ${MOMENTS_LIST.length}`;

    if (momentsMainImg) {
      if (fadeSwapTimeout) {
        clearTimeout(fadeSwapTimeout);
        fadeSwapTimeout = null;
      }
      const applySrc = () => {
        momentsMainImg.decoding = "async";
        momentsMainImg.src = item.src;
        momentsMainImg.alt = item.caption;
        momentsMainImg.classList.remove("is-fading");
      };
      if (useFade) {
        momentsMainImg.classList.add("is-fading");
        fadeSwapTimeout = setTimeout(applySrc, 120);
      } else {
        applySrc();
      }
    }

    thumbButtons.forEach((btn, idx) => {
      const isActive = idx === currentPhotoIndex;
      btn.classList.toggle("active", isActive);
      if (isActive && momentsThumbsStrip && !momentsThumbsStrip.classList.contains("is-hidden")) {
        const targetScroll = btn.offsetLeft - momentsThumbsStrip.clientWidth / 2 + btn.clientWidth / 2;
        momentsThumbsStrip.scrollTo({ left: Math.max(0, targetScroll), behavior: "smooth" });
      }
    });

    if (lightbox && lightbox.classList.contains("open")) syncLightboxPhoto(currentPhotoIndex);
  }

  function initMomentsViewer() {
    if (!momentsThumbsStrip) return;
    const fragment = document.createDocumentFragment();
    thumbButtons.length = 0;

    MOMENTS_LIST.forEach((photo, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === 0 ? "moment-thumb active" : "moment-thumb";
      btn.setAttribute("aria-label", `Lihat foto ${idx + 1}`);
      btn.innerHTML = `<img src="${photo.src}" alt="${photo.caption}" loading="lazy" decoding="async" />`;
      btn.addEventListener("click", () => {
        if (isStripDragged) return;
        selectMomentPhoto(idx, true);
      });
      fragment.appendChild(btn);
      thumbButtons.push(btn);
    });

    momentsThumbsStrip.innerHTML = "";
    momentsThumbsStrip.appendChild(fragment);

    let pointerDown = false;
    let startX = 0;
    let initialScrollLeft = 0;

    momentsThumbsStrip.addEventListener("mousedown", (e) => {
      pointerDown = true;
      isStripDragged = false;
      startX = e.pageX - momentsThumbsStrip.offsetLeft;
      initialScrollLeft = momentsThumbsStrip.scrollLeft;
      momentsThumbsStrip.classList.add("is-dragging");
    });

    window.addEventListener("mouseup", () => {
      if (!pointerDown) return;
      pointerDown = false;
      momentsThumbsStrip.classList.remove("is-dragging");
      setTimeout(() => { isStripDragged = false; }, 40);
    });

    momentsThumbsStrip.addEventListener("mousemove", (e) => {
      if (!pointerDown) return;
      const x = e.pageX - momentsThumbsStrip.offsetLeft;
      const walk = (x - startX) * 1.3;
      if (Math.abs(walk) > 5) {
        isStripDragged = true;
        e.preventDefault();
        momentsThumbsStrip.scrollLeft = initialScrollLeft - walk;
      }
    });

    selectMomentPhoto(0, false);
  }

  initMomentsViewer();

  if (momentsToggleStripBtn && momentsThumbsStrip) {
    momentsToggleStripBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willHide = !momentsThumbsStrip.classList.contains("is-hidden");
      momentsThumbsStrip.classList.toggle("is-hidden", willHide);
      momentsToggleStripBtn.setAttribute("aria-expanded", String(!willHide));
      if (momentsToggleStripIcon) momentsToggleStripIcon.textContent = willHide ? "∧" : "∨";
    });
  }

  if (momentsPrevBtn) momentsPrevBtn.addEventListener("click", (e) => { e.stopPropagation(); selectMomentPhoto(currentPhotoIndex - 1, true); });
  if (momentsNextBtn) momentsNextBtn.addEventListener("click", (e) => { e.stopPropagation(); selectMomentPhoto(currentPhotoIndex + 1, true); });

  if (momentsMainStage) {
    let stageSwipeStartX = 0;
    momentsMainStage.addEventListener("touchstart", (e) => { stageSwipeStartX = e.changedTouches[0].screenX; }, { passive: true });
    momentsMainStage.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].screenX - stageSwipeStartX;
      if (Math.abs(dx) > 40) selectMomentPhoto(dx > 0 ? currentPhotoIndex - 1 : currentPhotoIndex + 1, true);
    }, { passive: true });
  }

  function openLightbox(index) {
    if (!lightbox || !MOMENTS_LIST.length) return;
    syncLightboxPhoto(index);
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("locked");
  }

  if (momentsMainImg) momentsMainImg.addEventListener("click", () => openLightbox(currentPhotoIndex));
  if (momentsExpandBtn) momentsExpandBtn.addEventListener("click", (e) => { e.stopPropagation(); openLightbox(currentPhotoIndex); });

  if (lightbox) {
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", () => selectMomentPhoto(currentPhotoIndex - 1, false));
    if (lbNext) lbNext.addEventListener("click", () => selectMomentPhoto(currentPhotoIndex + 1, false));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") selectMomentPhoto(currentPhotoIndex - 1, false);
      if (e.key === "ArrowRight") selectMomentPhoto(currentPhotoIndex + 1, false);
    });
  }

  // 9. Video Motion Preloader
  const preloader = document.getElementById("preloader");
  const coverCardWrap = document.getElementById("coverCardWrap");
  const mainContent = document.getElementById("mainContent");
  const introVideo = document.getElementById("introVideo");
  const heroOverlayText = document.getElementById("heroOverlayText");
  let isOpening = false;
  let isUnlocked = false;
  let fallbackFinishTimer = null;

  function showEndingText() {
    if (heroOverlayText && !heroOverlayText.classList.contains("show")) heroOverlayText.classList.add("show");
  }

  function finishOpenInvitation() {
    if (isUnlocked) return;
    isUnlocked = true;
    if (fallbackFinishTimer) { clearTimeout(fallbackFinishTimer); fallbackFinishTimer = null; }
    showEndingText();
    if (preloader) preloader.classList.add("completed");
    if (mainContent) { mainContent.classList.remove("main-hidden"); mainContent.classList.add("main-visible"); }
    document.body.classList.remove("locked");
    const firstSection = document.getElementById("verseSection");
    if (firstSection) triggerSectionReplay(firstSection, 0);
  }

  if (introVideo) {
    introVideo.addEventListener("timeupdate", () => {
      if (!isOpening) return;
      if (Number.isFinite(introVideo.duration) && introVideo.duration > 0 && introVideo.currentTime >= introVideo.duration - 2.5) {
        showEndingText();
      }
    });
    introVideo.addEventListener("ended", () => { introVideo.pause(); finishOpenInvitation(); });
  }

  if (openTriggerBtn) {
    openTriggerBtn.addEventListener("click", () => {
      if (isOpening) return;
      isOpening = true;
      fadeInAudio(bgMusic);
      if (coverCardWrap) coverCardWrap.classList.add("hide-card");
      if (preloader) preloader.classList.add("is-playing");
      if (introVideo) { introVideo.currentTime = 0; introVideo.play().catch(() => finishOpenInvitation()); }
      const durationSec = introVideo && Number.isFinite(introVideo.duration) && introVideo.duration > 0 ? introVideo.duration : 20;
      fallbackFinishTimer = setTimeout(finishOpenInvitation, Math.ceil(durationSec * 1000) + 1000);
    });
  }

  // 10. Slideshow Pembuka
  const introSlides = Array.from(document.querySelectorAll(".intro-slide"));
  const introDots = Array.from(document.querySelectorAll(".intro-dot"));
  if (introSlides.length > 0) {
    let currentSlideIdx = 0;
    const goToIntroSlide = (nextIdx) => {
      currentSlideIdx = (nextIdx + introSlides.length) % introSlides.length;
      introSlides.forEach((img, idx) => img.classList.toggle("active", idx === currentSlideIdx));
      introDots.forEach((dot, idx) => dot.classList.toggle("active", idx === currentSlideIdx));
    };
    setInterval(() => goToIntroSlide(currentSlideIdx + 1), 3500);
    introDots.forEach((dot) => dot.addEventListener("click", () => {
      const targetIdx = Number(dot.dataset.slide);
      if (!Number.isNaN(targetIdx)) goToIntroSlide(targetIdx);
    }));
  }

  // 11. Slideshow Penutup
  const thanksSlides = Array.from(document.querySelectorAll(".thanks-slide"));
  if (thanksSlides.length > 1) {
    let thanksIdx = 0;
    setInterval(() => {
      thanksIdx = (thanksIdx + 1) % thanksSlides.length;
      thanksSlides.forEach((img, idx) => img.classList.toggle("active", idx === thanksIdx));
    }, 3500);
  }

  function escapeHTML(str) {
    return String(str ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  // 12. Selang-seling Section & Video Background
  const panelSections = Array.from(document.querySelectorAll("#mainContent > section, #mainContent > footer"));
  panelSections.forEach((sec, index) => {
    const isEvenSection = (index + 1) % 2 === 0;
    sec.classList.toggle("is-even", isEvenSection);
    sec.classList.toggle("is-odd", !isEvenSection);
  });

  const panelBgVideo = document.getElementById("panelBgVideo");
  if (panelBgVideo) {
    panelBgVideo.muted = true;
    panelBgVideo.loop = true;
    panelBgVideo.play().catch(() => { });
  }
});