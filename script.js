const namesInput = document.getElementById("names");
const nextRoundBtn = document.getElementById("nextRound");
const output = document.getElementById("output");
const roundTitle = document.getElementById("roundTitle");
const roundProgress = document.getElementById("roundProgress");
const participantsList = document.getElementById("participantsList");
const participantsContainer = document.getElementById("participantsContainer");
const toggleParticipantsBtn = document.getElementById("toggleParticipants");
const historyList = document.getElementById("historyList");
const historyContainer = document.getElementById("historyContainer");
const toggleHistoryBtn = document.getElementById("toggleHistory");
const clearParticipantsBtn = document.getElementById("clearParticipants");
const resetRoundsBtn = document.getElementById("resetRounds");

// Ladda tidigare data från localStorage
let participants = JSON.parse(localStorage.getItem("participants")) || [];
let pastPairs = new Set(JSON.parse(localStorage.getItem("pastPairs")) || []);
let round = Number(localStorage.getItem("round")) || 1;
let roundHistory = [];

try {
  const storedHistory = JSON.parse(localStorage.getItem("roundHistory"));
  if (Array.isArray(storedHistory)) {
    roundHistory = storedHistory;
  }
} catch (error) {
  roundHistory = [];
}

let participantsVisible = true;
let historyVisible = false;
let noMoreRounds = localStorage.getItem("noMoreRounds") === "true";

function pairKey(a, b) {
  return [a, b].sort((x, y) => (x > y ? 1 : -1)).join("-");
}

function calculateTotalPairs() {
  const count = participants.length;
  if (count < 2) return 0;
  return (count * (count - 1)) / 2;
}

function calculateTotalRounds() {
  const count = participants.length;
  if (count < 2 || count % 2 !== 0) return 0;
  const totalPairs = calculateTotalPairs();
  const pairsPerRound = count / 2;
  return Math.floor(totalPairs / pairsPerRound);
}

function completedRounds() {
  return Math.max(0, round - 1);
}

function hasPlayableParticipantCount() {
  return participants.length >= 2 && participants.length % 2 === 0;
}

function updateRoundProgress() {
  if (!roundProgress) return;
  const totalRounds = calculateTotalRounds();
  const played = Math.min(completedRounds(), totalRounds);
  roundProgress.textContent = `Rundor: ${played}/${totalRounds}`;
}

function updateNextRoundButton() {
  if (!nextRoundBtn) return;
  const playable = hasPlayableParticipantCount();
  let disabled = false;
  let title = "";

  if (!playable) {
    disabled = true;
    if (participants.length === 0) {
      title = "Lägg till minst två deltagare för att starta.";
    } else {
      title = "Du måste ha ett jämnt antal deltagare.";
    }
  } else if (noMoreRounds) {
    disabled = true;
    title = "Alla möjliga kombinationer har redan spelats.";
  }

  nextRoundBtn.disabled = disabled;
  nextRoundBtn.title = title;
}

function setNoMoreRounds(value) {
  noMoreRounds = Boolean(value);
  if (noMoreRounds) {
    localStorage.setItem("noMoreRounds", "true");
  } else {
    localStorage.removeItem("noMoreRounds");
  }
  updateNextRoundButton();
}

function checkCompletionState() {
  const totalPairs = calculateTotalPairs();
  if (totalPairs > 0 && pastPairs.size >= totalPairs && hasPlayableParticipantCount()) {
    setNoMoreRounds(true);
  } else {
    setNoMoreRounds(false);
  }
}

function findNextRound(names, usedPairs) {
  const count = names.length;
  if (count < 2 || count % 2 !== 0) return null;

  const taken = Array(count).fill(false);
  const pairs = [];

  function backtrack() {
    const firstFree = taken.findIndex(t => !t);
    if (firstFree === -1) {
      return true;
    }

    taken[firstFree] = true;
    for (let j = firstFree + 1; j < count; j++) {
      if (taken[j]) continue;
      const key = pairKey(names[firstFree], names[j]);
      if (usedPairs.has(key)) continue;

      taken[j] = true;
      pairs.push([names[firstFree], names[j]]);
      if (backtrack()) {
        return true;
      }
      pairs.pop();
      taken[j] = false;
    }

    taken[firstFree] = false;
    return false;
  }

  return backtrack() ? pairs : null;
}

