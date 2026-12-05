// ----- Card Data -----
const SUITS = ["Hearts", "Diamonds", "Clubs", "Spades"];
const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const RANK_VALUES = {"2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, "10": 10, "J": 11, "Q": 12, "K": 13, "A": 14,};

function buildDeck() {
    const deck = [];
    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({rank: rank, suit: suit});
        }
    }
    return deck;
}

// Fisher-Yates shuffle
function shuffle(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function cardImage(card) {
    return `assets/cards/card${card.suit}${card.rank}.png`;
}

// ----- Game State -----
const state = {
    deck: shuffle(buildDeck()),
    grid: Array(25).fill(null),
};

// ----- Drawing -----
function showNextCard() {
    const card = state.deck[0];
    const img = document.querySelector("#next-card img");
    img.src = cardImage(card);
    img.alt = `Next card: ${card.rank} of ${card.suit}`;
}

function showResults() {
    const scored = scoreGrid(state.grid);
    document.querySelector("#score").textContent = `Score ${scored.total} / 40`;

    let html = "";
    scored.results.forEach((r, i) => {
        const label = i < 5 ? `Row ${i + 1}` : `Col ${i - 4}`;
        const hand = r.points > 0 ? r.hand : "—";
        html += `<div>${label}: ${hand} <b>+${r.points}</b></div>`;
    });
    document.querySelector("#results").innerHTML = html;

    const again = document.querySelector("#again-btn");
    again.hidden = false;
    again.addEventListener("click", () => location.reload());
}

// ----- Scoring -----
const HAND_POINTS = {
    "Royal Flush": 100,
    "Straight Flush": 75,
    "Four of a Kind": 50,
    "Full House": 25,
    "Flush": 20,
    "Straight": 15,
    "Three of a Kind": 10,
    "Two Pair": 5,
    "Pair": 2,
    "Nothing": 0,
}

function getLines(grid) {
    const lines = [];
    
    for (let r = 0; r < 5; r++) {
        const row = [];
        for (let c = 0; c < 5; c++) {
            row.push(grid[r * 5 + c]);
        }
        lines.push(row);
    }

    for (let c = 0; c < 5; c++) {
        const col = [];
        for (let r = 0; r < 5; r++) {
            col.push(grid[r * 5 + c]);
        }
        lines.push(col);
    }

    return lines;
}

function evaluateHand(cards) {
    const counts = {};
    for (const card of cards) {
        counts[card.rank] = (counts[card.rank] || 0) + 1;
    }

    const groups = Object.values(counts).sort((a, b) => b - a);

    if (groups[0] === 4) return "Four of a Kind";
    if (groups[0] === 3 && groups[1] === 2) return "Full House";
    if (groups[0] === 3) return "Three of a Kind";
    if (groups[0] === 2 && groups[1] === 2) return "Two Pair";
    if (groups[0] === 2) return "Pair";

    const isFlush = cards.every(card => card.suit === cards[0].suit);

    const values = cards.map(card => RANK_VALUES[card.rank]).sort((a, b) => a - b);
    let isStraight = values[4] - values[0] === 4;
    if (values.join() === "2,3,4,5,14") isStraight = true;

    if (isStraight && isFlush && values[0] === 10) return "Royal Flush";
    if (isStraight && isFlush) return "Straight Flush";
    if (isFlush) return "Flush";
    if (isStraight) return "Straight";

    return "Nothing";
}

function scoreGrid(grid) {
    const results = getLines(grid).map(line => {
        const hand = evaluateHand(line);
        return { hand: hand, points: HAND_POINTS[hand] };
    });

    let total = 0;
    for (const r of results) {
        total += r.points;
    }

    return { results: results, total: total };
}

// Testing Helper
function makeHand(text) {
    const SUIT_CODES = { H: "Hearts", D: "Diamonds", C: "Clubs", S: "Spades" };
    return text.split(" ").map(code => ({
        rank: code.slice(0, -1),
        suit: SUIT_CODES[code.slice(-1)],
    }))
}

// ----- Placing cards -----
const slots = document.querySelectorAll(".slot");

function drawSlot(index) {
    const card = state.grid[index];
    slots[index].innerHTML = `<img src="${cardImage(card)}" alt="${card.rank} of ${card.suit}">`;
    slots[index].classList.add("filled");
}

function placeCard(index) {
    if (state.grid[index] !== null) return;

    const card = state.deck.shift();
    state.grid[index] = card;
    drawSlot(index);

    const gridFull = state.grid.every(c => c !== null);
    if (gridFull) {
        document.querySelector("#next-card img").computedStyleMap.visibility = "hidden";
        showResults();
    } else {
        showNextCard();
    }
}

slots.forEach((slots, index) => {
    slots.addEventListener("click", () => placeCard(index));
})

showNextCard();
console.log(state);