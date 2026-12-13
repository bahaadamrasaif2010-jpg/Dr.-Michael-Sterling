(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const setText = (id, value) => {
    const element = byId(id);
    if (element) element.textContent = value;
  };

  let heartbeatContext = null;
  let heartbeatTimer = null;
  let heartbeatEnabled = true;

  const playHeartbeatThump = () => {
    if (!heartbeatEnabled) return;
    heartbeatContext ??= new (window.AudioContext || window.webkitAudioContext)();
    if (heartbeatContext.state === "suspended") heartbeatContext.resume();

    const now = heartbeatContext.currentTime;
    [0, 0.15].forEach((delay, index) => {
      const oscillator = heartbeatContext.createOscillator();
      const gain = heartbeatContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(index === 0 ? 62 : 48, now + delay);
      oscillator.frequency.exponentialRampToValueAtTime(38, now + delay + 0.09);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(index === 0 ? 0.16 : 0.11, now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.12);
      oscillator.connect(gain);
      gain.connect(heartbeatContext.destination);
      oscillator.start(now + delay);
      oscillator.stop(now + delay + 0.13);
    });
  };

  const startHeartbeatSound = () => {
    if (heartbeatTimer) return;
    playHeartbeatThump();
    heartbeatTimer = window.setInterval(playHeartbeatThump, 950);
  };

  const stopHeartbeatSound = () => {
    if (heartbeatTimer) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  };

  const soundToggle = byId("sound-toggle");
  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      heartbeatEnabled = !heartbeatEnabled;
      soundToggle.setAttribute("aria-pressed", String(heartbeatEnabled));
      soundToggle.querySelector(".sound-label").textContent =
        heartbeatEnabled ? "Sound On" : "Sound Off";

      if (heartbeatEnabled) startHeartbeatSound();
      else stopHeartbeatSound();
    });
  }

  document.addEventListener("pointerdown", startHeartbeatSound, { once: true });

  document.querySelectorAll("button").forEach((button) => {
    button.classList.add("button-ripple");
    button.addEventListener("pointerdown", (event) => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty("--ripple-x", `${event.clientX - rect.left}px`);
      button.style.setProperty("--ripple-y", `${event.clientY - rect.top}px`);
      button.classList.remove("is-rippling");
      void button.offsetWidth;
      button.classList.add("is-rippling");
    });
  });

  const heartRate = byId("heart-rate");
  const heartRates = [69, 70, 71, 72, 73, 72, 74, 71, 72];
  let heartRateIndex = 3;

  if (heartRate) {
    window.setInterval(() => {
      heartRateIndex = (heartRateIndex + 1) % heartRates.length;
      heartRate.classList.remove("heart-rate-change");
      void heartRate.offsetWidth;
      heartRate.textContent = String(heartRates[heartRateIndex]);
      heartRate.classList.add("heart-rate-change");
    }, 950);
  }

  const openProfileButton = byId("open-profile");
  const closeProfileButton = byId("close-profile");
  const profilePage = byId("profile-page");
  const openMedicalInfoButton = byId("open-medical-info");
  const closeMedicalInfoButton = byId("close-medical-info");
  const medicalInfoPage = byId("medical-info-page");
  const openProfessionalButton = byId("open-professional-file");
  const closeProfessionalButton = byId("close-professional");
  const professionalPage = byId("professional-page");

  const setPageOpen = (page, button, isOpen) => {
    if (!page) return;
    page.classList.toggle("is-open", isOpen);
    page.setAttribute("aria-hidden", String(!isOpen));
    button?.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) page.querySelector("button")?.focus();
    else button?.focus();
  };

  openProfileButton?.addEventListener("click", () => setPageOpen(profilePage, openProfileButton, true));
  closeProfileButton?.addEventListener("click", () => setPageOpen(profilePage, openProfileButton, false));
  openMedicalInfoButton?.addEventListener("click", () => setPageOpen(medicalInfoPage, openMedicalInfoButton, true));
  closeMedicalInfoButton?.addEventListener("click", () => setPageOpen(medicalInfoPage, openMedicalInfoButton, false));
  openProfessionalButton?.addEventListener("click", () => setPageOpen(professionalPage, openProfessionalButton, true));
  closeProfessionalButton?.addEventListener("click", () => setPageOpen(professionalPage, openProfessionalButton, false));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (professionalPage?.classList.contains("is-open")) setPageOpen(professionalPage, openProfessionalButton, false);
    else if (medicalInfoPage?.classList.contains("is-open")) setPageOpen(medicalInfoPage, openMedicalInfoButton, false);
    else if (profilePage?.classList.contains("is-open")) setPageOpen(profilePage, openProfileButton, false);
  });

  const setLanguage = (language) => {
    const isArabic = language === "ar";
    document.documentElement.lang = isArabic ? "ar" : "en";
    [profilePage, medicalInfoPage, professionalPage].forEach((page) =>
      page?.setAttribute("dir", isArabic ? "rtl" : "ltr")
    );

    document.querySelectorAll(".language").forEach((button) => {
      const isEnglish = button.dataset.language !== "ar";
      button.classList.toggle("active", isEnglish === (language === "en"));
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });

    setText("profile-kicker", isArabic ? "الملف الطبي للطوارئ" : "Emergency Medical Profile");
    setText("profile-role", isArabic ? "طبيب وطبيب طوارئ" : "Medical Professional");
    setText("close-profile", isArabic ? "إغلاق" : "Close");
    setText("medical-kicker", isArabic ? "السجل الطبي" : "Medical Record");
    setText("medical-name", isArabic ? "د. مايكل ستيرلينغ" : "Dr. Michael Sterling");
    setText("summary-label", isArabic ? "المعلومات الشخصية" : "Personal Information");
    setText("summary-age-label", isArabic ? "العمر" : "Age");
    setText("summary-age-value", isArabic ? "17 عاماً" : "17 Years");
    setText("summary-nationality-label", isArabic ? "الجنسية" : "Nationality");
    setText("summary-nationality-value", isArabic ? "أردني" : "Jordanian");
    setText("record-kicker", isArabic ? "المعلومات الشخصية" : "Personal Information");
    setText("full-name-label", isArabic ? "الاسم الكامل" : "Full Name");
    setText("full-name-value", "Michael Sterling");
    setText("profession-label", isArabic ? "المهنة" : "Profession");
    setText("profession-value", isArabic ? "متدرب في المجال الطبي" : "Medical Trainee");
    setText("specialty-label", isArabic ? "التخصص" : "Specialty");
    setText("specialty-value", isArabic ? "طب الطوارئ (التخصص المستهدف)" : "Emergency Medicine (Target)");
    setText("workplace-label", isArabic ? "مكان العمل السابق" : "Previous Workplace");
    setText("workplace-value", isArabic ? "ولاية إنجليزية بعيدة" : "A remote English state");
    setText("professional-kicker", isArabic ? "الملف المهني" : "Professional File");
    setText("professional-name", isArabic ? "د. مايكل ستيرلينغ" : "Dr. Michael Sterling");
    setText("professional-section-label", isArabic ? "مسيرة طبيب الطوارئ" : "Medical Career");
    setText("professional-status-text", isArabic ? "طب الطوارئ" : "Emergency Medicine");
    setText("career-record-label", isArabic ? "السيرة المهنية" : "Professional History");
    setText("history-2025-label", "2025 - 2026");
    const history2025 = byId("history-2025-value");
    if (history2025) history2025.innerHTML = isArabic
      ? "ولاية إنجليزية بعيدة.<br />الالتحاق ببرنامج تدريب طبي أولي.<br />اكتساب مهارات الإسعافات الأولية.<br />التدريب على تقييم الحالات المرضية.<br />تعلم أساسيات الاستجابة للحالات الطارئة.<br />المساعدة في تنظيم ملفات المرضى."
      : "A remote English state.<br />Joined a basic medical training program.<br />Acquired first aid skills.<br />Trained in patient assessment.<br />Learned emergency response basics.<br />Assisted in organizing patient files.";
    setText("history-2026-label", "2026");
    const history2026 = byId("history-2026-value");
    if (history2026) history2026.innerHTML = isArabic
      ? "الخدمات الطبية في ولاية إنجليزية بعيدة.<br />متدرب مساعد في الخدمات الطبية.<br />متابعة الحالات الطبية تحت إشراف المختصين.<br />تعلم إجراءات التعامل مع الإصابات.<br />المشاركة في برامج التوعية الصحية."
      : "Medical services in a remote English state.<br />Assistant trainee in medical services.<br />Followed medical cases under supervision.<br />Learned injury management procedures.<br />Participated in health awareness programs.";
    setText("qualifications-label", isArabic ? "المؤهلات" : "Qualifications");
    const qualifications = byId("qualifications-value");
    if (qualifications) qualifications.innerHTML = isArabic
      ? "شهادة تدريب في الإسعافات الأولية.<br />معرفة بأساسيات الرعاية الصحية.<br />مهارات التواصل مع المرضى.<br />القدرة على العمل ضمن فريق طبي.<br />سرعة الاستجابة للمواقف الطارئة."
      : "First Aid training certification.<br />Basic healthcare knowledge.<br />Patient communication skills.<br />Ability to work in a medical team.<br />Rapid response to emergencies.";
    setText("career-objective-label", isArabic ? "الهدف المهني" : "Career Objective");
    setText("career-objective-value", isArabic
      ? "يسعى مايكل ستيرلينغ إلى تطوير خبراته في المجال الطبي، والتخصص في طب الطوارئ، واكتساب المعرفة والمهارات اللازمة للعمل ضمن المؤسسات الصحية وتقديم الرعاية الطبية للمحتاجين."
      : "Michael Sterling aims to develop his medical experience, specialize in emergency medicine, and gain the knowledge and skills needed to work within healthcare institutions and provide medical care to those in need.");
    setText("close-professional", isArabic ? "رجوع" : "Back");
    setText("close-medical-info", isArabic ? "رجوع" : "Back");
    setText("professional-footer-status", isArabic ? "الملف المهني الرسمي" : "Official Professional Profile");
    setText("medical-footer-status", isArabic ? "معلومات طبية سرية" : "Confidential Medical Information");

    const profileName = byId("profile-name");
    const summaryName = byId("summary-name");
    const professionalTitle = byId("professional-title");
    if (profileName) profileName.innerHTML = isArabic ? "د. مايكل<br><span>ستيرلينغ</span>" : "Dr. Michael<br><span>Sterling</span>";
    if (summaryName) summaryName.innerHTML = isArabic ? "د. مايكل<br><span>ستيرلينغ</span>" : "Dr. Michael<br><span>Sterling</span>";
    if (professionalTitle) professionalTitle.innerHTML = isArabic ? "د. مايكل<br><span>ستيرلينغ</span>" : "Dr. Michael<br><span>Sterling</span>";

    const profileCta = byId("open-medical-info");
    if (profileCta) profileCta.innerHTML = `<span class="cta-dot"></span>${isArabic ? "المعلومات الطبية" : "Medical Information"}`;
    const professionalCta = byId("open-professional-file");
    if (professionalCta) professionalCta.innerHTML = `<span class="cta-dot"></span>${isArabic ? "الملف المهني" : "Professional File"}`;

    const profileFooter = document.querySelector(".profile-footer");
    if (profileFooter) {
      profileFooter.innerHTML = isArabic
        ? "<span>الملف الطبي</span><i></i><span>سرّي</span>"
        : "<span>Medical Profile</span><i></i><span>Confidential</span>";
    }
  };

  document.querySelectorAll(".language").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language === "ar" ? "ar" : "en"));
  });

  setLanguage("en");
})();
