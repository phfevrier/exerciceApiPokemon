// ============================================================
//  POKÉDEX INTERACTIF — script.js
//  Utilise l'API PokéAPI : https://pokeapi.co
//  Pas de clé requise, entièrement gratuite
// ============================================================


// ── SÉLECTION DES ÉLÉMENTS DU DOM ──────────────────────────
// On récupère les 3 éléments HTML dont on aura besoin tout au long du script.
// getElementById() cible un élément par son attribut id="..."
const input        = document.getElementById('poke-input');   // le champ de texte
const btnRecherche = document.getElementById('btn-recherche'); // le bouton "Rechercher"
const resultat     = document.getElementById('resultat');      // la zone où on affiche la fiche


// ── DICTIONNAIRE FRANÇAIS → ANGLAIS ────────────────────────
// La PokéAPI ne connaît que les noms anglais (ex: "charizard").
// Cet objet permet de traduire automatiquement un nom français
// avant d'envoyer la requête à l'API.
// Utilisation : nomsFr['dracaufeu'] retourne 'charizard'
const nomsFr = {
  'bulbizarre':  'bulbasaur',
  'herbizarre':  'ivysaur',
  'florizarre':  'venusaur',
  'salamèche':   'charmander',
  'reptincel':   'charmeleon',
  'dracaufeu':   'charizard',
  'carapuce':    'squirtle',
  'carabaffe':   'wartortle',
  'tortank':     'blastoise',
  'pikachu':     'pikachu',
  'raichu':      'raichu',
  'ronflex':     'snorlax',
  'mewtwo':      'mewtwo',
  'mew':         'mew',
  'evoli':       'eevee',
  'aquali':      'vaporeon',
  'voltali':     'jolteon',
  'pyroli':      'flareon',
  'mentali':     'espeon',
  'noctali':     'umbreon',
  'phyllali':    'leafeon',
  'givrali':     'glaceon',
  'nymphali':    'sylveon',
  'magicarpe':   'magikarp',
  'léviator':    'gyarados',
  'dracolosse':  'dragonite',
  'minidraco':   'dratini',
  'lokhlass':    'lapras',
  'ditto':       'ditto',
  'ptéra':       'aerodactyl',
  'artikodin':   'articuno',
  'électhor':    'zapdos',
  'sulfura':     'moltres',
  'lugia':       'lugia',
  'ho-oh':       'ho-oh',
  'germignon':   'chikorita',
  'macronium':   'bayleef',
  'méganium':    'meganium',
  'hericendre':  'cyndaquil',
  'feurisson':   'quilava',
  'typhlosion':  'typhlosion',
  'kaiminus':    'totodile',
  'crocrodil':   'croconaw',
  'aligatueur':  'feraligatr',
  'amphinobi':   'greninja',
  'dialga':      'dialga',
  'palkia':      'palkia',
  'giratina':    'giratina',
  'arceus':      'arceus',
  'celebi':      'celebi',
};


// ── DICTIONNAIRE DES NOMS DE STATS EN FRANÇAIS ─────────────
// L'API renvoie les noms de stats en anglais ('hp', 'attack'...).
// Cet objet permet d'afficher des noms lisibles en français.
// Utilisation : nomsStat['hp'] retourne 'PV'
const nomsStat = {
  'hp':              'PV',
  'attack':          'Attaque',
  'defense':         'Défense',
  'special-attack':  'Attaque Spéciale',
  'special-defense': 'Défense Spéciale',
  'speed':           'Vitesse'
};


// ── DICTIONNAIRE DES COULEURS PAR TYPE ─────────────────────
// Associe chaque type Pokémon à une couleur hexadécimale.
// Ces couleurs sont utilisées pour l'en-tête de la fiche
// et pour les badges de types.
// Utilisation : couleurType['fire'] retourne '#E53935'
const couleurType = {
  fire:     '#E53935',
  grass:    '#43A047',
  water:    '#1E88E5',
  electric: '#F9A825',
  psychic:  '#8E24AA',
  ice:      '#00ACC1',
  dragon:   '#5E35B1',
  dark:     '#4E342E',
  fairy:    '#D81B60',
  normal:   '#757575',
  fighting: '#BF360C',
  flying:   '#1565C0',
  poison:   '#6A1B9A',
  ground:   '#6D4C41',
  rock:     '#546E7A',
  bug:      '#558B2F',
  ghost:    '#4527A0',
  steel:    '#37474F'
};


