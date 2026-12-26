const state = {
  balance: 168770,
  balanceHidden: true,
  phoneDigits: "",
  recipientName: "",
  amountStr: "",
  lastCalc: null,
  recents: []
};

function go(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add("active");
    target.scrollTop = 0;
  }

  const isHome = screenId === "screen-home";
  const scan = document.getElementById("floating-scan");
  const pin = document.getElementById("floating-pin");
  const nav = document.querySelector(".bottom-nav");
  if (scan) scan.style.display = isHome ? "block" : "none";
  if (pin) pin.style.display = isHome ? "grid" : "none";
  if (nav) nav.style.display = isHome ? "grid" : "none";

  if (isHome) {
    renderBalances();
  }
}

function renderBalances() {
  const mainEl = document.getElementById("main-balance");
  const rewardEl = document.getElementById("reward-val");
  const cfmBal = document.getElementById("cfm-bal");

  if (mainEl) {
    mainEl.textContent = state.balanceHidden ? "******" : state.balance.toFixed(2);
  }
  if (rewardEl) {
    rewardEl.textContent = state.balanceHidden ? "******" : "0.00";
  }
  if (cfmBal) {
    cfmBal.textContent = `(Available Balance:${state.balance.toFixed(2)}ETB)`;
  }
}

function toggleBalance() {
  state.balanceHidden = !state.balanceHidden;
  renderBalances();
}

function openSendMenu() {
  document.getElementById("menu-overlay")?.classList.add("open");
}

function closeSendMenu(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById("menu-overlay")?.classList.remove("open");
}

function openRecipientScreen() {
  closeSendMenu();
  state.phoneDigits = "";
  state.recipientName = "";
  const phoneEl = document.getElementById("phone-input");
  const nameEl = document.getElementById("recipient-name-input");
  if (phoneEl) phoneEl.value = "";
  if (nameEl) nameEl.value = "";
  renderRecents();
  updatePhoneBtn();
  go("screen-recipient");
  togglePhoneKeypad(true);
}

function togglePhoneKeypad(show) {
  const pad = document.getElementById("phone-keypad");
  if (pad) pad.style.display = show ? "grid" : "none";
}

function pressPhone(digit) {
  if (state.phoneDigits.length >= 9) return;
  state.phoneDigits += digit;
  syncPhoneInput();
}

function backspacePhone() {
  state.phoneDigits = state.phoneDigits.slice(0, -1);
  syncPhoneInput();
}

function clearPhone() {
  state.phoneDigits = "";
  syncPhoneInput();
}

function pastePhone() {
  state.phoneDigits = "917406816";
  syncPhoneInput();
}

function syncPhoneInput() {
  const el = document.getElementById("phone-input");
  if (el) el.value = state.phoneDigits;
  updatePhoneBtn();
}

function updatePhoneBtn() {
  const nameEl = document.getElementById("recipient-name-input");
  state.recipientName = (nameEl?.value || "").trim();
  const valid = state.phoneDigits.length === 9 && state.recipientName.length > 0;
  const btn = document.getElementById("btn-next-phone");
  if (btn) btn.classList.toggle("disabled", !valid);
}

function proceedToAmount() {
  updatePhoneBtn();
  if (state.phoneDigits.length !== 9 || !state.recipientName) return;

  const fullPhone = "251" + state.phoneDigits;
  document.getElementById("recipient-name-display").textContent = state.recipientName;
  document.getElementById("recipient-phone-display").textContent = fullPhone;
  document.getElementById("amt-avatar").textContent = state.recipientName.charAt(0).toUpperCase();

  state.amountStr = "";
  const noteEl = document.getElementById("note-input");
  if (noteEl) noteEl.value = "";
  syncAmountDisplay();
  go("screen-amount");
}

function pressAmt(ch) {
  if (ch === "." && state.amountStr.includes(".")) return;
  if (state.amountStr === "" && ch === ".") {
    state.amountStr = "0.";
  } else if (state.amountStr === "0" && ch !== ".") {
    state.amountStr = ch;
  } else {
    const parts = state.amountStr.split(".");
    if (parts[1] && parts[1].length >= 2) return;
    if (state.amountStr.length >= 10) return;
    state.amountStr += ch;
  }
  syncAmountDisplay();
}

function backspaceAmt() {
  state.amountStr = state.amountStr.slice(0, -1);
  syncAmountDisplay();
}

