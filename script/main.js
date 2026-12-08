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
  } else if (ordiPoints >= POINTS_TO_WIN) {
    roundEnd.innerText = "L'ordinateur a gagné la manche !";
    STAT_O.innerText = ++ordiStat;
    roundOver = true;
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