// ── FONCTION : COULEUR DE LA BARRE DE STAT ─────────────────
// Retourne une couleur différente selon la valeur de la stat.
// La valeur maximale théorique d'une stat est 255.
// Plus la stat est haute, plus la couleur est "chaude" (vert = excellent).
function couleurBarre(valeur) {
  if (valeur >= 100) {
    return '#4ADE80'; // vert — excellent
  } else if (valeur >= 70) {
    return '#F97316'; // orange — bon
  } else if (valeur >= 40) {
    return '#FACC15'; // jaune — moyen
  } else {
    return '#F87171'; // rouge — faible
  }
}


// ── FONCTION PRINCIPALE : APPEL À L'API ────────────────────
// Cette fonction est déclenchée à chaque recherche.
// Elle est déclarée avec "async" car elle contient des opérations
// asynchrones (fetch) qui prennent du temps à s'exécuter.
async function fetchPokemon(nom) {

  // On affiche un message de chargement pendant que la requête s'exécute
  resultat.innerHTML = '<p style="text-align:center;color:#6B7280;padding:2rem;">Chargement...</p>';

  // Si le nom tapé existe dans le dictionnaire français, on le traduit.
  // Sinon (nom anglais ou numéro), on l'utilise tel quel.
  // Ex: 'dracaufeu' → 'charizard' / '25' → '25' / 'pikachu' → 'pikachu'
  const nomRecherche = nomsFr[nom] || nom;

  // fetch() envoie une requête HTTP GET à l'URL de l'API.
  // "await" met la fonction en pause jusqu'à ce que la réponse arrive.
  const reponse = await fetch('https://pokeapi.co/api/v2/pokemon/' + nomRecherche);

  // reponse.ok vaut false si l'API retourne une erreur (ex: 404 Pokémon introuvable).
  // Dans ce cas on affiche un message d'erreur et on arrête la fonction avec "return".
  if (!reponse.ok) {
    resultat.innerHTML = '<p class="erreur">Pokémon introuvable. Essayez en anglais ou avec le numéro.</p>';
    return;
  }

  // reponse.json() lit le contenu de la réponse et le convertit en objet JavaScript.
  // "await" attend que cette conversion soit terminée avant de continuer.
  const data = await reponse.json();

  // On transmet l'objet data à la fonction qui va construire et afficher la fiche
  afficherPokemon(data);
}