function clearAmt() {
  state.amountStr = "";  syncAmountDisplay();
}

function syncAmountDisplay() {
  const display = document.getElementById("amount-display");
  const okBtn = document.getElementById("btn-ok-amt");
  if (display) display.textContent = state.amountStr;
  const val = parseFloat(state.amountStr);
  const ready = !isNaN(val) && val > 0;
  if (okBtn) okBtn.classList.toggle("ready", ready);
}

function calculateServiceFee(amount) {
  if (amount <= 100) return 1.0;
  if (amount <= 500) return 2.0;
  if (amount <= 1500) return 4.0;
  if (amount <= 5000) return 6.0;
  return 8.0;
}


function openConfirmSheet() {
  const orig = parseFloat(state.amountStr);
  if (isNaN(orig) || orig <= 0) return;

  const fee = calculateServiceFee(orig);
  const total = Number((orig + fee).toFixed(2));
  state.lastCalc = { orig, fee, total };

  document.getElementById("cfm-name").textContent = state.recipientName;
  document.getElementById("cfm-total").innerHTML = `${total.toFixed(2)}<span>ETB</span>`;
  document.getElementById("cfm-orig").textContent = `${orig.toFixed(2)}ETB`;
  document.getElementById("cfm-fee").textContent = `${fee.toFixed(2)}ETB`;
  renderBalances();

  const errEl = document.getElementById("cfm-error");
  const sendBtn = document.getElementById("btn-send-confirm");
  const enough = total <= state.balance;

  if (errEl) {
    errEl.textContent = enough ? "" : "Insufficient balance for amount + service fee.";
  }
  if (sendBtn) {
    sendBtn.classList.toggle("disabled", !enough);
  }

  document.getElementById("confirm-overlay")?.classList.add("open");
}

function closeConfirm(event) {
  if (event && event.target !== event.currentTarget) return;
  document.getElementById("confirm-overlay")?.classList.remove("open");
}

function generateTxNumber() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "DLN";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function formatNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function completeTransfer() {
  if (!state.lastCalc) return;
  const { orig, fee, total } = state.lastCalc;
  if (total > state.balance) return;

  state.balance = Number((state.balance - total).toFixed(2));
  renderBalances();

  const fullPhone = "251" + state.phoneDigits;
  const txNumber = generateTxNumber();
  const txTime = formatNow();

  state.recents = [
    { name: state.recipientName, phone: state.phoneDigits },
    ...state.recents.filter((r) => r.phone !== state.phoneDigits)
  ].slice(0, 6);

  document.getElementById("rcpt-total").innerHTML = `-${total.toFixed(2)} <span>(ETB)</span>`;
  document.getElementById("rcpt-time").textContent = txTime;
  document.getElementById("rcpt-to").textContent = state.recipientName;
  document.getElementById("rcpt-tx").textContent = txNumber;
  document.getElementById("rcpt-fee").textContent = `-${fee.toFixed(2)} ETB`;

  closeConfirm();
  go("screen-receipt");
  console.log("Completed transfer:", { fullPhone, orig, fee, total, txNumber });
}

function renderRecents() {
  const list = document.getElementById("recent-list");
  if (!list) return;

  if (state.recents.length === 0) {
    list.className = "recent-empty-note";
    list.textContent = "No recent transfers yet.";
    return;
  }

  list.className = "";
  list.innerHTML = state.recents
    .map(
      (r) => `
      <div class="recent-row" onclick="selectRecent('${r.phone}', '${r.name.replace(/'/g, "\\'")}')">
        <div class="recent-left">
          <div class="recent-avatar">${r.name.charAt(0).toUpperCase()}</div>
          <div>
            <div style="font-weight:600;font-size:14px;">${r.name}</div>
            <div style="font-size:12px;color:var(--muted);">+251${r.phone}</div>
          </div>
        </div>
        <span style="color:var(--muted);font-size:18px;">›</span>
      </div>`
    )
    .join("");
}

function selectRecent(phone, name) {
  state.phoneDigits = phone;
  state.recipientName = name;
  const phoneEl = document.getElementById("phone-input");
  const nameEl = document.getElementById("recipient-name-input");
  if (phoneEl) phoneEl.value = phone;
  if (nameEl) nameEl.value = name;
  updatePhoneBtn();
}

function clearRecents() {
  state.recents = [];
  renderRecents();
}

renderBalances();
