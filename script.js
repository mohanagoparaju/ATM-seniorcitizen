const userAccounts = {}; // Stores dynamic user data: userAccounts["PIN"] = {balance: X, history: []}

let currentUser = null;
let currentLang = 'en';
let inputString = "";
const synth = window.speechSynthesis;

const translations = {
    en: {
        welcome: "WELCOME!", enterPin: "ENTER PIN", selectOption: "SELECT OPTION",
        withdraw: "WITHDRAW CASH", balance: "CHECK BALANCE", activity: "VIEW ACTIVITY",
        exit: "EXIT", yourMoney: "YOUR MONEY", back: "GO BACK", howMuch: "HOW MUCH?",
        success: "SUCCESS", collect: "PLEASE COLLECT YOUR MONEY", 
        insufficient: "Insufficient Balance", pinError: "Enter 4 digits", invalidPin: "Invalid PIN",
        voiceWelcome: "Which language do you want?", voicePin: "Please enter your pin",
        voiceMenu: "Select an option", voiceCollect: "Success. Please collect your money."
    },
    hi: {
        welcome: "स्वागत है!", enterPin: "पिन दर्ज करें", selectOption: "विकल्प चुनें",
        withdraw: "नकद निकासी", balance: "बैलेंस देखें", activity: "लेनदेन का इतिहास",
        exit: "बाहर निकलें", yourMoney: "आपका पैसा", back: "पीछे जाएं", howMuch: "कितनी राशि?",
        success: "सफल", collect: "कृपया अपना पैसा लें", 
        insufficient: "अपर्याप्त राशि", pinError: "4 अंक दर्ज करें", invalidPin: "गलत पिन",
        voiceWelcome: "आप कौन सी भाषा चाहते हैं?", voicePin: "कृपया अपना पिन दर्ज करें",
        voiceMenu: "एक विकल्प चुनें", voiceCollect: "सफल। कृपया अपना पैसा लें।"
    },
    te: {
        welcome: "స్వాగతం!", enterPin: "పిన్ నమోదు చేయండి", selectOption: "ఎంపికను ఎంచుకోండి",
        withdraw: "నగదు విత్ డ్రా", balance: "బ్యాలెన్స్ తనిఖీ", activity: "చరిత్ర",
        exit: "నిష్క్రమించు", yourMoney: "మీ డబ్బు", back: "వెనక్కి వెళ్ళండి", howMuch: "ఎంత నగదు?",
        success: "విజయం", collect: "దయచేసి మీ డబ్బు తీసుకోండి", 
        insufficient: "తగినంత డబ్బు లేదు", pinError: "4 అంకెలు నమోదు చేయండి", invalidPin: "తప్పుడు పిన్",
        voiceWelcome: "మీకు ఏ భాష కావాలి?", voicePin: "దయచేసి మీ పిన్ నమోదు చేయండి",
        voiceMenu: "ఒక ఎంపికను ఎంచుకోండి", voiceCollect: "విజయం. దయచేసి మీ డబ్బు తీసుకోండి."
    }
};

function setLanguage(lang) {
    currentLang = lang;
    document.getElementById('txt-welcome').innerText = translations[lang].welcome;
    document.getElementById('txt-enter-pin').innerText = translations[lang].enterPin;
    document.getElementById('txt-select-option').innerText = translations[lang].selectOption;
    document.getElementById('btn-withdraw').innerText = translations[lang].withdraw;
    document.getElementById('btn-balance').innerText = translations[lang].balance;
    document.getElementById('btn-activity').innerText = translations[lang].activity;
    document.getElementById('btn-exit').innerText = translations[lang].exit;
    document.getElementById('txt-your-money').innerText = translations[lang].yourMoney;
    document.getElementById('btn-back-1').innerText = translations[lang].back;
    document.getElementById('btn-back-2').innerText = translations[lang].back;
    document.getElementById('txt-recent-activity').innerText = translations[lang].activity;
    document.getElementById('txt-how-much').innerText = translations[lang].howMuch;
    document.getElementById('txt-success').innerText = translations[lang].success;
    document.getElementById('txt-collect-msg').innerHTML = translations[lang].collect.replace(" ", "<br>");
    document.getElementById('btn-check-final').innerText = translations[lang].balance;
    document.getElementById('btn-exit-final').innerText = translations[lang].exit;

    navigateTo('screen-pin', translations[lang].voicePin);
}

