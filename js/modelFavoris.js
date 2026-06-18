import { Livre } from './modelLivre.js';

export class Favoris {
  /** @type {string} */
  #nom;

  /**
   * @param {string} nom
   */
  constructor(nom) {
    this.#nom = nom;
  }

  /**
   * Récupère les favoris et les transforme en instances de Livre
   * @returns {Livre[]}
   */
  retrieveStateFromClient() {
    try {
      const json = localStorage.getItem(this.#nom);
      if (!json) return [];
      
      const rawData = JSON.parse(json);
      
      // On transforme les données brutes en vrais objets "Livre"
      return rawData.map(item => new Livre(
        item.titre, 
        item.auteurs, 
        item.anneePublication, 
        item.coverId
      ));
    } catch (e) {
      console.error("Erreur de lecture des favoris", e);
      return [];
    }
  }

  /**
   * Sauvegarde les livres. 
   */
  saveStateToClient(listeLivres) {
    //extrait les données brutes pour le stockage
    const dataToSave = listeLivres.map(livre => ({
      titre: livre.getTitre(),
      auteurs: livre.getAuteurs(),
      anneePublication: livre.getAnneePublication(),
      coverId: livre.getCover().split('/').pop().split('-')[0] // Extraction sommaire
    }));

    localStorage.setItem(this.#nom, JSON.stringify(dataToSave));
  }

/**
   * Vérifie si un livre existe en comparant Titre ET Auteurs
   */
  exists(livre) {
    const liste = this.retrieveStateFromClient();
    return liste.some(l => 
      l.getTitre() === livre.getTitre() && 
      l.getAuteurs() === livre.getAuteurs()
    );
  }

  /**
   * Ajoute un favori seulement si le couple Titre+Auteur est unique
   */
  addFavori(livre) {
    if (!this.exists(livre)) {
      const liste = this.retrieveStateFromClient();
      liste.push(livre);
      this.saveStateToClient(liste);
    }
  }

  /**
   * Supprime un favori en filtrant par Titre ET Auteur
   */
  removeFavori(livre) {
    const liste = this.retrieveStateFromClient();
    let index = -1;

    for (let i = 0; i < liste.length; i++) {
      // Comparaison stricte sur les deux critères
      if (liste[i].getTitre() === livre.getTitre() && 
          liste[i].getAuteurs() === livre.getAuteurs()) {
        index = i;
        break;
      }
    }

    if (index !== -1) {
      liste.splice(index, 1);
      this.saveStateToClient(liste);
    }
  }
}