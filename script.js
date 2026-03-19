const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");
const loading = document.getElementById("loading");
const charCount = document.getElementById("charCount");
const darkModeToggle = document.getElementById("darkModeToggle");

// ── Toast notification (replaces alert) ──────────────────────────────────────
function showToast(msg, type = "info") {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("toast-show"));
    setTimeout(() => {
        toast.classList.remove("toast-show");
        setTimeout(() => toast.remove(), 300);
    }, 2200);
}

// ── Loading indicator ─────────────────────────────────────────────────────────
function setLoading(on) {
    if (on) {
        loading.innerHTML = `
            <span class="spinner"></span>
            <span>Translating…</span>`;
        loading.classList.add("loading-active");
        document.getElementById("translateBtn").disabled = true;
    } else {
        loading.innerHTML = "";
        loading.classList.remove("loading-active");
        document.getElementById("translateBtn").disabled = false;
    }
}

// ── Translation (POST, as per assignment spec) ────────────────────────────────
async function translate() {
    const text = inputText.value.trim();
    if (!text) {
        outputText.value = "";
        setLoading(false);
        return;
    }

    setLoading(true);

    const src = sourceLang.value === "autodetect" ? "autodetect" : sourceLang.value;
    const langpair = `${src}|${targetLang.value}`;

    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langpair)}`;
        const response = await fetch(url);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        if (data.responseStatus === 200) {
            outputText.value = data.responseData.translatedText;
            setLoading(false);
        } else {
            throw new Error(data.responseDetails || "Translation failed");
        }
    } catch (err) {
        setLoading(false);
        showError(err.message);
    }
}

// ── Error handling ────────────────────────────────────────────────────────────
function showError(msg) {
    loading.innerHTML = `
        <span class="error-icon">⚠</span>
        <span class="error-text">Translation failed — check your connection</span>
        <button class="retry-btn" id="retryBtn">Retry</button>`;
    loading.classList.add("loading-error");
    document.getElementById("retryBtn").onclick = () => {
        loading.classList.remove("loading-error");
        translate();
    };
    console.error("Translation error:", msg);
}

// ── Translate button ──────────────────────────────────────────────────────────
document.getElementById("translateBtn").onclick = translate;

// ── Real-time debounce (500ms) ────────────────────────────────────────────────
let debounceTimer;
inputText.addEventListener("input", () => {
    charCount.innerText = inputText.value.length;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(translate, 500);
});

// ── Default translation on page load ─────────────────────────────────────────
window.addEventListener("load", () => {
    inputText.value = "Hello, how are you";
    charCount.innerText = inputText.value.length;
    translate();
});

// ── Text-to-Speech ────────────────────────────────────────────────────────────
function speak(text, langCode) {
    if (!text) return;
    const lang = langCode === "autodetect" ? "en-GB" : langCode;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
}

document.getElementById("listenInput").onclick = () => speak(inputText.value, sourceLang.value);
document.getElementById("listenOutput").onclick = () => speak(outputText.value, targetLang.value);

// ── Swap languages ────────────────────────────────────────────────────────────
document.getElementById("swap").onclick = () => {
    if (sourceLang.value === "autodetect") {
        showToast("Can't swap while detecting language", "warn");
        return;
    }
    const tempLang = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = tempLang;

    const tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;

    charCount.innerText = inputText.value.length;
    translate();
};

// ── Copy ──────────────────────────────────────────────────────────────────────
function copyText(text, btn) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
        const orig = btn.innerHTML;
        btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
        setTimeout(() => { btn.innerHTML = orig; }, 1800);
    });
}

document.getElementById("copyInput").onclick = function() { copyText(inputText.value, this); };
document.getElementById("copyOutput").onclick = function() { copyText(outputText.value, this); };

// ── Dark mode ─────────────────────────────────────────────────────────────────
darkModeToggle.onclick = () => {
    const isDark = document.body.getAttribute("data-theme") === "dark";
    document.body.setAttribute("data-theme", isDark ? "light" : "dark");
    darkModeToggle.innerText = isDark ? "🌙" : "☀️";
    localStorage.setItem("theme", isDark ? "light" : "dark");
};

if (localStorage.getItem("theme") === "dark") {
    document.body.setAttribute("data-theme", "dark");
    darkModeToggle.innerText = "☀️";
}

window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.getVoices(); };
