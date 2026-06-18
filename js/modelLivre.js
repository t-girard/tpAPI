/**
 * Classe Livre.
 * (Modèle représentant un livre)
 */
export class Livre {
  /**
   * Titre du livre.
   * @type {string}
   */
  #titre;

  /**
   * Liste des auteurs.
   * @type {object}
   */
  #auteurs;

  /**
   * Premiere année de publication du livre.
   * @type {string}
   */
  #anneePublication;

  /**
   * Id de la couverture du livre.
   * @type {string}
   */
  #coverId;

  /**
   * "clé" au format : /works/idLivre
   * @type {string}
   */
  #key;

  /**
   * Constructeur
   * @param {string} titre
   * @param {object} auteurs
   * @param {string} anneePublication
   * @param {string} coverId
   * @param {string} key
   */
  constructor(titre, auteurs, anneePublication, coverId, key){
    this.#titre = titre;
    this.#auteurs = auteurs;
    this.#anneePublication = anneePublication;
    this.#coverId = coverId;
    this.#key = key;
  }

  /**
   * Retourne le titre du livre.
   * @returns {string}
   */
  getTitre(){
    return this.#titre;
  }

  /**
   * Retourne la liste des auteurs.
   * @returns {object}
   */
  getAuteurs(){
    return this.#auteurs;
  }

  /**
   * Retourne la date de publication.
   * @returns {string}
   */
  getAnneePublication(){
    return this.#anneePublication;
  }

  /**
   * Retourne la clé au format : /works/idLivre
   * @returns {string}
   */
  getKey() { 
    return this.#key; 
  }

  /**
   * Retourne le lien de la couverture du livre.
   * @returns {string}
   */
  getCover(){
    if (this.#coverId){
        return `https://covers.openlibrary.org/b/olid/${this.#coverId}-M.jpg`;
    }
    return "images/default_cover.png";
  }
}