function shufflePairs(pairs) {
  const shuffled = [...pairs];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function updateParticipantsVisibility({ forceVisible = false } = {}) {
  if (!participantsContainer || !toggleParticipantsBtn) return;

  if (forceVisible) {
    participantsVisible = true;
  }

  if (toggleParticipantsBtn.disabled) {
    toggleParticipantsBtn.textContent = "Inga sparade deltagare";
    participantsContainer.classList.remove("hidden");
    participantsVisible = true;
    return;
  }

  participantsContainer.classList.toggle("hidden", !participantsVisible);
  toggleParticipantsBtn.textContent = participantsVisible ? "Dölj sparade deltagare" : "Visa sparade deltagare";
}

function renderParticipantsList() {
  if (!participantsList) return;
  participantsList.innerHTML = "";

  if (participants.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Inga deltagare sparade ännu.";
    participantsList.appendChild(li);

    if (toggleParticipantsBtn) {
      toggleParticipantsBtn.disabled = true;
      toggleParticipantsBtn.textContent = "Inga sparade deltagare";
    }
    if (participantsContainer) {
      participantsContainer.classList.remove("hidden");
    }
    if (clearParticipantsBtn) {
      clearParticipantsBtn.classList.add("hidden");
    }
    participantsVisible = true;
    updateRoundProgress();
    checkCompletionState();
    return;
  }

  participants.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    participantsList.appendChild(li);
  });

  if (toggleParticipantsBtn) {
    toggleParticipantsBtn.disabled = false;
  }
  if (clearParticipantsBtn) {
    clearParticipantsBtn.classList.remove("hidden");
  }
  updateParticipantsVisibility();
  updateRoundProgress();
  checkCompletionState();
}

function updateHistoryVisibility() {
  if (!historyContainer || !toggleHistoryBtn || toggleHistoryBtn.disabled) return;
  historyContainer.classList.toggle("hidden", !historyVisible);
  toggleHistoryBtn.textContent = historyVisible ? "Dölj historik" : "Visa historik";
}

function renderHistory({ forceVisible = false } = {}) {
  if (!historyList) return;
  historyList.innerHTML = "";

  if (roundHistory.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Ingen historik ännu.";
    historyList.appendChild(li);

    if (toggleHistoryBtn) {
      toggleHistoryBtn.disabled = true;
      toggleHistoryBtn.textContent = "Ingen historik";
    }
    if (historyContainer) {
      historyContainer.classList.remove("hidden");
    }
    if (resetRoundsBtn) {
      resetRoundsBtn.classList.add("hidden");
    }
    historyVisible = true;
    return;
  }

  roundHistory
    .slice()
    .sort((a, b) => (b.round || 0) - (a.round || 0))
    .forEach(entry => {
      const roundNumber = entry.round || 0;
      const pairs = Array.isArray(entry.pairs) ? entry.pairs : [];

      const li = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `Runda ${roundNumber}`;
      li.appendChild(title);

      pairs.forEach(pair => {
        const [a, b] = pair;
        const pairLine = document.createElement("div");
        pairLine.textContent = `${a} + ${b}`;
        li.appendChild(pairLine);
      });

      historyList.appendChild(li);
    });

  if (toggleHistoryBtn) {
    toggleHistoryBtn.disabled = false;
  }
  if (resetRoundsBtn) {
    resetRoundsBtn.classList.remove("hidden");
  }
  if (forceVisible) {
    historyVisible = true;
  }
  updateHistoryVisibility();
}

renderParticipantsList();
renderHistory();
updateNextRoundButton();

// Spara namn
document.getElementById("saveNames").onclick = () => {
  const names = namesInput.value
    .split(/,|\n/)
    .map(n => n.trim())
    .filter(Boolean);

  if (names.length === 0) {
    alert("Ange minst ett namn.");
    return;
  }

  const existing = new Set(participants.map(name => name.toLowerCase()));
  const uniqueNewNames = [];
  names.forEach(name => {
    const lowerName = name.toLowerCase();
    if (!existing.has(lowerName)) {
      uniqueNewNames.push(name);
      existing.add(lowerName);
    }
  });

  if (uniqueNewNames.length === 0) {
    alert("Namnen finns redan i listan.");
    return;
  }

  participants = [...participants, ...uniqueNewNames];

  localStorage.setItem("participants", JSON.stringify(participants));
  renderParticipantsList();
  namesInput.value = "";
  alert("Deltagare sparade!");
};

