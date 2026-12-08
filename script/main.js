// Pierre = 0, Papier = 1, Ciseaux = 2
const CHOICES = [
  { name: 'Pierre', plural: 'pierres', img: './img/rock.png' },
  { name: 'Papier', plural: 'papiers', img: './img/washing-hands.png' },
  { name: 'Ciseaux', plural: 'ciseaux', img: './img/scissors.png' },
];
const QUESTION_MARK = './img/question-mark.png';
const POINTS_TO_WIN = 3;
const ANIMATION_DURATION = 3000;
const ANIMATION_STEP = 70;
const START_MESSAGE = 'Cliquez sur une de vos images pour jouer';

const choiceButtons = document.querySelectorAll('.choice');
const actionButtons = document.querySelectorAll('.action');
const oHand = document.getElementById('oHand');
const resultat = document.getElementById('result');
const roundEnd = document.getElementById('roundEnd');
const hpoints = document.getElementById('hpoints');
const opoints = document.getElementById('opoints');
const STAT_H = document.getElementById('statH');
const STAT_O = document.getElementById('statO');

let humanPoints = 0;
let ordiPoints = 0;
let humanStat = 0;
let ordiStat = 0;
let roundOver = false;

// true si a bat b : chaque choix bat celui qui le précède (papier > pierre > ciseaux > papier)
const beats = (a, b) => (a - b + 3) % 3 === 1;

const setButtonsDisabled = (disabled) => {
  [...choiceButtons, ...actionButtons].forEach((button) => {
    button.disabled = disabled;
  });
};

const showComputerHand = (index) => {
  oHand.src = CHOICES[index].img;
  oHand.alt = `Réponse de l'ordinateur : ${CHOICES[index].name}`;
};

//! the game begins
const play = (humanChoice) => {
  // une nouvelle manche commence après la fin de la précédente
  if (roundOver) {
    refreshPoints();
  }
  roundEnd.innerText = '';
  resultat.innerText = "L'ordinateur choisit…";
  setButtonsDisabled(true);

  const computerChoice = Math.floor(Math.random() * 3);
  let currentIndex = 0;
  const drum = setInterval(() => {
    oHand.src = CHOICES[currentIndex].img;
    currentIndex = (currentIndex + 1) % CHOICES.length;
  }, ANIMATION_STEP);

  setTimeout(() => {
    clearInterval(drum);
    showComputerHand(computerChoice);
    result(humanChoice, computerChoice);
    setButtonsDisabled(false);
  }, ANIMATION_DURATION);
};

choiceButtons.forEach((button) => {
  button.addEventListener('click', () => play(Number(button.dataset.choice)));
});

// result
function result(humanChoice, computerChoice) {
  const human = CHOICES[humanChoice];
  const ordi = CHOICES[computerChoice];

  if (humanChoice === computerChoice) {
    resultat.innerText = `Les deux ${human.plural} sont ex aequo.`;
  } else if (beats(humanChoice, computerChoice)) {
    resultat.innerText = `${human.name} gagne contre ${ordi.name.toLowerCase()}.`;
    hpoints.innerText = ++humanPoints;
  } else {
    resultat.innerText = `${human.name} perd contre ${ordi.name.toLowerCase()}.`;
    opoints.innerText = ++ordiPoints;
  }

  //! resolution de la partie
  if (humanPoints >= POINTS_TO_WIN) {
    roundEnd.innerText = 'Vous avez gagné la manche !';
    STAT_H.innerText = ++humanStat;
    roundOver = true;
    launchConfetti();
  } else if (ordiPoints >= POINTS_TO_WIN) {
    roundEnd.innerText = "L'ordinateur a gagné la manche !";
    STAT_O.innerText = ++ordiStat;
    roundOver = true;
    launchRain();
  }
}

// functions :
function refreshPoints() {
  humanPoints = 0;
  hpoints.innerText = humanPoints;
  ordiPoints = 0;
  opoints.innerText = ordiPoints;
  roundOver = false;
}

function refreshStat() {
  humanStat = 0;
  STAT_H.innerText = humanStat;
  ordiStat = 0;
  STAT_O.innerText = ordiStat;
}

function resetBoard() {
  refreshPoints();
  oHand.src = QUESTION_MARK;
  oHand.alt = "Réponse de l'ordinateur : pas encore jouée";
  resultat.innerText = START_MESSAGE;
  roundEnd.innerText = '';
}

//! refresh
document.getElementById('rejouer').addEventListener('click', resetBoard);
//! erase
document.getElementById('effacer').addEventListener('click', () => {
  resetBoard();
  refreshStat();
});

//! animations de fin de manche
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const CONFETTI_COLORS = ['#F4CFDF', '#B6D8F2', '#5784BA', '#F7F6CF', '#9AC8EB', '#F2B134'];
const random = (min, max) => min + Math.random() * (max - min);

// crée un calque plein écran, le remplit et l'enlève après `duration` ms
function playOverlay(className, count, makePiece, duration) {
  const overlay = document.createElement('div');
  overlay.className = `overlay ${className}`;
  overlay.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    overlay.appendChild(makePiece());
  }
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), duration);
}

// victoire de l'humain : pluie de confettis colorés
function launchConfetti() {
  if (reducedMotion.matches) return;
  playOverlay('confetti', 150, () => {
    const piece = document.createElement('span');
    piece.style.left = `${random(0, 100)}vw`;
    piece.style.backgroundColor = CONFETTI_COLORS[Math.floor(random(0, CONFETTI_COLORS.length))];
    piece.style.width = `${random(6, 12)}px`;
    piece.style.height = `${random(10, 18)}px`;
    piece.style.setProperty('--drift', `${random(-25, 25)}vw`);
    piece.style.setProperty('--spin', `${random(360, 1440)}deg`);
    piece.style.animationDuration = `${random(2.2, 3.8)}s`;
    piece.style.animationDelay = `${random(0, 0.8)}s`;
    return piece;
  }, 5000);
}

// victoire de l'ordinateur : averse grise, écran assombri et vos mains qui tremblent
function launchRain() {
  if (reducedMotion.matches) return;
  playOverlay('rain', 90, () => {
    const drop = document.createElement('span');
    drop.style.left = `${random(-10, 100)}vw`;
    drop.style.height = `${random(40, 90)}px`;
    drop.style.animationDuration = `${random(0.5, 0.9)}s`;
    drop.style.animationDelay = `${random(0, 2)}s`;
    return drop;
  }, 3500);
  const human = document.getElementById('human');
  human.classList.remove('shake');
  void human.offsetWidth; // relance l'animation si elle a déjà joué
  human.classList.add('shake');
}