function navigateTo(screenId, voiceMessage) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    inputString = ""; 
    if (voiceMessage) speak(voiceMessage);
    
    if (screenId === 'screen-pin') {
        document.getElementById('pin-display').value = "";
        renderKeypad('pin-display', 'pin-error', validatePin, 'pin-keypad');
    }
    if (screenId === 'screen-withdraw') {
        document.getElementById('withdraw-display').value = "₹ 0";
        document.getElementById('withdraw-error').innerText = "";
        renderKeypad('withdraw-display', 'withdraw-error', processWithdrawal, 'withdraw-keypad');
    }
}

function validatePin(pin) {
    if (pin.length === 4) {
        if (!userAccounts[pin]) userAccounts[pin] = { balance: 10000, history: [] };
        currentUser = userAccounts[pin];
        navigateTo('screen-menu', translations[currentLang].voiceMenu);
    } else {
        document.getElementById('pin-error').innerText = translations[currentLang].pinError;
        speak(translations[currentLang].pinError);
    }
}

function processWithdrawal(amtStr) {
    const amt = Number(amtStr);
    if (amt > 0 && amt <= currentUser.balance) {
        currentUser.balance -= amt;
        currentUser.history.unshift({ amount: amt, time: new Date().toLocaleTimeString() });
        navigateTo('screen-collect', translations[currentLang].voiceCollect);
    } else {
        document.getElementById('withdraw-error').innerText = translations[currentLang].insufficient;
        speak(translations[currentLang].insufficient);
    }
}

function showBalance() {
    document.getElementById('balance-display').innerText = `₹${currentUser.balance.toLocaleString()}`;
    navigateTo('screen-balance', "");
}

function showHistory() {
    const list = document.getElementById('history-list');
    list.innerHTML = currentUser.history.length ? "" : `<div style='color:white; font-size:2rem; text-align:center; padding:40px;'>Empty</div>`;
    currentUser.history.forEach(t => {
        list.innerHTML += `<div class='history-item'><span>${t.time}</span><span style="color:#ff4d4d">- ₹${t.amount}</span></div>`;
    });
    navigateTo('screen-history', "");
}

function renderKeypad(displayId, errorId, confirmAction, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    const keys = ['1','2','3','4','5','6','7','8','9','CLR','0','OK'];
    keys.forEach(key => {
        const btn = document.createElement('button');
        btn.className = 'key';
        btn.innerText = key;
        btn.onclick = () => {
            if(key === 'CLR') inputString = "";
            else if(key === 'OK') confirmAction(inputString);
            else if(inputString.length < 6) inputString += key;
            document.getElementById(displayId).value = (displayId === 'withdraw-display') ? "₹ " + (inputString || "0") : inputString;
        };
        container.appendChild(btn);
    });
}

function logout() {
    currentUser = null;
    navigateTo('screen-welcome', "Welcome");
}

function speak(text) {
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    let selectedVoice = null;

    if (currentLang === 'te') selectedVoice = voices.find(v => v.lang.includes('te-IN'));
    else if (currentLang === 'hi') selectedVoice = voices.find(v => v.lang.includes('hi-IN'));

    if (selectedVoice) utter.voice = selectedVoice;
    utter.lang = (currentLang === 'te') ? 'te-IN' : (currentLang === 'hi' ? 'hi-IN' : 'en-US');
    utter.rate = 0.8;
    synth.speak(utter);
}

window.speechSynthesis.onvoiceschanged = () => synth.getVoices();

function getHelp() {
    const msg = (currentLang === 'te') ? "దయచేసి వేచి ఉండండి" : (currentLang === 'hi' ? "कृपया प्रतीक्षा करें" : "Please wait.");
    speak(msg);
}