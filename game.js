// ----- Card Data -----
const SUITS = ["Hearts", "Diamonds", "Clubs", "Spades"];
const RANKS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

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
        console.log("Grid full!")
    } else {
        showNextCard();
    }
}

slots.forEach((slots, index) => {
    slots.addEventListener("click", () => placeCard(index));
})

showNextCard();
console.log(state);