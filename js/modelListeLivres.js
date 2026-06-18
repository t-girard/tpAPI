import { Livre } from "./modelLivre.js";

export class ListeLivres {
  /**
   * Champ de recherche associé a la liste.
   * @type {string}
   */
  #recherche;

  /**
   * Liste de livres (class Livre) associés a la recherche
   * @type {Object}
   */
  #livres

  /**
   * Constructeur de la classe ListeLivres
   *
   */
  constructor(){
    this.#recherche = "";
    this.#livres = [];
  }

  /**
   * Retourne le contenu du champ de recherche actuel.
   * @returns {string}
   */
  getRecherche() {
    return this.#recherche;
  }

  /**
   * Retourne la liste des livres de la recherche.
   * @returns {object}
   */
  getLivres() {
    return this.#livres;
  }

  /**
   * Vérifie via l'API Books si le livre possède tous les sujets sélectionnés
   */
  async possedeTousLesSujets(livre, sujetsVoulus) {
    if (sujetsVoulus.length === 0) return true;

    try {
      // Requête sur l'API Books pour obtenir les détails (dont les sujets)
      let reponse = await fetch(`https://openlibrary.org${livre.getKey()}.json`);
      let details = await reponse.json();
      
      let sujetsDuLivre = details.subjects || [];
      
      // On vérifie que chaque sujet sélectionné est présent dans le livre
      for (let i = 0; i < sujetsVoulus.length; i++) {
        let trouve = false;
        let voulu = sujetsVoulus[i].toLowerCase();

        for (let j = 0; j < sujetsDuLivre.length && !trouve; j++) {
          if (sujetsDuLivre[j].toLowerCase() === voulu) {
            trouve = true;
          }
        }
        if (!trouve) return false; 
      }
      return true;
    } catch (e) {
      console.error("Erreur lors de la vérification des sujets", e);
      return false;
    }
  }

  async actualise(champRecherche, sujetsSelectionnes) {
    this.#recherche = champRecherche;
    this.#livres = [];

    //On lance une recherche (avec maximum 30 résultats pour éviter que ça prenne trop de temps)
    let search = this.#recherche.replace(/ /g, "+");
    let url = `https://openlibrary.org/search.json?title=${search}&fields=title,author_name,first_publish_year,cover_edition_key,key&limit=30`;
    
    let reponse = await fetch(url);
    let data = await reponse.json();

    //Si au moins un livre est trouvé
    if (data.docs) {
      //Tant qu'il reste des livres et que l'on a pas sélectionné 10 livres
      for (let i = 0; i < data.docs.length && this.#livres.length < 10; i++) {
        let doc = data.docs[i];
        let nouveauLivre = new Livre(
          doc.title,
          doc.author_name ? doc.author_name[0] : "Auteur inconnu",
          doc.first_publish_year,
          doc.cover_edition_key || null,
          doc.key
        );

        //Filtrage par rapport aux badges actifs
        let estValide = await this.possedeTousLesSujets(nouveauLivre, sujetsSelectionnes);
        
        if (estValide) {
          this.#livres.push(nouveauLivre);
        }
      }
    }
    return this.#livres;
  }
}
