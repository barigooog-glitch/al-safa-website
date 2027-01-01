
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // AL-SAFA - Automatic Update System
  // =====================================

  const GITHUB_OWNER = "barigooog-glitch";
  const GITHUB_REPO = "al-safa-website";

  const RELEASE_API =
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

  const RELEASES_PAGE =
    `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

  // الإصدار الحالي الاحتياطي
  const FALLBACK_VERSION = "1.46.0";

  // =====================================
  // تحديث سنة حقوق النشر
  // =====================================

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // =====================================
  // التنقل السلس
  // =====================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {

    link.addEventListener("click", event => {

      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }

    });

  });

  // =====================================
  // عناصر عرض الإصدار
  // =====================================

  const versionElements = [
    ...document.querySelectorAll("#app-version, .app-version")
  ];

  const downloadButtons = [
    ...document.querySelectorAll("#download-apk, .download-apk")
  ];

  const dateElements = [
    ...document.querySelectorAll("#release-date, .release-date")
  ];

  const notesElements = [
    ...document.querySelectorAll("#release-notes, .release-notes")
  ];

  const statusElements = [
    ...document.querySelectorAll("#update-status, .update-status")
  ];

  // =====================================
  // عرض حالة التحديث
  // =====================================

  function setStatus(message) {
    statusElements.forEach(element => {
      element.textContent = message;
    });
  }

  // =====================================
  // عرض بيانات الإصدار
  // =====================================

  function displayRelease(release) {

    const version = release.tag_name || FALLBACK_VERSION;

    const apk = (release.assets || []).find(asset =>
      asset.name.toLowerCase().endsWith(".apk")
    );

    // عرض رقم الإصدار
    versionElements.forEach(element => {
      element.textContent = version.replace(/^v/i, "");
    });

    // عرض تاريخ النشر
    if (release.published_at) {

      const formattedDate = new Date(
        release.published_at
      ).toLocaleDateString("ar-DZ", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });

      dateElements.forEach(element => {
        element.textContent = formattedDate;
      });

    }

    // عرض ملاحظات الإصدار
    notesElements.forEach(element => {
      element.textContent =
        release.body || "تحديث جديد لتطبيق الصفى.";
    });

    // رابط التحميل المباشر
    downloadButtons.forEach(button => {

      button.href = apk
        ? apk.browser_download_url
        : RELEASES_PAGE;

      button.removeAttribute("aria-disabled");

      button.style.pointerEvents = "auto";

      button.style.opacity = "1";

      if (apk) {
        button.setAttribute("download", "");
      }

    });

    if (apk) {
      setStatus(`أحدث إصدار متوفر: ${version}`);
    } else {
      setStatus("الإصدار منشور، لكن ملف APK غير مرفق.");
    }

  }

  // =====================================
  // اكتشاف أحدث إصدار من GitHub
  // =====================================

  async function checkForUpdates() {

    setStatus("جارٍ التحقق من أحدث إصدار...");

    try {

      const response = await fetch(RELEASE_API, {
        method: "GET",
        headers: {
          "Accept": "application/vnd.github+json"
        },
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("GitHub API error: " + response.status);
      }

      const release = await response.json();

      if (!release || release.draft || release.prerelease) {
        throw new Error("No stable release available");
      }

      displayRelease(release);

    } catch (error) {

      console.error("AL-SAFA update error:", error);

      versionElements.forEach(element => {
        element.textContent = FALLBACK_VERSION;
      });

      downloadButtons.forEach(button => {
        button.href = RELEASES_PAGE;
      });

      setStatus("تعذر التحقق حالياً. حاول مرة أخرى لاحقاً.");

    }

  }

  // =====================================
  // تشغيل النظام
  // =====================================

  checkForUpdates();

  // إعادة التحقق كل 10 دقائق
  setInterval(checkForUpdates, 10 * 60 * 1000);

});