// ── FONCTION D'AFFICHAGE DE LA FICHE ───────────────────────
// Reçoit l'objet "data" renvoyé par l'API et construit le HTML à injecter.
function afficherPokemon(data) {

  // Ici c'est l'affichage du numéro du Pokémon. On convertit d'abord son ID en String
  // padStart(3, '0') formate le numéro sur 3 chiffres : 6 → '006', 25 → '025'
  const numero = String(data.id).padStart(3, '0');

  // L'API renvoie la taille en décimètres → on divise par 10 pour avoir des mètres.
  // toFixed(1) arrondit à 1 décimale : 17 → '1.7'
  const taille = (data.height / 10).toFixed(1);

  // L'API renvoie le poids en hectogrammes → on divise par 10 pour avoir des kg.
  const poids = (data.weight / 10).toFixed(1);

  // Chemin imbriqué pour accéder à l'image officielle haute qualité
  const imgURL = data.sprites.other['official-artwork'].front_default;

  // On récupère le nom du premier type pour définir la couleur de fond de l'en-tête.
  // Si le type n'est pas dans le dictionnaire, on utilise un gris par défaut.
  const premierType = data.types[0].type.name;
  const couleurFond = couleurType[premierType] || '#374151';

  const nomsFrancais = Object.keys(nomsFr).find(function(cle) {
    return nomsFr[cle] === data.name;
  })

  const nomAffiche = nomsFrancais || data.name;


  // ── BOUCLE SUR LES TYPES ─────────────────────────────────
  // data.types est un tableau. Ex: [{slot:1, type:{name:'fire'}}, {slot:2, type:{name:'flying'}}]
  // On parcourt ce tableau avec forEach pour créer un badge HTML par type.
  let badgesHTML = '';
  data.types.forEach(function(element) {
    // element.type.name contient le nom du type ('fire', 'flying'...)
    const type    = element.type.name;
    const couleur = couleurType[type] || '#757575'; // gris par défaut si type inconnu
    badgesHTML += '<span class="badge" style="background:' + couleur + '">' + type + '</span>';
  });


  // ── BOUCLE SUR LES STATISTIQUES ──────────────────────────
  // data.stats est un tableau de 6 objets, un par stat.
  // Chaque objet a la forme : { base_stat: 78, stat: { name: 'hp' } }
  let statsHTML = '';
  data.stats.forEach(function(element) {

    // On traduit le nom anglais en français grâce au dictionnaire nomsStat.
    // Si le nom n'est pas dans le dictionnaire, on affiche le nom anglais tel quel.
    const nomFr  = nomsStat[element.stat.name] || element.stat.name;
    const valeur = element.base_stat;

    // On calcule le pourcentage pour la largeur de la barre (max théorique = 255)
    // Une stat Pokémon peut aller de 0 à 255 maximum. On veut transformer ça en pourcentage (0% à 100%) pour que la barre s'adapte visuellement.

    const pct     = Math.round(valeur / 255 * 100);

    // On choisit la couleur de la barre selon la valeur de la stat
    const couleur = couleurBarre(valeur);

    // On construit le HTML d'une ligne de stat avec sa barre de progression
    statsHTML += `
      <div class="stat-row">
        <span class="stat-name">${nomFr}</span>
        <span class="stat-val">${valeur}</span>
        <div class="bar-bg">
          <div class="bar-fill" style="width:${pct}%; background:${couleur}"></div>
        </div>
      </div>`;
  });


  // ── INJECTION DANS LE DOM ─────────────────────────────────
  // On assemble tous les morceaux HTML en un seul bloc
  // et on l'injecte dans le div#resultat via innerHTML.
  // Les template literals (backticks) permettent d'insérer
  // des variables directement dans la chaîne avec ${...}
  resultat.innerHTML = `
    <div class="fiche">

      <div class="fiche-entete" style="background: ${couleurFond}">
        <div class="poke-img-wrap">
          <img id="poke-img" src="${imgURL}" alt="${data.name}">
        </div>
        <div>
          <p class="poke-numero">#${numero}</p>
          <h2 class="poke-nom">${nomAffiche}</h2>
          <div class="types">${badgesHTML}</div>
        </div>
      </div>

      <div class="divider"></div>

      <div class="fiche-body">
        <div class="info-grid">
          <div class="info-box">
            <div class="info-label">Taille</div>
            <div class="info-val">${taille} m</div>
          </div>
          <div class="info-box">
            <div class="info-label">Poids</div>
            <div class="info-val">${poids} kg</div>
          </div>
          <div class="info-box">
            <div class="info-label">Exp.</div>
            <div class="info-val">${data.base_experience}</div>
          </div>
        </div>

        <div class="section-title">Statistiques de base</div>
        ${statsHTML}
      </div>

    </div>
  `;
}


// ── ÉVÉNEMENTS ───────────────────────────────────────────────

// Écouteur sur le bouton "Rechercher" :
// Au clic, on récupère la valeur du champ, on la nettoie (trim = supprime
// les espaces en début/fin, toLowerCase = met en minuscules),
// puis on appelle fetchPokemon() si le champ n'est pas vide.
btnRecherche.addEventListener('click', function() {
  const valeur = input.value.trim().toLowerCase();
  if (valeur !== '') {
    fetchPokemon(valeur);
    input.value = ''; // on vide le champ après la recherche
  }
});

// Écouteur sur le champ texte :
// Si l'utilisateur appuie sur la touche Entrée (e.key === 'Enter'),
// on déclenche la même action que le clic sur le bouton.
input.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    const valeur = input.value.trim().toLowerCase();
    if (valeur !== '') {
      fetchPokemon(valeur);
      input.value = '';
    }
  }
});


// ── INITIALISATION ───────────────────────────────────────────
// On affiche Pikachu dès le chargement de la page
// pour que l'interface ne soit pas vide au démarrage.
fetchPokemon('pikachu');