import { ListeLivres } from './modelListeLivres.js';
import { view } from './view.js';
import { Favoris } from './modelFavoris.js';
import { ModelSubjects } from './modelSubjects.js';

let livres = new ListeLivres();
const listeFavoris = new Favoris("livres_favoris");
const modelSubjects = new ModelSubjects();

initialiseFavoris();
actualiseInterfaceFavoris();
initialiserMenuSujets();

view.title.addEventListener("click", () => location.reload(true));

view.rechercheBtn.addEventListener("click", () => {
    if(view.searchBar.value !== null && view.searchBar.value.trim() !== ""){
        recherche()
    }
});

function initialiserMenuSujets() {
    const menuSujets = document.createElement('ul');
    menuSujets.id = "menu-sujets";
    menuSujets.style.display = "none";
    view.blocRecherche.appendChild(menuSujets);

    modelSubjects.getStaticSubjects().forEach(nom => {
        const li = document.createElement('li');
        li.textContent = nom;
        li.classList.add('item-sujet');
        li.addEventListener('click', () => {
            menuSujets.style.display = "none";
            afficherBadgeSujet(nom);
        });
        menuSujets.appendChild(li);
    });

    const btnFiltre = document.querySelector('#btn-filtrer-recherche');
    btnFiltre.addEventListener("click", (e) => {
        e.stopPropagation();
        menuSujets.style.display = (menuSujets.style.display === "none") ? "block" : "none";
    });

    document.addEventListener("click", () => menuSujets.style.display = "none");
}

function afficherBadgeSujet(nomSujet) {
    let conteneur = document.querySelector('#conteneur-badges');

    const existants = conteneur.querySelectorAll('.badge-sujet-actif span');
    let estPresent = false;

    if(existants !== null){
        existants.forEach(s => { if(s.textContent === "Sujet : " + nomSujet) estPresent = true; });
    }
    
    if (!estPresent) {
        const div = document.createElement("div");
        div.classList.add("badge-sujet-actif");
        const texte = document.createElement("span");
        texte.textContent = "Sujet : " + nomSujet;
        const img = document.createElement("img");
        img.src = "images/croix.svg";
        img.classList.add("supprFavori");
        img.addEventListener("click", () => div.remove());

        div.append(texte, img);
        conteneur.appendChild(div);
    }
}

/**
 * Initialise les favoris
 */
function initialiseFavoris() {
    const boutonsFavoris = view.recFavoris;

    boutonsFavoris.forEach(bouton => {
        bouton.addEventListener("click", async function(){
            view.searchBar.value = bouton.textContent;
            recherche();
        });
    });
}

/**
 * Met à jour la liste des favoris enregistrés
 */
function actualiseInterfaceFavoris() {
    const listeUl = document.querySelector('#section-favoris:last-child ul');
    const messageVide = document.querySelector('#section-favoris:last-child .info-vide');
    
    const favorisSauvegardes = listeFavoris.retrieveStateFromClient();
    listeUl.innerHTML = "";

    if (favorisSauvegardes.length === 0) {
        messageVide.style.display = "block";
    } else {
        messageVide.style.display = "none";
        
        favorisSauvegardes.forEach(livre => {
            const li = document.createElement("li");
            
            const span = document.createElement("span");
            span.classList.add("recFavori");
            span.textContent = livre.getTitre();
            span.title = "Cliquer pour afficher ce livre";
            
            span.addEventListener("click", () => {
                afficheLivre(livre);
            });

            const imgSuppr = document.createElement("img");
            imgSuppr.src = "images/croix.svg";
            imgSuppr.classList.add("supprFavori");
            
            imgSuppr.addEventListener("click", (e) => {
                e.stopPropagation();
                listeFavoris.removeFavori(livre);
                actualiseInterfaceFavoris();
                recherche();
            });

            li.append(span, imgSuppr);
            listeUl.append(li);
        });
    }
}

/**
 * Affiche un seul livre spécifique dans la zone de résultats
 */
function afficheLivre(livre) {
    view.blocResultats.innerHTML = "";
    
    const divLivre = document.createElement("div");
    divLivre.classList.add("resultat");

    const img = document.createElement("img");
    img.src = livre.getCover();
    img.alt = livre.getTitre();
    img.width = 100;

    const ul = document.createElement("ul");
    const li1 = document.createElement("li");
    const h1 = document.createElement("h1");
    h1.textContent = livre.getTitre();
    li1.append(h1);

    const li2 = document.createElement("li");
    const p = document.createElement("p");
    p.textContent = livre.getAuteurs();
    li2.append(p);

    const li3 = document.createElement("li");
    const p2 = document.createElement("p");
    p2.textContent = livre.getAnneePublication();
    li3.append(p2);

    ul.append(li1, li2, li3);

    const img2 = document.createElement("img");
    img2.src = "images/etoile-pleine.svg";
    img2.className = "etoileLivre";

    img2.addEventListener("click", () => {
        listeFavoris.removeFavori(livre);
        actualiseInterfaceFavoris();
        view.blocResultats.innerHTML = ""; 
    });

    divLivre.append(img, ul, img2);
    view.blocResultats.append(divLivre);
}

async function recherche() {
    view.blocResultats.innerHTML = "";
    view.loader.style.display = "block";
    view.rechercheBtn.disabled = true;

    let filtres = [];
    document.querySelectorAll('.badge-sujet-actif span').forEach(b => {
        filtres.push(b.textContent.replace("Sujet : ", ""));
    });

    let resultats = await livres.actualise(view.searchBar.value || "", filtres);
    
    view.loader.style.display = "none";
    view.rechercheBtn.disabled = false;

    if (resultats && resultats.length > 0) {
        resultats.forEach(livre => {
            const div = document.createElement("div");
            div.classList.add("resultat");
            div.innerHTML = `
                <img src="${livre.getCover()}" width="100">
                <ul>
                    <li><h1>${livre.getTitre()}</h1></li>
                    <li><p>${livre.getAuteurs()}</p></li>
                    <li><p>${livre.getAnneePublication()}</p></li>
                </ul>
            `;
            const etoile = document.createElement("img");
            etoile.classList.add("etoileLivre");
            etoile.src = listeFavoris.exists(livre) ? "images/etoile-pleine.svg" : "images/etoile-vide.svg";
            etoile.addEventListener("click", () => {
                if (listeFavoris.exists(livre)) {
                    listeFavoris.removeFavori(livre);
                    etoile.src = "images/etoile-vide.svg";
                } else {
                    listeFavoris.addFavori(livre);
                    etoile.src = "images/etoile-pleine.svg";
                }
                actualiseInterfaceFavoris();
            });
            div.appendChild(etoile);
            view.blocResultats.append(div);
        });
    } else {
        view.blocResultats.innerHTML = "<p class='info-vide'>(Aucun livre ne correspond à la recherche)</p>";
    }
}