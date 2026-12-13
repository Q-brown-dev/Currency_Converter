// 1. SELECT ELEMENTS
const amountInput = document.getElementById("amount");
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");
const result = document.getElementById("result");
const rateDisplay = document.getElementById("rate");
const message = document.getElementById("message");

const API = "https://api.frankfurter.dev/v2";

// 2. LOAD CURRENCIES
async function loadCurrencies() {
    try {
        message.textContent = "Loading currencies...";

        const response = await fetch(`${API}/currencies`);

        if (!response.ok) {
            throw new Error("Could not load currencies");
        }

        const currencies = await response.json();

        currencies.forEach(currency => {
            const option1 = document.createElement("option");
            const option2 = document.createElement("option");

            option1.value = currency.code;
            option1.textContent = `${currency.code} - ${currency.name}`;

            option2.value = currency.code;
            option2.textContent = `${currency.code} - ${currency.name}`;

            fromCurrency.appendChild(option1);
            toCurrency.appendChild(option2);
        });

        fromCurrency.value = "USD";
        toCurrency.value = "NGN";

        message.textContent = "";

        convertCurrency();

    } catch (error) {
        message.textContent = "Unable to load currencies. Check your connection.";
    }
}

// 3. CONVERT CURRENCY
async function convertCurrency() {
    const amount = Number(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    message.textContent = "";
    result.textContent = "Converting...";
    rateDisplay.textContent = "";

    if (!Number.isFinite(amount) || amount < 0) {
        result.textContent = "";
        message.textContent = "Enter a valid amount.";
        return;
    }

    if (!from || !to) {
        result.textContent = "";
        message.textContent = "Please select both currencies.";
        return;
    }

    if (from === to) {
        result.textContent = amount.toLocaleString() + " " + to;
        rateDisplay.textContent = `1 ${from} = 1 ${to}`;
        return;
    }

    try {
        const response = await fetch(
            `${API}/rate/${from}/${to}`
        );

        if (!response.ok) {
            throw new Error("Rate unavailable");
        }

        const data = await response.json();

        const converted = amount * data.rate;

        result.textContent =
            converted.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " " + to;

        rateDisplay.textContent =
            `1 ${from} = ${data.rate} ${to} (Rate date: ${data.date})`;

    } catch (error) {
        result.textContent = "Conversion failed";
        message.textContent =
            "Unable to get exchange rates. Please try again.";
    }
}

// 4. BUTTON
convertBtn.addEventListener("click", convertCurrency);

// 5. AUTOMATIC CONVERSION
amountInput.addEventListener("input", convertCurrency);
fromCurrency.addEventListener("change", convertCurrency);
toCurrency.addEventListener("change", convertCurrency);

// 6. SWAP CURRENCIES
swapBtn.addEventListener("click", () => {
    const temporary = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = temporary;

    convertCurrency();
});

// 7. INITIALIZE
loadCurrencies();