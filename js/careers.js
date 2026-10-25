/* =====================================================
   لينك Google Apps Script (Web app URL)
   بعد ما تعمل Deploy في script.google.com، الزق اللينك هنا
   ===================================================== */
const CAREERS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz48VjbgrOgmMlol14MxcwEqoT1FTNGi0tqenzMUt4KgxBmZDJ1bSgUF_Jtt4DroAY6Gw/exec";

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ١) تغيير اللغة
       الترجمة كلها مكتوبة في careers.html:
         data-ar="..."              النص العربي
         data-ar-html="..."         لو النص العربي فيه HTML
         data-ar-placeholder="..."  الـ placeholder العربي
       ===================================================== */
    let lang = "en";
    try { lang = localStorage.getItem("swifax-lang") || "en"; } catch (e) {}

    // حفظ النص الإنجليزي الأصلي
    document.querySelectorAll("[data-ar]").forEach(el => { el.dataset.en = el.textContent; });
    document.querySelectorAll("[data-ar-html]").forEach(el => { el.dataset.enHtml = el.innerHTML; });
    document.querySelectorAll("[data-ar-placeholder]").forEach(el => { el.dataset.enPlaceholder = el.placeholder; });

    // رسالة حسب اللغة من attributes زي data-en-size و data-ar-size
    const msg = (el, name) => el.getAttribute(`data-${lang}-${name}`) || el.getAttribute(`data-en-${name}`) || "";

    function applyLang(newLang) {
        lang = newLang === "ar" ? "ar" : "en";
        const ar = lang === "ar";

        document.documentElement.lang = lang;
        document.documentElement.dir = ar ? "rtl" : "ltr";

        document.querySelectorAll("[data-ar]").forEach(el => {
            el.textContent = ar ? el.dataset.ar : el.dataset.en;
        });
        document.querySelectorAll("[data-ar-html]").forEach(el => {
            el.innerHTML = ar ? el.dataset.arHtml : el.dataset.enHtml;
        });
        document.querySelectorAll("[data-ar-placeholder]").forEach(el => {
            el.placeholder = ar ? el.dataset.arPlaceholder : el.dataset.enPlaceholder;
        });

        // لو فيه CV مختار، نفضل نعرض اسم الملف
        if (cvInput.files[0]) cvLabel.textContent = cvInput.files[0].name;

        try { localStorage.setItem("swifax-lang", lang); } catch (e) {}
    }

    document.getElementById("langToggle").addEventListener("click", () => {
        applyLang(lang === "en" ? "ar" : "en");
    });


    /* =====================================================
       ٢) الفورم
       ===================================================== */
    const form = document.getElementById("careersForm");
    const applyCard = document.getElementById("applyCard");
    const positionSelect = document.getElementById("position");
    const fullName = document.getElementById("fullName");
    const cvInput = document.getElementById("cvFile");
    const cvLabel = document.getElementById("cvLabel");
    const cvError = document.getElementById("cvError");
    const uploadBox = document.querySelector(".cv-upload");
    const sendBtn = document.getElementById("sendBtn");
    const successAlert = document.getElementById("successAlert");
    const errorAlert = document.getElementById("errorAlert");

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED = ["pdf", "doc", "docx"];

    if (lang === "ar") applyLang("ar");

    function showResult(ok) {
        successAlert.classList.toggle("d-none", !ok);
        errorAlert.classList.toggle("d-none", ok);
        (ok ? successAlert : errorAlert).scrollIntoView({ behavior: "smooth", block: "center" });
    }
    document.querySelectorAll(".careers-success-close").forEach(btn => {
        btn.addEventListener("click", () => btn.closest(".careers-success").classList.add("d-none"));
    });

    // زرار Apply Now: يختار الوظيفة وينزل للفورم
    document.querySelectorAll(".btn-apply").forEach(btn => {
        btn.addEventListener("click", () => {
            positionSelect.value = btn.dataset.job;
            positionSelect.closest(".field").classList.remove("invalid");
            applyCard.scrollIntoView({ behavior: "smooth", block: "center" });
            applyCard.classList.add("highlight");
            setTimeout(() => applyCard.classList.remove("highlight"), 1500);
            setTimeout(() => fullName.focus({ preventScroll: true }), 600);
        });
    });

    // التحقق من ملف الـ CV
    function validateCV() {
        const file = cvInput.files[0];
        const field = cvInput.closest(".field");
        let error = "";
        if (!file) error = lang === "ar" ? cvError.dataset.ar : cvError.dataset.en;
        else if (!ALLOWED.includes(file.name.split(".").pop().toLowerCase())) error = msg(cvError, "type");
        else if (file.size > MAX_SIZE) error = msg(cvError, "size");

        if (error) cvError.textContent = error;
        field.classList.toggle("invalid", !!error);
        return !error;
    }

    cvInput.addEventListener("change", () => {
        const file = cvInput.files[0];
        if (file && validateCV()) {
            cvLabel.textContent = file.name;
            uploadBox.classList.add("has-file");
        } else {
            uploadBox.classList.remove("has-file");
            if (file) cvInput.value = "";
            cvLabel.textContent = lang === "ar" ? cvLabel.dataset.ar : cvLabel.dataset.en;
        }
    });

    // التحقق من باقي الحقول
    function validateField(input) {
        const field = input.closest(".field");
        let ok = input.value.trim() !== "";
        if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        if (ok && input.type === "tel") ok = /^[+\d\s-]{8,}$/.test(input.value.trim());
        field.classList.toggle("invalid", !ok);
        return ok;
    }

    const requiredInputs = ["fullName", "email", "phone", "position"].map(id => document.getElementById(id));
    requiredInputs.forEach(input => {
        input.addEventListener("input", () => input.closest(".field").classList.contains("invalid") && validateField(input));
        input.addEventListener("change", () => validateField(input));
    });

    // تحويل الملف لـ base64 عشان يتبعت لـ Google Apps Script
    const toBase64 = file => new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result).split(",")[1]);
        r.onerror = () => reject(r.error);
        r.readAsDataURL(file);
    });

    form.addEventListener("submit", async e => {
        e.preventDefault();

        let valid = true;
        requiredInputs.forEach(input => { if (!validateField(input)) valid = false; });
        if (!validateCV()) valid = false;

        if (!valid) {
            const firstError = form.querySelector(".field.invalid");
            if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        // فخ الروبوتات: لو الحقل المخفي اتملى، نعمل كأنه اتبعت ومنبعتش حاجة
        if (form.querySelector('[name="_honey"]').value) { form.reset(); showResult(true); return; }

        errorAlert.classList.add("d-none");
        successAlert.classList.add("d-none");

        // شكل التحميل أثناء الإرسال
        sendBtn.disabled = true;
        sendBtn.querySelector(".btn-text").textContent = msg(sendBtn, "sending");
        sendBtn.querySelector(".spinner-border").classList.remove("d-none");

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 60000);

        try {
            const file = cvInput.files[0];
            const payload = {
                name: fullName.value.trim(),
                email: document.getElementById("email").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                position: positionSelect.value,
                message: document.getElementById("message").value.trim(),
                fileName: file.name,
                fileType: file.type,
                fileData: await toBase64(file)
            };

            // text/plain عشان المتصفح يبعت على طول من غير مشاكل CORS
            const res = await fetch(CAREERS_SCRIPT_URL, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(payload),
                signal: controller.signal
            });
            const result = await res.json();
            if (!result.ok) throw new Error(result.error || "Send failed");

            form.reset();
            uploadBox.classList.remove("has-file");
            cvLabel.textContent = lang === "ar" ? cvLabel.dataset.ar : cvLabel.dataset.en;
            showResult(true);
        } catch (err) {
            console.error("Careers form:", err);
            showResult(false);
        } finally {
            clearTimeout(timer);
            resetSendBtn();
        }
    });

    function resetSendBtn() {
        sendBtn.disabled = false;
        const text = sendBtn.querySelector(".btn-text");
        text.textContent = lang === "ar" ? text.dataset.ar : text.dataset.en;
        sendBtn.querySelector(".spinner-border").classList.add("d-none");
    }

});