if (toggleParticipantsBtn) {
  toggleParticipantsBtn.onclick = () => {
    if (toggleParticipantsBtn.disabled) return;
    participantsVisible = !participantsVisible;
    updateParticipantsVisibility();
  };
}

if (toggleHistoryBtn) {
  toggleHistoryBtn.onclick = () => {
    if (toggleHistoryBtn.disabled) return;
    historyVisible = !historyVisible;
    updateHistoryVisibility();
  };
}

if (clearParticipantsBtn) {
  clearParticipantsBtn.onclick = () => {
    if (!confirm("Ta bort alla deltagare?")) return;
    participants = [];
    pastPairs = new Set();
    round = 1;
    roundHistory = [];
    localStorage.removeItem("participants");
    localStorage.removeItem("pastPairs");
    localStorage.removeItem("round");
    localStorage.removeItem("roundHistory");
    localStorage.removeItem("noMoreRounds");
    namesInput.value = "";
    renderParticipantsList();
    historyVisible = false;
    renderHistory();
    output.innerHTML = "";
    roundTitle.textContent = "";
    updateRoundProgress();
    checkCompletionState();
  };
}

if (resetRoundsBtn) {
  resetRoundsBtn.onclick = () => {
    if (!confirm("Återställ alla rundor och historik?")) return;
    pastPairs = new Set();
    round = 1;
    roundHistory = [];
    localStorage.removeItem("pastPairs");
    localStorage.removeItem("round");
    localStorage.removeItem("roundHistory");
    output.innerHTML = "";
    roundTitle.textContent = "";
    historyVisible = false;
    renderHistory();
    updateRoundProgress();
    checkCompletionState();
  };
}

function nextRound() {
  if (!hasPlayableParticipantCount()) {
    if (participants.length === 0) {
      alert("Lägg till minst två deltagare för att starta.");
    } else {
      alert("Du måste ha ett jämnt antal deltagare.");
    }
    updateNextRoundButton();
    return;
  }

  const totalPairs = calculateTotalPairs();
  if (totalPairs > 0 && pastPairs.size >= totalPairs) {
    alert("Alla möjliga par har redan träffats!");
    setNoMoreRounds(true);
    return;
  }

  const pairs = findNextRound(participants, pastPairs);
  if (!pairs) {
    alert("Alla möjliga par har redan träffats!");
    setNoMoreRounds(true);
    return;
  }

  pairs.forEach(([a, b]) => pastPairs.add(pairKey(a, b)));
  localStorage.setItem("pastPairs", JSON.stringify([...pastPairs]));
  localStorage.setItem("round", round + 1);

  const displayPairs = shufflePairs(pairs);

  const roundEntry = {
    round,
    pairs: displayPairs.map(([a, b]) => [a, b])
  };
  roundHistory = [...roundHistory.filter(entry => entry.round !== round), roundEntry];
  roundHistory.sort((a, b) => (a.round || 0) - (b.round || 0));
  localStorage.setItem("roundHistory", JSON.stringify(roundHistory));
  renderHistory({ forceVisible: true });

  output.innerHTML = "";
  roundTitle.textContent = `Runda ${round}`;
  displayPairs.forEach(([a, b], i) => {
    const li = document.createElement("li");
    li.innerHTML = `<div class="pair"><span>${a} & ${b}</span><span class="board">Bord ${i + 1}</span></div>`;
    output.appendChild(li);
  });

  round++;
  updateRoundProgress();
  checkCompletionState();
}

if (nextRoundBtn) {
  nextRoundBtn.onclick = nextRound;
}

// Visa senaste runda vid omladdning (om data finns)
if (participants.length > 0 && round > 1) {
  roundTitle.textContent = `Runda ${round - 1}`;
}
