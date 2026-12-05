
const passwordInput = document.getElementById("password");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const lengthInput = document.getElementById("length");
const lengthValue = document.getElementById("lengthValue");
const strengthText = document.getElementById("strengthText");
const strengthFill = document.getElementById("strengthFill");

lengthInput.addEventListener("input", () => {
    lengthValue.textContent = lengthInput.value;
});

generateBtn.addEventListener("click", generatePassword);

async function generatePassword() {
    const settings = {
        length: Number(lengthInput.value),
        uppercase: document.getElementById("uppercase").checked,
        lowercase: document.getElementById("lowercase").checked,
        numbers: document.getElementById("numbers").checked,
        symbols: document.getElementById("symbols").checked
    };

    try {
        generateBtn.disabled = true;
        generateBtn.textContent = "Generating...";

        const response = await fetch("/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(settings)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        passwordInput.value = data.password;
        updateStrength(settings.length, settings);
    } catch (error) {
        passwordInput.value = error.message;
        strengthText.textContent = "Error";
        strengthFill.style.width = "0%";
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = 'Generate password <span>→</span>';
    }
}

function updateStrength(length, settings) {
    const selectedTypes = [
        settings.uppercase,
        settings.lowercase,
        settings.numbers,
        settings.symbols
    ].filter(Boolean).length;

    let score = 0;

    if (length >= 12) score++;
    if (length >= 16) score++;
    if (length >= 24) score++;
    if (selectedTypes >= 3) score++;
    if (selectedTypes === 4) score++;

    const levels = [
        { text: "Weak", width: "20%" },
        { text: "Fair", width: "40%" },
        { text: "Good", width: "60%" },
        { text: "Strong", width: "80%" },
        { text: "Excellent", width: "100%" }
    ];

    const level = levels[Math.min(score, 4)];

    strengthText.textContent = level.text;
    strengthFill.style.width = level.width;
}

copyBtn.addEventListener("click", async () => {
    if (!passwordInput.value || passwordInput.value.startsWith("Click")) {
        return;
    }

    try {
        await navigator.clipboard.writeText(passwordInput.value);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
            copyBtn.textContent = "Copy";
        }, 1500);
    } catch {
        copyBtn.textContent = "Failed";
    }
});
