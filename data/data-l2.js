/* ============================================================
   data-l2.js — Comptabilité Générale II (2e année)
   Travaux d'inventaire — Référentiel SYSCOHADA révisé
   Contexte : République du Bénin (TVA 18 %, monnaie F CFA)
   ============================================================ */

window.LEVELS = window.LEVELS || {};

window.LEVELS.l2 = {
  id: "l2",
  short: "2e année",
  title: "Comptabilité Générale II",
  subtitle: "Les travaux d'inventaire",
  certSummary: "les travaux d'inventaire en SYSCOHADA révisé (organisation de fin d'exercice, amortissements, cessions d'immobilisations, variations de stocks, dépréciations, provisions pour risques et charges, régularisations et états financiers)",

  chapters: [
    /* -- Chapitre 1 ------------------------------------------ */
    {
      id: "l2-inventaire",
      title: "Principes et organisation des travaux de fin d'exercice",
      summary: "Inventaire physique et comptable, balance avant et après inventaire, spécialisation des exercices et convention de prudence.",
      key: true,
      minutes: 10,
      content: `<p class="lead">Tout au long de l'exercice comptable, l'entité enregistre au jour le jour ses opérations courantes (achats, ventes, règlements, salaires) sur la base de pièces justificatives. Toutefois, la comptabilité courante ne suffit pas à donner une image fidèle du patrimoine et du résultat à la clôture : les travaux d'inventaire, réalisés au 31 décembre, permettent d'ajuster et de contrôler l'ensemble des comptes avant l'établissement des états financiers annuels.</p>

<h3>1. Définition et cadre légal de l'inventaire</h3>
<p>Selon l'Acte uniforme OHADA relatif au droit comptable et à l'information financière (SYSCOHADA révisé, applicable depuis le 1er janvier 2018), toute entité doit procéder, au moins une fois par exercice (généralement le <strong>31 décembre</strong>), à un <strong>inventaire complet</strong> des éléments actifs et passifs de son patrimoine.</p>
<p>Les travaux de fin d'exercice poursuivent trois objectifs majeurs :</p>
<ul>
  <li><strong>Vérifier l'existence réelle</strong> des biens et des dettes inscrits en comptabilité (confrontation entre la réalité physique et les soldes comptables) ;</li>
  <li><strong>Évaluer chaque élément</strong> à sa valeur actuelle afin de constater les pertes de valeur (amortissements et dépréciations) et les risques latents (provisions) ;</li>
  <li><strong>Rattacher à l'exercice</strong> l'exacte quote-part des charges et des produits qui le concernent, puis déterminer le résultat net et dresser les états financiers de synthèse.</li>
</ul>

<h3>2. Inventaire physique (extracomptable) et inventaire comptable</h3>
<p>L'inventaire se déroule en deux volets complémentaires qui se nourrissent mutuellement :</p>
<table>
  <thead><tr><th>Volet</th><th>Nature des opérations</th><th>Exemples concrets au 31/12</th></tr></thead>
  <tbody>
    <tr><td><strong>Inventaire physique (extracomptable)</strong></td><td>Recensement matériel, comptage, pesage, mesurage et contrôle sur pièces hors comptabilité.</td><td>Comptage des marchandises en magasin ; recensement du matériel et des véhicules ; inventaire des espèces en caisse ; état de rapprochement bancaire ; confirmation des soldes clients et fournisseurs ; examen des litiges en cours avec les avocats.</td></tr>
    <tr><td><strong>Inventaire comptable</strong></td><td>Traduction dans le livre-journal des constats de l'inventaire physique et des règles d'évaluation.</td><td>Dotations aux amortissements ; régularisation des cessions ; annulation du stock initial et constatation du stock final ; dépréciations des créances, stocks et immobilisations ; provisions pour risques et charges ; régularisations des charges et produits.</td></tr>
  </tbody>
</table>

<h3>3. Les principes comptables au coeur des travaux d'inventaire</h3>
<p>Les écritures d'inventaire ne sont pas arbitraires : elles constituent l'application directe des postulats et conventions du SYSCOHADA révisé.</p>
<ul>
  <li><strong>Hypothèse de continuité de l'exploitation</strong> : l'entité est présumée poursuivre son activité au cours de l'exercice suivant. C'est ce qui justifie l'étalement du coût des immobilisations sur leur durée d'utilité (amortissement) plutôt que leur évaluation à une valeur de liquidation.</li>
  <li><strong>Postulat de spécialisation (ou d'indépendance) des exercices</strong> : la vie de l'entité est découpée en exercices annuels autonomes. Chaque exercice ne doit supporter que les charges consommées pendant l'année et ne recevoir que les produits acquis au cours de l'année. Ce postulat impose les régularisations de charges constatées d'avance, produits constatés d'avance, charges à payer et produits à recevoir.</li>
  <li><strong>Convention de prudence</strong> : il convient d'apprécier raisonnablement les événements afin d'éviter de transférer sur l'avenir des incertitudes présentes. Une <strong>perte probable</strong> doit être immédiatement enregistrée (dépréciation ou provision), tandis qu'un <strong>gain latent</strong> (plus-value non réalisée) n'est jamais comptabilisé.</li>
  <li><strong>Convention du coût historique</strong> : les biens restent inscrits à leur coût d'entrée (valeur d'origine). Les pertes de valeur sont enregistrées dans des comptes distincts (<code>28</code> amortissements, <code>29</code>/<code>39</code>/<code>49</code> dépréciations) afin de conserver la trace du coût historique.</li>
  <li><strong>Postulat de permanence des méthodes</strong> : les méthodes d'amortissement et de valorisation des stocks doivent rester identiques d'un exercice à l'autre pour assurer la comparabilité dans le temps.</li>
</ul>

<h3>4. Chronologie complète des travaux de fin d'exercice</h3>
<p>L'organisation comptable de fin d'année suit un enchaînement strict en sept étapes :</p>
<ol>
  <li><strong>Établissement de la balance avant inventaire</strong> : elle récapitule les mouvements et soldes de tous les comptes issus de la comptabilité courante au 31/12/N. À ce stade, les comptes de stocks (classe 3) affichent encore le <em>stock initial</em> (en inventaire intermittent), les amortissements de l'exercice ne sont pas encore comptabilisés et les comptes de régularisation ne sont pas ajustés.</li>
  <li><strong>Réalisation de l'inventaire physique</strong> : comptage des stocks, contrôle de la caisse, rapprochement bancaire, revue des immobilisations, examen de la solvabilité des clients et recensement des litiges.</li>
  <li><strong>Enregistrement des écritures d'inventaire (ou de régularisation)</strong> : redressement des écarts de caisse ou de banque, dotations aux amortissements, régularisation des cessions, variations de stocks, dotations et reprises de dépréciations et de provisions, rattachement des charges et des produits.</li>
  <li><strong>Établissement de la balance après inventaire</strong> : elle intègre toutes les écritures de régularisation. Les comptes de bilan (classes 1 à 5) reflètent désormais la situation patrimoniale réelle au 31/12/N, et les comptes de gestion (classes 6, 7 et 8) contiennent l'ensemble des charges et produits de l'exercice.</li>
  <li><strong>Détermination du résultat et soldes significatifs de gestion</strong> : virement des comptes de charges et de produits vers les comptes de résultat (classe 13) afin de solder les classes 6, 7 et 8 et de dégager le résultat net (<code>131</code> bénéfice ou <code>139</code> perte).</li>
  <li><strong>Établissement des états financiers annuels</strong> : Bilan, Compte de résultat, Tableau des flux de trésorerie (TFT) et Notes annexes.</li>
  <li><strong>Clôture et réouverture de l'exercice N+1</strong> : report à nouveau des comptes de bilan (classes 1 à 5) au 01/01/N+1 et extourne (contre-passation) des écritures de régularisation de charges et produits.</li>
</ol>

<h3>5. Lecture comparative : balance avant inventaire vs balance après inventaire</h3>
<p>Savoir lire une balance avant inventaire est une compétence décisive en examen : elle indique toujours l'état des comptes <em>avant</em> les ajustements du 31/12/N.</p>
<table>
  <thead><tr><th>Comptes observés</th><th>Signification dans la balance avant inventaire au 31/12/N</th><th>Signification dans la balance après inventaire au 31/12/N</th></tr></thead>
  <tbody>
    <tr><td><code>28x</code> Amortissements</td><td>Cumul des amortissements arrêtés au 31/12/N-1 (avant dotation N).</td><td>Cumul des amortissements arrêtés au 31/12/N (y compris dotation N).</td></tr>
    <tr><td><code>31</code>, <code>32</code>, <code>36</code> Stocks</td><td>Montant du <strong>stock initial</strong> au 01/01/N (en inventaire intermittent).</td><td>Montant du <strong>stock final</strong> au 31/12/N (issu du comptage physique).</td></tr>
    <tr><td><code>491</code> Dépréciations clients</td><td>Dépréciations existantes au 31/12/N-1.</td><td>Dépréciations actualisées au 31/12/N.</td></tr>
    <tr><td><code>681</code>, <code>659</code>, <code>691</code> Dotations</td><td>En principe nuls (ou partiels).</td><td>Montant total des dotations de l'exercice N.</td></tr>
    <tr><td><code>476</code>, <code>477</code>, <code>408</code>, <code>418</code></td><td>Soldés en début d'année par extourne (donc nuls avant inventaire).</td><td>Montants des régularisations propres à la clôture N.</td></tr>
  </tbody>
</table>

<h3>6. Exemple chiffré : contrôle d'inventaire de la caisse</h3>
<p>Lors de l'inventaire physique au 31/12/N, le comptage des billets et pièces présents dans le coffre de la société Bénin-Distribution fait apparaître un montant réel de <strong>485 000 F CFA</strong>. Or, la balance avant inventaire indique pour le compte <code>571</code> (Caisse) un solde débiteur de <strong>500 000 F CFA</strong>. L'enquête interne révèle que l'écart de <strong>15 000 F CFA</strong> correspond à un manquant inexpliqué (perte de caisse) non imputable au caissier.</p>
<p>Pour que la comptabilité reflète la réalité physique (485 000 F CFA), il faut diminuer le compte <code>571</code> de 15 000 F CFA par son crédit et constater une charge diverse d'exploitation au débit du compte <code>658</code> (Charges diverses) :</p>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>658</code></td><td>Charges diverses (manquant de caisse constaté à l'inventaire)</td><td>15 000</td><td></td></tr>
    <tr><td><code>571</code></td><td>Caisse</td><td></td><td>15 000</td></tr>
  </tbody>
</table>
<p>Après cette écriture, le solde débiteur du compte <code>571</code> devient : 500 000 - 15 000 = <strong>485 000 F CFA</strong>, en parfaite concordance avec l'inventaire physique.</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Dans une balance avant inventaire au 31/12/N, les amortissements (<code>28x</code>), les dépréciations (<code>29x</code>, <code>39x</code>, <code>49x</code>) et les provisions (<code>19x</code>) correspondent toujours à leur solde de clôture de l'exercice précédent (<strong>31/12/N-1</strong>), et les stocks (classe 3) représentent le <strong>stock initial</strong>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne confondez jamais un gain latent avec un gain réalisé. Si un terrain acheté 10 000 000 F CFA vaut 14 000 000 F CFA au 31/12/N, <strong>aucune écriture</strong> n'est passée en vertu des conventions du coût historique et de prudence. En revanche, s'il ne vaut plus que 8 500 000 F CFA, une dépréciation de 1 500 000 F CFA doit obligatoirement être constatée.</p></div>`,
      recap: [
        "Les travaux d'inventaire au 31/12 permettent d'ajuster la comptabilité courante pour présenter une image fidèle du patrimoine et du résultat.",
        "L'inventaire associe un volet physique (comptage réel des biens, caisse, stocks, rapprochement) et un volet comptable (écritures de régularisation).",
        "Les principes directeurs de l'inventaire sont la continuité d'exploitation, la spécialisation des exercices, la prudence, le coût historique et la permanence des méthodes.",
        "La balance avant inventaire reflète les stocks initiaux et les amortissements/dépréciations arrêtés au 31/12/N-1.",
        "La balance après inventaire intègre toutes les écritures de régularisation et sert de base directe au calcul du résultat et aux états financiers.",
        "En vertu de la prudence, une perte probable est enregistrée immédiatement tandis qu'un gain latent n'est jamais comptabilisé."
      ]
    },

    /* -- Chapitre 2 ------------------------------------------ */
    {
      id: "l2-amortissements",
      title: "Les amortissements",
      summary: "Base amortissable, durée d'utilité, modes linéaire et dégressif fiscal, approche par composants et écritures d'inventaire.",
      key: true,
      minutes: 15,
      content: `<p class="lead">L'amortissement traduit la consommation des avantages économiques attendus d'une immobilisation au fil du temps ou de son utilisation. En SYSCOHADA révisé, il s'agit d'une répartition systématique du montant amortissable d'un actif sur sa durée d'utilité selon un plan d'amortissement défini dès l'entrée du bien dans le patrimoine.</p>

<h3>1. Définition, biens amortissables et vocabulaire clé</h3>
<p>Sont amortissables les immobilisations incorporelles et corporelles dont la durée d'utilité est <strong>déterminable</strong> (limitée dans le temps du fait de l'usure physique, de l'obsolescence technique ou de limites juridiques). À l'inverse, les <strong>terrains</strong> (hors terrains de gisement), le <strong>fonds commercial</strong> (sauf durée limitée) et les <strong>immobilisations financières</strong> ne sont pas amortissables : ils ne peuvent faire l'objet que de dépréciations.</p>
<table>
  <thead><tr><th>Notion</th><th>Définition et formule</th></tr></thead>
  <tbody>
    <tr><td><strong>Valeur d'origine (V0)</strong></td><td>Coût d'acquisition HT (prix d'achat net + frais accessoires : transport, installation, droits de douane, honoraires directs, TVA non récupérable le cas échéant) ou coût de production.</td></tr>
    <tr><td><strong>Valeur résiduelle (VR)</strong></td><td>Montant net estimé que l'entité obtiendrait de la cession du bien à la fin de sa durée d'utilité, s'il est significatif et mesurable.</td></tr>
    <tr><td><strong>Base amortissable (B)</strong></td><td><code>B = V0 - VR</code>. Lorsque la valeur résiduelle est nulle ou non significative, <code>B = V0</code>.</td></tr>
    <tr><td><strong>Durée d'utilité (n)</strong></td><td>Durée pendant laquelle l'entité prévoit d'utiliser l'actif (et non nécessairement la durée de vie technique maximale).</td></tr>
    <tr><td><strong>Annuité d'amortissement (a)</strong></td><td>Quote-part de la base amortissable imputée en charge au titre d'un exercice.</td></tr>
    <tr><td><strong>Valeur Nette Comptable (VNC)</strong></td><td><code>VNC = V0 - Cumul des amortissements</code> (et éventuellement moins les dépréciations cumulées).</td></tr>
  </tbody>
</table>

<h3>2. L'amortissement linéaire (ou constant)</h3>
<p>C'est le mode de référence lorsque les avantages économiques sont consommés de manière régulière dans le temps.</p>
<ul>
  <li><strong>Taux linéaire</strong> : <code>t = 100 / n</code> (ex. pour 5 ans, <code>t = 20 %</code> ; pour 4 ans, <code>t = 25 %</code>).</li>
  <li><strong>Annuité complète</strong> : <code>a = Base × t</code>.</li>
  <li><strong>Point de départ</strong> : la <strong>date de mise en service</strong> (et non la date d'acquisition si celle-ci est antérieure).</li>
  <li><strong>Prorata temporis</strong> : lorsque la mise en service intervient en cours d'exercice, la première annuité est calculée au prorata du nombre de jours d'utilisation sur l'année commerciale de <strong>360 jours</strong> (chaque mois étant compté pour 30 jours) : <code>a1 = Base × t × (j / 360)</code>. La dernière annuité complète l'exercice résiduel (<code>360 - j</code> jours), ce qui étale le plan sur <code>n + 1</code> exercices civils.</li>
</ul>

<h4>Exemple chiffré 1 : Tableau d'amortissement linéaire avec prorata temporis</h4>
<p>Une entreprise achète un véhicule utilitaire le 10/03/N pour <strong>12 000 000 F CFA HT</strong> (TVA 18 % récupérable). Il est mis en service le <strong>01/04/N</strong>. Durée d'utilité : <strong>4 ans</strong> (<code>t = 25 %</code>). Valeur résiduelle nulle.</p>
<ul>
  <li>Base amortissable : 12 000 000 F CFA.</li>
  <li>Annuité complète : 12 000 000 × 25 % = <strong>3 000 000 F CFA</strong>.</li>
  <li>Exercice N (du 01/04/N au 31/12/N = 9 mois = 270 jours) : 3 000 000 × (270 / 360) = <strong>2 250 000 F CFA</strong>.</li>
  <li>Exercice N+4 (complément de 3 mois = 90 jours) : 3 000 000 × (90 / 360) = <strong>750 000 F CFA</strong>.</li>
</ul>
<table>
  <thead><tr><th>Exercice</th><th>Base amortissable</th><th>Annuité</th><th>Amortissements cumulés</th><th>VNC fin d'exercice</th></tr></thead>
  <tbody>
    <tr><td>N (9 mois)</td><td>12 000 000</td><td>2 250 000</td><td>2 250 000</td><td>9 750 000</td></tr>
    <tr><td>N+1</td><td>12 000 000</td><td>3 000 000</td><td>5 250 000</td><td>6 750 000</td></tr>
    <tr><td>N+2</td><td>12 000 000</td><td>3 000 000</td><td>8 250 000</td><td>3 750 000</td></tr>
    <tr><td>N+3</td><td>12 000 000</td><td>3 000 000</td><td>11 250 000</td><td>750 000</td></tr>
    <tr><td>N+4 (3 mois)</td><td>12 000 000</td><td>750 000</td><td>12 000 000</td><td>0</td></tr>
  </tbody>
</table>

<h3>3. L'amortissement dégressif fiscal</h3>
<p>L'amortissement dégressif permet de constater des annuités plus fortes au début de la vie du bien (avantage fiscal incitant à l'investissement sur les biens d'équipement neufs de durée d'au moins 3 ans, hors véhicules de tourisme et immeubles d'habitation).</p>
<ul>
  <li><strong>Taux dégressif (td)</strong> : <code>td = Taux linéaire × Coefficient</code>. Les coefficients fiscaux usuels sont :
    <ul>
      <li>Durée de <strong>3 ou 4 ans</strong> : coefficient <strong>1,5</strong> ;</li>
      <li>Durée de <strong>5 ou 6 ans</strong> : coefficient <strong>2</strong> ;</li>
      <li>Durée <strong>supérieure à 6 ans</strong> : coefficient <strong>2,5</strong>.</li>
    </ul>
  </li>
  <li><strong>Point de départ</strong> : le <strong>1er jour du mois d'acquisition</strong> (le prorata de la 1re année se compte toujours en <strong>mois entiers</strong> sur 12, le mois d'acquisition étant compté intégralement).</li>
  <li><strong>Base de calcul</strong> : la <strong>VNC en début d'exercice</strong> (et non la valeur d'origine).</li>
  <li><strong>Bascule en linéaire</strong> : à l'ouverture de chaque exercice, on compare le taux dégressif <code>td</code> au taux linéaire sur le nombre d'années restantes (<code>100 / années restantes</code>). Dès que le taux linéaire sur la durée restante devient <strong>supérieur ou égal</strong> à <code>td</code>, on bascule en linéaire en divisant la VNC résiduelle par le nombre d'exercices restants. Le plan tient ainsi exactement sur <code>n</code> exercices.</li>
</ul>

<h4>Exemple chiffré 2 : Tableau d'amortissement dégressif avec bascule en linéaire</h4>
<p>Une machine industrielle neuve est acquise le <strong>18/05/N</strong> pour <strong>10 000 000 F CFA HT</strong>. Durée d'utilité : <strong>5 ans</strong>.</p>
<ul>
  <li>Taux linéaire = 100 / 5 = 20 %. Coefficient pour 5 ans = 2 -> Taux dégressif <code>td</code> = 20 % × 2 = <strong>40 %</strong>.</li>
  <li>1re annuité (N) : du 1er mai au 31 décembre = <strong>8 mois</strong> -> 10 000 000 × 40 % × (8 / 12) = <strong>2 666 667 F CFA</strong> (arrondi au franc).</li>
  <li>En N+1 (4 exercices restants) : taux linéaire restant = 100 / 4 = 25 % &lt; 40 % -> on conserve 40 %.</li>
  <li>En N+2 (3 exercices restants) : 100 / 3 = 33,33 % &lt; 40 % -> on conserve 40 %.</li>
  <li>En N+3 (2 exercices restants) : 100 / 2 = <strong>50 % >= 40 %</strong> -> <strong>bascule en linéaire</strong> ! La VNC début N+3 (2 640 000) est répartie également sur N+3 et N+4 : 2 640 000 / 2 = <strong>1 320 000 F CFA</strong> par an.</li>
</ul>
<table>
  <thead><tr><th>Exercice</th><th>Base (VNC début)</th><th>Taux retenu</th><th>Annuité</th><th>Cumul</th><th>VNC fin</th></tr></thead>
  <tbody>
    <tr><td>N (8 mois)</td><td>10 000 000</td><td>40 % × 8/12</td><td>2 666 667</td><td>2 666 667</td><td>7 333 333</td></tr>
    <tr><td>N+1</td><td>7 333 333</td><td>40 %</td><td>2 933 333</td><td>5 600 000</td><td>4 400 000</td></tr>
    <tr><td>N+2</td><td>4 400 000</td><td>40 %</td><td>1 760 000</td><td>7 360 000</td><td>2 640 000</td></tr>
    <tr><td>N+3</td><td>2 640 000</td><td>50 % (linéaire)</td><td>1 320 000</td><td>8 680 000</td><td>1 320 000</td></tr>
    <tr><td>N+4</td><td>2 640 000</td><td>50 % (linéaire)</td><td>1 320 000</td><td>10 000 000</td><td>0</td></tr>
  </tbody>
</table>
<p><em>Précision SYSCOHADA révisé</em> : lorsque l'amortissement dégressif est purement fiscal (supérieur à l'amortissement économique linéaire), la fraction excédentaire est enregistrée en <strong>amortissements dérogatoires</strong> (Débit <code>851</code> / Crédit <code>151</code>, puis reprise <code>151</code> / <code>861</code> lors des dernières années). Le SYSCOHADA révisé reconnaît aussi le mode des <strong>unités d'oeuvre</strong> (kilomètres parcourus, pièces produites, heures machine).</p>

<h3>4. L'approche par composants du SYSCOHADA révisé</h3>
<p>Innovation majeure de la réforme OHADA de 2017, l'<strong>approche par composants</strong> impose de décomposer une immobilisation corporelle lorsqu'un ou plusieurs de ses éléments principaux ont une <strong>durée d'utilité significativement différente</strong> de celle de la structure principale et un coût significatif.</p>
<ul>
  <li>Exemple : un immeuble acquis 100 000 000 F CFA peut être décomposé en <strong>structure (gros oeuvre)</strong> pour 80 000 000 F CFA amortie sur 40 ans, et <strong>ascenseur / toiture</strong> pour 20 000 000 F CFA amorti sur 10 ans.</li>
  <li>Chaque composant fait l'objet d'un sous-compte distinct (ex. <code>2313.1</code> et <code>2313.2</code>) et de son propre plan d'amortissement. Lors du remplacement d'un composant, l'ancien est sorti de l'actif et le nouveau est immobilisé.</li>
</ul>

<h3>5. Comptabilisation au journal au 31/12</h3>
<p>À la clôture, la dotation aux amortissements d'exploitation est portée au débit d'un compte de charge <code>681</code> et au crédit d'un compte d'amortissement <code>28</code> (obtenu en insérant le chiffre <strong>8</strong> en deuxième position du compte d'immobilisation) :</p>
<ul>
  <li><code>6812</code> : Dotations aux amortissements des immobilisations incorporelles (en contrepartie de <code>281x</code>).</li>
  <li><code>6813</code> : Dotations aux amortissements des immobilisations corporelles (en contrepartie de <code>283x</code> bâtiments, <code>2841</code> matériel et outillage, <code>2844</code> matériel et mobilier, <code>2845</code> matériel de transport).</li>
</ul>
<p>Pour le véhicule utilitaire de l'exemple 1 au 31/12/N (annuité de 2 250 000 F CFA) :</p>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>6813</code></td><td>Dotations aux amortissements des immobilisations corporelles</td><td>2 250 000</td><td></td></tr>
    <tr><td><code>2845</code></td><td>Amortissements du matériel de transport</td><td></td><td>2 250 000</td></tr>
  </tbody>
</table>

<div class="callout"><div class="callout-title">À retenir</div><p>En linéaire, le prorata temporis démarre à la <strong>date de mise en service</strong> et se calcule en jours sur 360. En dégressif fiscal, il démarre au <strong>1er jour du mois d'acquisition</strong> et se calcule en mois entiers sur 12, avec bascule en linéaire dès que <code>100 / années restantes >= td</code>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Attention aux véhicules de tourisme ! Au Bénin (comme dans la plupart des pays OHADA), la TVA sur les véhicules de tourisme n'est pas récupérable : la base amortissable est donc le montant <strong>TTC</strong>. Pour un véhicule utilitaire ou une machine industrielle, la TVA est récupérable et la base amortissable est le montant <strong>HT</strong>.</p></div>`,
      recap: [
        "L'amortissement répartit la base amortissable (V0 - Valeur résiduelle) sur la durée d'utilité du bien.",
        "Les terrains et immobilisations financières ne sont pas amortissables.",
        "En linéaire, le taux est 100 / n et le prorata démarre à la date de mise en service (en jours sur 360).",
        "En dégressif fiscal, le taux est (100 / n) × coefficient (1,5 ; 2 ; 2,5), la base est la VNC début d'exercice, le prorata part du 1er du mois d'acquisition (en mois sur 12) et on bascule en linéaire quand 100 / années restantes >= taux dégressif.",
        "L'approche par composants du SYSCOHADA révisé impose d'amortir séparément les éléments significatifs ayant des durées d'utilité distinctes.",
        "L'écriture au 31/12 débite 6812 ou 6813 et crédite 28x (le chiffre 8 en 2e position signale l'amortissement)."
      ]
    },

    /* -- Chapitre 3 ------------------------------------------ */
    {
      id: "l2-cessions",
      title: "Les cessions d'immobilisations",
      summary: "Dotation complémentaire, sortie de l'actif (812, 28x, 2x), prix de cession (822, 485) et détermination de la plus ou moins-value.",
      key: true,
      minutes: 12,
      content: `<p class="lead">Lorsqu'une entité vend (cède) une immobilisation avant ou après la fin de sa durée d'utilité, elle réalise une opération généralement Hors Activités Ordinaires (HAO). La comptabilisation doit refléter simultanément l'usure courue jusqu'au jour de la vente, la sortie du bien du patrimoine et le produit de la cession.</p>

<h3>1. Principe général et comptes utilisés en SYSCOHADA révisé</h3>
<p>La cession d'une immobilisation corporelle ou incorporelle ne s'enregistre jamais comme une vente de marchandises (<code>701</code>). Elle met en jeu deux comptes spécifiques de la classe 8 (HAO) :</p>
<ul>
  <li><code>812</code> : <strong>Valeurs comptables des cessions d'immobilisations corporelles</strong> (charge HAO débitée de la VNC du bien cédé ; <code>811</code> pour incorporelles, <code>816</code> pour financières).</li>
  <li><code>822</code> : <strong>Produits des cessions d'immobilisations corporelles</strong> (produit HAO crédité du prix de cession HT ; <code>821</code> pour incorporelles, <code>826</code> pour financières).</li>
  <li><code>485</code> : <strong>Créances sur cessions d'immobilisations</strong> (utilisé lorsque le règlement est à crédit ; on crédite ensuite <code>485</code> par le débit de <code>521</code> lors de l'encaissement). Si le règlement est immédiat, on peut débiter directement <code>521</code> Banques ou transiter par <code>485</code>.</li>
</ul>
<p><em>Remarque</em> : lorsque les cessions d'immobilisations sont fréquentes et récurrentes dans le modèle économique de l'entité (ex. loueur de véhicules renouvelant sa flotte chaque année), le SYSCOHADA révisé prévoit les comptes d'exploitation <code>654</code> (VNC) et <code>754</code> (Produits des cessions courantes).</p>

<h3>2. Les trois étapes obligatoires de la comptabilisation</h3>
<p>Toute cession d'une immobilisation amortissable en cours d'exercice impose <strong>trois écritures indissociables</strong> :</p>
<ol>
  <li><strong>Étape 1 — Dotation complémentaire aux amortissements</strong> : on calcule l'amortissement couru du <strong>1er janvier de l'exercice N jusqu'à la date de cession</strong>. On débite <code>6813</code> et on crédite <code>28xx</code>. (Si le bien est déjà totalement amorti ou non amortissable comme un terrain, cette étape est sans objet.)</li>
  <li><strong>Étape 2 — Sortie de l'immobilisation du patrimoine</strong> : on solde le compte d'immobilisation (<code>2xxx</code> au crédit pour sa valeur d'origine <code>V0</code>) ainsi que son compte d'amortissements cumulés (<code>28xx</code> au débit pour le total des amortissements, dotation complémentaire incluse). La différence (<code>V0 - Cumul amortissements = VNC</code>) est portée au débit du compte <code>812</code>.</li>
  <li><strong>Étape 3 — Constatation du prix de cession</strong> : on enregistre la créance sur l'acquéreur (<code>485</code> ou <code>521</code> au débit pour le prix TTC) en contrepartie du compte <code>822</code> (au crédit pour le prix de cession HT) et de <code>4431</code> (TVA facturée à 18 %, lorsque la cession est soumise à la TVA).</li>
</ol>

<h3>3. Calcul du résultat de cession (plus-value ou moins-value)</h3>
<p>La confrontation entre le produit HAO (<code>822</code>) et la charge HAO (<code>812</code>) fait apparaître immédiatement le résultat de cession :</p>
<table>
  <thead><tr><th>Formule</th><th>Situation</th><th>Interprétation</th></tr></thead>
  <tbody>
    <tr><td rowspan="2"><code>Résultat de cession = Prix de cession HT (822) - VNC (812)</code></td><td><strong>Prix de cession HT &gt; VNC</strong></td><td><strong>Plus-value de cession</strong> (enrichissement HAO).</td></tr>
    <tr><td><strong>Prix de cession HT &lt; VNC</strong></td><td><strong>Moins-value de cession</strong> (appauvrissement HAO).</td></tr>
  </tbody>
</table>
<p>Attention : si le bien cédé était totalement amorti (<code>VNC = 0</code>), le compte <code>812</code> n'est pas mouvementé (sortie par <code>28xx</code> à <code>2xxx</code>) et la totalité du prix de cession HT constitue une plus-value.</p>

<h3>4. Exemple chiffré complet de cession en cours d'exercice</h3>
<p>La société Atlantique-Services avait acquis un camion de livraison (matériel de transport, compte <code>245</code>) le <strong>01/07/N-2</strong> pour <strong>15 000 000 F CFA HT</strong>, amorti en linéaire sur <strong>5 ans</strong> (taux 20 %). Elle cède ce camion le <strong>30/09/N</strong> à crédit pour <strong>7 000 000 F CFA HT</strong> (TVA 18 % = 1 260 000 F CFA, soit <strong>8 260 000 F CFA TTC</strong>). À la date de cession, le comptable avait uniquement passé l'encaissement ou la facture, ou nous passons l'ensemble des écritures à la date du 30/09/N (ou en régularisation au 31/12/N).</p>

<h4>Calculs préparatoires</h4>
<ul>
  <li>Annuité linéaire complète : 15 000 000 × 20 % = <strong>3 000 000 F CFA</strong>.</li>
  <li>Amortissements antérieurs au 31/12/N-1 :
    <ul>
      <li>Exercice N-2 (du 01/07 au 31/12 = 6 mois) : 3 000 000 × 6/12 = 1 500 000 F CFA.</li>
      <li>Exercice N-1 (12 mois) : 3 000 000 F CFA.</li>
      <li>Cumul au 31/12/N-1 = 1 500 000 + 3 000 000 = <strong>4 500 000 F CFA</strong>.</li>
    </ul>
  </li>
  <li><strong>Dotation complémentaire N</strong> (du 01/01/N au 30/09/N = 9 mois = 270 jours) : 3 000 000 × 9/12 = <strong>2 250 000 F CFA</strong>.</li>
  <li><strong>Cumul total des amortissements</strong> au 30/09/N : 4 500 000 + 2 250 000 = <strong>6 750 000 F CFA</strong>.</li>
  <li><strong>Valeur Nette Comptable (VNC)</strong> : 15 000 000 - 6 750 000 = <strong>8 250 000 F CFA</strong>.</li>
  <li><strong>Résultat de cession</strong> : 7 000 000 (prix HT) - 8 250 000 (VNC) = <strong>- 1 250 000 F CFA</strong> -> il s'agit d'une <strong>moins-value de cession</strong> de 1 250 000 F CFA.</li>
</ul>

<h4>Écritures au journal</h4>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>6813</code></td><td>Dotations aux amortissements des immobilisations corporelles (dotation complémentaire 9 mois)</td><td>2 250 000</td><td></td></tr>
    <tr><td><code>2845</code></td><td>Amortissements du matériel de transport</td><td></td><td>2 250 000</td></tr>
    <tr><td><code>812</code></td><td>Valeurs comptables des cessions d'immobilisations corporelles</td><td>8 250 000</td><td></td></tr>
    <tr><td><code>2845</code></td><td>Amortissements du matériel de transport (cumul soldé)</td><td>6 750 000</td><td></td></tr>
    <tr><td><code>245</code></td><td>Matériel de transport (sortie à la valeur d'origine)</td><td></td><td>15 000 000</td></tr>
    <tr><td><code>485</code></td><td>Créances sur cessions d'immobilisations (TTC)</td><td>8 260 000</td><td></td></tr>
    <tr><td><code>822</code></td><td>Produits des cessions d'immobilisations corporelles (HT)</td><td></td><td>7 000 000</td></tr>
    <tr><td><code>4431</code></td><td>TVA facturée sur ventes (18 %)</td><td></td><td>1 260 000</td></tr>
  </tbody>
</table>
<p>Vérification de l'équilibre : chaque bloc est strictement équilibré (2 250 000 = 2 250 000 ; 8 250 000 + 6 750 000 = 15 000 000 ; 8 260 000 = 7 000 000 + 1 260 000). Les comptes <code>245</code> et <code>2845</code> relatifs au camion cédé sont intégralement soldés.</p>

<h3>5. Cas particulier : mise au rebut et régularisation d'une cession déjà encaissée</h3>
<ul>
  <li><strong>Mise au rebut (destruction sans vente)</strong> : on passe la dotation complémentaire et la sortie de l'actif (<code>812</code> et <code>28xx</code> au débit / <code>2xxx</code> au crédit), mais il n'y a aucune écriture de prix de cession (<code>822 = 0</code>).</li>
  <li><strong>Cession enregistrée à tort en cours d'année</strong> : un cas très fréquent aux examens consiste à signaler que le comptable a seulement débité <code>521</code> et crédité le compte d'immobilisation <code>245</code> (ou <code>701</code>) du prix de vente. Au 31/12, il faut alors annuler l'erreur (débiter <code>245</code> ou <code>701</code> pour créditer <code>822</code> et <code>4431</code>), puis passer la dotation complémentaire et la sortie de l'actif.</li>
</ul>

<div class="callout"><div class="callout-title">À retenir</div><p>Ne jamais calculer la VNC à la date de cession en oubliant la <strong>dotation complémentaire</strong> de l'exercice N ! Le compte <code>28xx</code> soldé lors de la sortie comprend toujours : <em>Amortissements antérieurs au 31/12/N-1 + Dotation complémentaire N</em>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>On n'enregistre <strong>jamais</strong> la plus-value ou la moins-value dans un compte unique : on laisse obligatoirement apparaître la VNC au débit de <code>812</code> et le prix de cession HT au crédit de <code>822</code> (règle de non-compensation du SYSCOHADA).</p></div>`,
      recap: [
        "La cession d'une immobilisation amortissable nécessite 3 écritures : dotation complémentaire, sortie de l'actif et constatation du prix de cession.",
        "La dotation complémentaire couvre la période du 01/01/N à la date de cession (Débit 6813 / Crédit 28xx).",
        "La sortie de l'actif solde 2xxx (crédit pour V0) et 28xx (débit pour le cumul total) en portant la VNC au débit de 812.",
        "Le prix de cession HT est crédité au compte 822 (avec TVA 4431 si applicable) par le débit de 485 (à crédit) ou 521 (au comptant).",
        "Résultat de cession = Prix de cession HT (822) - VNC (812) : positif = plus-value, négatif = moins-value.",
        "Par règle de non-compensation, 812 et 822 ne doivent jamais être compensés en une seule ligne."
      ]
    },

    /* -- Chapitre 4 ------------------------------------------ */
    {
      id: "l2-stocks",
      title: "Les stocks et leurs variations",
      summary: "Inventaire intermittent, annulation du stock initial, constatation du stock final (6031, 6032, 736) et valorisation CMUP / PEPS.",
      key: true,
      minutes: 13,
      content: `<p class="lead">Les stocks représentent les biens achetés ou fabriqués par l'entité en vue d'être revendus ou consommés dans le processus de production. En comptabilité générale, ils sont généralement suivis en inventaire intermittent : les comptes de la classe 3 ne sont mis à jour qu'une fois par an, lors des travaux d'inventaire au 31 décembre.</p>

<h3>1. Inventaire intermittent et comptes de variations de stocks</h3>
<p>En <strong>inventaire intermittent</strong>, pendant toute l'année, les achats sont enregistrés en classe 6 (<code>601</code>, <code>602</code>, <code>604</code>) et les ventes en classe 7 (<code>701</code>, <code>702</code>), sans mouvementer la classe 3. Ainsi, au 31/12/N avant inventaire, les comptes de stocks affichent encore le <strong>stock initial (SI)</strong> du 01/01/N.</p>
<p>Pour ajuster le patrimoine et calculer la consommation réelle (ou la production réelle) de l'exercice, on passe deux écritures au 31/12 : l'<strong>annulation du stock initial</strong> et la <strong>constatation du stock final (SF)</strong> issu de l'inventaire physique.</p>
<table>
  <thead><tr><th>Nature du stock</th><th>Compte de stock (Classe 3)</th><th>Compte de variation</th><th>Catégorie dans le compte de résultat</th></tr></thead>
  <tbody>
    <tr><td><strong>Marchandises</strong></td><td><code>311</code></td><td><code>6031</code> Variations des stocks de marchandises</td><td>Charge (ajustement des achats de marchandises)</td></tr>
    <tr><td><strong>Matières premières</strong></td><td><code>321</code></td><td><code>6032</code> Variations des stocks de matières premières</td><td>Charge (ajustement des achats de matières)</td></tr>
    <tr><td><strong>Autres approvisionnements</strong></td><td><code>331</code> / <code>335</code></td><td><code>6033</code> Variations des stocks d'autres approvisionnements</td><td>Charge (ajustement des autres achats)</td></tr>
    <tr><td><strong>Produits en cours</strong></td><td><code>341</code></td><td><code>734</code> Variations des stocks de produits en cours</td><td>Produit (production stockée)</td></tr>
    <tr><td><strong>Produits finis</strong></td><td><code>361</code></td><td><code>736</code> Variations des stocks de produits finis</td><td>Produit (production stockée)</td></tr>
  </tbody>
</table>

<h3>2. Sens et signification économique des variations de stocks</h3>
<p>Il est fondamental de ne pas confondre le sens de la variation des <strong>stocks achetés</strong> (comptes <code>603x</code>) et celui des <strong>stocks fabriqués</strong> (comptes <code>73x</code>) :</p>
<ul>
  <li><strong>Stocks achetés (<code>6031</code>, <code>6032</code>, <code>6033</code>)</strong> : le compte <code>603x</code> est débité du SI et crédité du SF. Son solde vaut donc <code>SI - SF</code> :
    <ul>
      <li>Si <code>SI &gt; SF</code> -> <strong>Solde débiteur</strong> = <strong>Déstockage</strong> (l'entité a vendu ou consommé plus que ses achats de l'année ; cela <em>augmente</em> les charges).</li>
      <li>Si <code>SI &lt; SF</code> -> <strong>Solde créditeur</strong> = <strong>Stockage</strong> (une partie des achats reste en magasin ; cela <em>diminue</em> les charges).</li>
      <li>Formule clé : <strong>Coût d'achat des marchandises vendues (CAMV) = Achats nets (601) + (SI - SF)</strong>.</li>
    </ul>
  </li>
  <li><strong>Stocks fabriqués (<code>734</code>, <code>736</code>)</strong> : le compte <code>73x</code> est débité du SI et crédité du SF. Comme c'est un compte de produit, son solde s'analyse en <code>SF - SI</code> :
    <ul>
      <li>Si <code>SF &gt; SI</code> -> <strong>Solde créditeur</strong> = <strong>Production stockée positive</strong> (augmente les produits de l'exercice).</li>
      <li>Si <code>SF &lt; SI</code> -> <strong>Solde débiteur</strong> = <strong>Déstockage de production</strong> (diminue les produits de l'exercice).</li>
    </ul>
  </li>
</ul>

<h3>3. Méthodes d'évaluation des stocks autorisées par le SYSCOHADA révisé</h3>
<p>Les biens fongibles (interchangeables) entrent en stock à leur <strong>coût d'achat</strong> (pour marchandises et matières) ou à leur <strong>coût de production</strong> (pour produits finis). Lorsque des lots identiques entrent à des prix unitaires différents, le SYSCOHADA révisé autorise deux méthodes de valorisation des sorties et du stock final :</p>
<ol>
  <li><strong>Méthode du Coût Moyen Unitaire Pondéré (CMUP)</strong> :
    <ul>
      <li><em>CMUP après chaque entrée</em> : à chaque nouvelle entrée, on recalcule un coût moyen unitaire : <code>CMUP = (Valeur stock précédent + Valeur entrée) / (Quantité stock précédent + Quantité entrée)</code>. Toutes les sorties suivantes sont valorisées à ce CMUP jusqu'à l'entrée suivante.</li>
      <li><em>CMUP de fin de période</em> : <code>CMUP = (Valeur SI + Valeur totale des entrées) / (Quantité SI + Quantité totale des entrées)</code>.</li>
    </ul>
  </li>
  <li><strong>Méthode PEPS (Premier Entré, Premier Sorti — FIFO)</strong> : les lots les plus anciens sortent en priorité. Le stock final est donc constitué des lots les plus récemment entrés.</li>
</ol>
<p>La méthode DEPS (Dernier Entré, Premier Sorti / LIFO) est <strong>strictement interdite</strong> par le SYSCOHADA révisé.</p>

<h3>4. Exemple chiffré : fiche de stock (CMUP après chaque entrée et PEPS)</h3>
<p>Une entreprise commerciale suit la marchandise M au cours du mois de décembre N :</p>
<ul>
  <li>01/12 : Stock initial = 100 unités à 1 000 F = 100 000 F CFA.</li>
  <li>10/12 : Entrée (achat) = 150 unités à 1 200 F = 180 000 F CFA.</li>
  <li>18/12 : Sortie (vente) = 120 unités.</li>
  <li>24/12 : Entrée (achat) = 70 unités à 1 300 F = 91 000 F CFA.</li>
  <li>29/12 : Sortie (vente) = 100 unités.</li>
</ul>

<h4>a) Fiche de stock en CMUP après chaque entrée</h4>
<table>
  <thead><tr><th>Date</th><th>Libellé</th><th>Entrées (Q × PU = M)</th><th>Sorties (Q × PU = M)</th><th>Stock final (Q × PU = M)</th></tr></thead>
  <tbody>
    <tr><td>01/12</td><td>Stock initial</td><td></td><td></td><td>100 × 1 000 = 100 000</td></tr>
    <tr><td>10/12</td><td>Entrée 1</td><td>150 × 1 200 = 180 000</td><td></td><td>250 × 1 120 = 280 000</td></tr>
    <tr><td>18/12</td><td>Sortie 1</td><td></td><td>120 × 1 120 = 134 400</td><td>130 × 1 120 = 145 600</td></tr>
    <tr><td>24/12</td><td>Entrée 2</td><td>70 × 1 300 = 91 000</td><td></td><td>200 × 1 183 = 236 600</td></tr>
    <tr><td>29/12</td><td>Sortie 2</td><td></td><td>100 × 1 183 = 118 300</td><td><strong>100 × 1 183 = 118 300</strong></td></tr>
  </tbody>
</table>
<p>Détail des CMUP : au 10/12, <code>(100 000 + 180 000) / (100 + 150) = 280 000 / 250 = 1 120 F</code>. Au 24/12, <code>(145 600 + 91 000) / (130 + 70) = 236 600 / 200 = 1 183 F</code>. Le stock final au 31/12 en CMUP vaut <strong>118 300 F CFA</strong>.</p>

<h4>b) Fiche de stock en PEPS (FIFO)</h4>
<ul>
  <li>18/12 (sortie de 120 unités) : on sort d'abord les 100 unités du SI à 1 000 F (100 000 F) puis 20 unités de l'entrée du 10/12 à 1 200 F (24 000 F) -> Sortie = 124 000 F. Il reste 130 unités à 1 200 F.</li>
  <li>29/12 (sortie de 100 unités) : prises sur les 130 unités restantes à 1 200 F -> Sortie = 120 000 F.</li>
  <li>Stock final au 31/12 en PEPS : 30 unités à 1 200 F (36 000 F) + 70 unités à 1 300 F (91 000 F) = <strong>127 000 F CFA</strong>.</li>
</ul>

<h3>5. Écritures de variation de stocks au journal au 31/12/N</h3>
<p>Au 31/12/N, une entreprise industrielle dispose des données suivantes : Marchandises (SI = 1 800 000 F, SF = 2 150 000 F) ; Matières premières (SI = 3 200 000 F, SF = 2 900 000 F) ; Produits finis (SI = 4 500 000 F, SF = 5 100 000 F).</p>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises (annulation SI)</td><td>1 800 000</td><td></td></tr>
    <tr><td><code>6032</code></td><td>Variations des stocks de matières premières (annulation SI)</td><td>3 200 000</td><td></td></tr>
    <tr><td><code>736</code></td><td>Variations des stocks de produits finis (annulation SI)</td><td>4 500 000</td><td></td></tr>
    <tr><td><code>311</code></td><td>Marchandises</td><td></td><td>1 800 000</td></tr>
    <tr><td><code>321</code></td><td>Matières premières</td><td></td><td>3 200 000</td></tr>
    <tr><td><code>361</code></td><td>Produits finis</td><td></td><td>4 500 000</td></tr>
    <tr><td><code>311</code></td><td>Marchandises (constatation SF)</td><td>2 150 000</td><td></td></tr>
    <tr><td><code>321</code></td><td>Matières premières (constatation SF)</td><td>2 900 000</td><td></td></tr>
    <tr><td><code>361</code></td><td>Produits finis (constatation SF)</td><td>5 100 000</td><td></td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises</td><td></td><td>2 150 000</td></tr>
    <tr><td><code>6032</code></td><td>Variations des stocks de matières premières</td><td></td><td>2 900 000</td></tr>
    <tr><td><code>736</code></td><td>Variations des stocks de produits finis</td><td></td><td>5 100 000</td></tr>
  </tbody>
</table>
<p>Analyse des soldes après écritures : <code>6031</code> est créditeur de 350 000 F (stockage de marchandises) ; <code>6032</code> est débiteur de 300 000 F (déstockage de matières premières) ; <code>736</code> est créditeur de 600 000 F (production stockée positive).</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Quelle que soit la catégorie de stock, le mécanisme comptable au 31/12 est identique : <strong>Annulation du SI</strong> = Débit variation (<code>603x</code> ou <code>73x</code>) / Crédit stock (<code>3x</code>) ; <strong>Constatation du SF</strong> = Débit stock (<code>3x</code>) / Crédit variation (<code>603x</code> ou <code>73x</code>).</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne confondez jamais le compte <code>6031</code> (marchandises) et le compte <code>736</code> (produits finis). Un stockage de marchandises donne un solde <strong>créditeur</strong> en classe 6 (donc en <em>moins</em> dans les charges), tandis qu'un stockage de produits finis donne un solde <strong>créditeur</strong> en classe 7 (en <em>plus</em> dans les produits).</p></div>`,
      recap: [
        "En inventaire intermittent, les comptes de stocks (classe 3) ne sont mis à jour qu'au 31/12.",
        "Au 31/12, on annule le stock initial (Débit 603x/73x, Crédit 3x) puis on constate le stock final (Débit 3x, Crédit 603x/73x).",
        "Pour les stocks achetés (6031, 6032), SI > SF signifie déstockage (solde débiteur, augmente les charges) et SI < SF signifie stockage (solde créditeur, réduit les charges).",
        "Pour les produits finis (736) et en-cours (734), SF > SI signifie production stockée positive (solde créditeur).",
        "Le SYSCOHADA révisé autorise uniquement les méthodes CMUP et PEPS (FIFO) pour évaluer les biens fongibles ; le DEPS (LIFO) est interdit.",
        "Coût d'achat des marchandises vendues (CAMV) = Achats nets de marchandises (601) + (SI - SF)."
      ]
    },

    /* -- Chapitre 5 ------------------------------------------ */
    {
      id: "l2-depreciations",
      title: "Les dépréciations",
      summary: "Créances douteuses et irrécouvrables (416, 491, 6594, 7594, 651), dépréciations des stocks (39x) et des immobilisations (29x).",
      key: true,
      minutes: 14,
      content: `<p class="lead">Contrairement à l'amortissement qui constate la consommation régulière d'un bien durable, la dépréciation constate une perte de valeur probable et réversible d'un élément d'actif (créance client, stock, titre ou immobilisation) lorsque sa valeur actuelle au 31 décembre devient inférieure à sa valeur nette comptable. Elle découle directement de la convention de prudence.</p>

<h3>1. Principe général des dépréciations en SYSCOHADA révisé</h3>
<p>Toute dépréciation diminue la valeur nette de l'actif au bilan (elle figure en soustraction dans la colonne « Amortissements et dépréciations ») et pèse sur le résultat de l'exercice en charge. Les comptes de dépréciation d'actif comportent toujours le chiffre <strong>9 en deuxième position</strong> : <code>29</code> (immobilisations), <code>39</code> (stocks), <code>49</code> (tiers), <code>59</code> (trésorerie).</p>
<p>En SYSCOHADA révisé, on distingue fondamentalement :</p>
<ul>
  <li>Les dépréciations sur <strong>éléments de l'actif circulant</strong> (stocks <code>39x</code> et créances clients <code>491</code>), enregistrées en <em>charges pour dépréciations et provisions pour risques à court terme</em> : <code>6593</code> (stocks) et <code>6594</code> (créances), et reprises en <code>7593</code> et <code>7594</code> ;</li>
  <li>Les dépréciations sur <strong>éléments de l'actif immobilisé</strong> (<code>29x</code>), enregistrées en <em>dotations aux dépréciations</em> : <code>6913</code> (incorporelles), <code>6914</code> (corporelles), <code>6972</code> (financières), et reprises en <code>7913</code>, <code>7914</code>, <code>7972</code>.</li>
</ul>

<h3>2. Traitement comptable des créances douteuses et irrécouvrables</h3>
<p>À l'inventaire, l'entité examine sa balance âgée des clients. Trois situations peuvent se présenter :</p>
<ol>
  <li><strong>Client ordinaire devenant douteux (nouveau douteux)</strong> :
    <ul>
      <li>On reclasse d'abord la totalité de sa créance <strong>TTC</strong> : Débit <code>416</code> (Clients, créances litigieuses ou douteuses) / Crédit <code>411</code> (Clients).</li>
      <li>On calcule ensuite la dépréciation sur le montant <strong>HT</strong> (<code>HT = TTC / 1,18</code> au Bénin avec une TVA à 18 %), car la TVA sera récupérée auprès de l'État si la créance devient définitivement irrécouvrable.</li>
      <li>On enregistre la dotation : Débit <code>6594</code> / Crédit <code>491</code> (Dépréciations des comptes clients).</li>
    </ul>
  </li>
  <li><strong>Client déjà douteux (ajustement de la dépréciation existante)</strong> : on compare la dépréciation nécessaire au 31/12/N à la dépréciation constituée au 31/12/N-1 :
    <ul>
      <li>Si <code>Dépréciation N &gt; Dépréciation N-1</code> -> <strong>Dotation complémentaire</strong> pour la différence : Débit <code>6594</code> / Crédit <code>491</code>.</li>
      <li>Si <code>Dépréciation N &lt; Dépréciation N-1</code> -> <strong>Reprise partielle</strong> pour la différence : Débit <code>491</code> / Crédit <code>7594</code>.</li>
    </ul>
  </li>
  <li><strong>Créance devenue définitivement irrécouvrable (faillite clôturée, disparition)</strong> :
    <ul>
      <li>On constate la perte définitive pour le montant <strong>HT</strong> au débit de <code>651</code> (Pertes sur créances clients et autres débiteurs) et on régularise la <strong>TVA</strong> au débit de <code>4431</code> (TVA facturée) par le crédit de <code>416</code> (si déjà douteux) ou <code>411</code> (si directement irrécouvrable) pour le montant <strong>TTC</strong>.</li>
      <li>Si une dépréciation existait au 31/12/N-1, on la <strong>reprend intégralement</strong> (devenue sans objet) : Débit <code>491</code> / Crédit <code>7594</code>.</li>
    </ul>
  </li>
</ol>

<h4>Exemple chiffré : état des créances douteuses au 31/12/N (TVA 18 %)</h4>
<p>Au 31/12/N, la société Cotonou-Négoce analyse trois clients :</p>
<ul>
  <li><strong>Client Kossi</strong> (déjà douteux) : solde débiteur au 31/12/N = <strong>826 000 F CFA TTC</strong> (soit 700 000 F HT). Dépréciation antérieure au 31/12/N-1 = <strong>300 000 F</strong>. Perte probable au 31/12/N estimée à <strong>60 %</strong>.</li>
  <li><strong>Client Dossou</strong> (nouveau douteux) : créance de <strong>590 000 F CFA TTC</strong> (soit 500 000 F HT). On espère encaisser 75 %, soit une perte probable de <strong>25 %</strong>.</li>
  <li><strong>Client Soglo</strong> (déjà douteux) : créance de <strong>472 000 F CFA TTC</strong> (soit 400 000 F HT et 72 000 F de TVA), dépréciée au 31/12/N-1 pour <strong>200 000 F</strong>. Il est déclaré définitivement insolvable en décembre N.</li>
</ul>
<table>
  <thead><tr><th>Client</th><th>Créance TTC</th><th>Créance HT</th><th>Dépréc. N-1</th><th>Dépréc. N</th><th>Dotation (6594)</th><th>Reprise (7594)</th><th>Perte HT (651)</th></tr></thead>
  <tbody>
    <tr><td>Kossi</td><td>826 000</td><td>700 000</td><td>300 000</td><td>420 000</td><td>120 000</td><td>0</td><td>0</td></tr>
    <tr><td>Dossou</td><td>590 000</td><td>500 000</td><td>0</td><td>125 000</td><td>125 000</td><td>0</td><td>0</td></tr>
    <tr><td>Soglo</td><td>472 000</td><td>400 000</td><td>200 000</td><td>0</td><td>0</td><td>200 000</td><td>400 000</td></tr>
    <tr><td><strong>Totaux</strong></td><td><strong>1 888 000</strong></td><td><strong>1 600 000</strong></td><td><strong>500 000</strong></td><td><strong>545 000</strong></td><td><strong>245 000</strong></td><td><strong>200 000</strong></td><td><strong>400 000</strong></td></tr>
  </tbody>
</table>

<h4>Écritures au journal au 31/12/N</h4>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>416</code></td><td>Clients, créances litigieuses ou douteuses (reclassement Dossou TTC)</td><td>590 000</td><td></td></tr>
    <tr><td><code>411</code></td><td>Clients (Dossou)</td><td></td><td>590 000</td></tr>
    <tr><td><code>6594</code></td><td>Charges pour dépréciations sur créances (Kossi 120 000 + Dossou 125 000)</td><td>245 000</td><td></td></tr>
    <tr><td><code>491</code></td><td>Dépréciations des comptes clients</td><td></td><td>245 000</td></tr>
    <tr><td><code>651</code></td><td>Pertes sur créances clients (Soglo HT)</td><td>400 000</td><td></td></tr>
    <tr><td><code>4431</code></td><td>TVA facturée sur ventes (régularisation TVA Soglo 18 %)</td><td>72 000</td><td></td></tr>
    <tr><td><code>416</code></td><td>Clients, créances litigieuses ou douteuses (solde Soglo TTC)</td><td></td><td>472 000</td></tr>
    <tr><td><code>491</code></td><td>Dépréciations des comptes clients (reprise Soglo)</td><td>200 000</td><td></td></tr>
    <tr><td><code>7594</code></td><td>Reprises de charges pour dépréciations sur créances</td><td></td><td>200 000</td></tr>
  </tbody>
</table>

<h3>3. Dépréciation des stocks (comptes 39x)</h3>
<p>Un stock doit être déprécié lorsque sa <strong>valeur nette de réalisation</strong> (prix de vente estimé moins coûts d'achèvement et de commercialisation) au 31/12 est inférieure à son coût d'entrée (articles démodés, avariés, périmés). En inventaire intermittent, on procède en deux temps, parallèlement aux stocks eux-mêmes :</p>
<ol>
  <li><strong>Annulation intégrale de la dépréciation du stock initial</strong> : Débit <code>391</code> (ou <code>392</code>, <code>396</code>) / Crédit <code>7593</code> (Reprises de charges pour dépréciations sur stocks).</li>
  <li><strong>Constatation de la dépréciation du stock final</strong> : Débit <code>6593</code> (Charges pour dépréciations sur stocks) / Crédit <code>391</code> (ou <code>392</code>, <code>396</code>).</li>
</ol>
<p>Exemple : la dépréciation du stock initial de marchandises était de 150 000 F ; au 31/12/N, des marchandises du stock final présentent une perte probable de 210 000 F. On débite <code>391</code> / crédite <code>7593</code> pour 150 000 F, puis on débite <code>6593</code> / crédite <code>391</code> pour 210 000 F.</p>

<h3>4. Dépréciation des immobilisations (comptes 29x)</h3>
<p>Les immobilisations <strong>non amortissables</strong> (terrains <code>22</code>, fonds commercial <code>215</code>, titres de participation <code>26</code>) — et exceptionnellement les immobilisations amortissables présentant un indice de perte de valeur durable — font l'objet d'une dépréciation lorsque leur valeur actuelle est inférieure à leur valeur nette comptable.</p>
<ul>
  <li>Immobilisation incorporelle : Dotation Débit <code>6913</code> / Crédit <code>291</code> ; Reprise Débit <code>291</code> / Crédit <code>7913</code>.</li>
  <li>Immobilisation corporelle (ex. terrain) : Dotation Débit <code>6914</code> / Crédit <code>292</code> ; Reprise Débit <code>292</code> / Crédit <code>7914</code>.</li>
  <li>Immobilisation financière (ex. titres de participation) : Dotation Débit <code>6972</code> / Crédit <code>296</code> ; Reprise Débit <code>296</code> / Crédit <code>7972</code>.</li>
</ul>
<p>Exemple : un terrain acheté 12 000 000 F ne vaut plus que 10 500 000 F au 31/12/N suite à un projet d'aménagement défavorable -> Débit <code>6914</code> / Crédit <code>292</code> pour <strong>1 500 000 F CFA</strong>.</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Pour les créances douteuses, le <strong>reclassement</strong> (<code>416</code> / <code>411</code>) se fait toujours sur le montant <strong>TTC</strong>, tandis que la <strong>dépréciation</strong> (<code>6594</code> / <code>491</code>) et la <strong>perte définitive</strong> (<code>651</code>) se calculent toujours sur le montant <strong>HT</strong>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Lisez attentivement l'énoncé ! Dire « on espère récupérer 75 % de la créance » signifie que la perte probable (taux de dépréciation) est de <strong>25 %</strong>, et non 75 %. De même, si un client douteux a réglé un acompte en cours d'année, la dépréciation N se calcule sur le <strong>solde HT restant dû</strong> au 31/12/N.</p></div>`,
      recap: [
        "La dépréciation constate une perte de valeur probable et réversible d'un actif (chiffre 9 en 2e position : 29, 39, 49, 59).",
        "En SYSCOHADA révisé, les dépréciations de l'actif circulant utilisent 6593/7593 (stocks) et 6594/7594 (créances).",
        "Le reclassement d'un client en douteux (416 / 411) s'effectue sur le montant TTC ; la dépréciation (6594 / 491) se calcule sur le montant HT.",
        "Une créance définitivement irrécouvrable est soldée par 651 (HT) + 4431 (TVA) au débit et 416 (ou 411) au crédit, avec reprise intégrale de la dépréciation antérieure (491 / 7594).",
        "Pour les stocks, on annule la dépréciation du SI (39x / 7593) et on constate celle du SF (6593 / 39x).",
        "Les immobilisations non amortissables (terrains, titres) se déprécient par 6913/6914/6972 au crédit de 29x."
      ]
    },

    /* -- Chapitre 6 ------------------------------------------ */
    {
      id: "l2-provisions",
      title: "Les provisions pour risques et charges",
      summary: "Définition, conditions de constitution, comptes 19x, dotations (6911, 6971, 854) et reprises (7911, 7971, 864) selon la nature.",
      key: false,
      minutes: 10,
      content: `<p class="lead">En fin d'exercice, l'entité peut être confrontée à un litige judiciaire, un contrôle fiscal ou un engagement de garantie dont l'issue est encore incertaine mais qui entraînera probablement une sortie d'argent. La convention de prudence impose alors de constituer une provision pour risques et charges au passif du bilan.</p>

<h3>1. Définition et différence avec une dépréciation</h3>
<p>Selon le SYSCOHADA révisé, une <strong>provision pour risques et charges</strong> est un <strong>passif externe</strong> (une dette probable envers un tiers) dont l'<strong>échéance ou le montant n'est pas fixé de façon précise</strong>.</p>
<table>
  <thead><tr><th>Critère</th><th>Dépréciation (29, 39, 49, 59)</th><th>Provision pour risques et charges (19)</th></tr></thead>
  <tbody>
    <tr><td><strong>Objet</strong></td><td>Perte de valeur probable d'un élément d'<strong>actif</strong> existant.</td><td>Augmentation probable du <strong>passif</strong> (dette future envers un tiers).</td></tr>
    <tr><td><strong>Place au bilan</strong></td><td>En soustraction à l'<strong>Actif</strong> (colonne Amortissements et dépréciations).</td><td>Au <strong>Passif</strong> (dans les dettes financières et ressources assimilées pour le compte 19).</td></tr>
    <tr><td><strong>Exemples</strong></td><td>Client insolvable, stock avarié, terrain en baisse de valeur.</td><td>Litige prud'homal, garantie après-vente, amende fiscale probable, perte de change.</td></tr>
  </tbody>
</table>

<h3>2. Les trois conditions cumulatives de constitution</h3>
<p>Pour enregistrer une provision pour risques et charges au 31/12/N, le SYSCOHADA révisé exige la réunion de <strong>trois conditions strictes</strong> :</p>
<ol>
  <li><strong>Une obligation actuelle à la clôture</strong> (juridique, contractuelle ou implicite) résultant d'un <strong>événement passé</strong> (le fait générateur doit être antérieur au 31/12/N, par exemple un licenciement contesté en N) ;</li>
  <li><strong>Une sortie probable de ressources</strong> (il est plus probable qu'improbable que l'entité devra payer sans contrepartie équivalente) ;</li>
  <li><strong>Une estimation fiable du montant</strong> de l'obligation (grâce à l'avis d'un avocat, aux statistiques de garantie, à un devis).</li>
</ol>
<p><em>Note importante</em> : le SYSCOHADA révisé distingue les provisions à <strong>plus d'un an</strong> enregistrées au compte <code>19</code> (dettes financières et ressources assimilées) et les risques provisionnés à <strong>court terme</strong> (moins d'un an) enregistrés au compte <code>499</code> via <code>6591</code>/<code>7591</code>. En 2e année, l'étude porte prioritairement sur les comptes de la rubrique <code>19</code>.</p>

<h3>3. Les principaux comptes de provisions (rubrique 19)</h3>
<ul>
  <li><code>191</code> : Provisions pour litiges (procès avec un salarié, un fournisseur, un client ou un voisin).</li>
  <li><code>192</code> : Provisions pour garanties données aux clients (service après-vente gratuit sur appareils vendus).</li>
  <li><code>193</code> : Provisions pour pertes sur marchés à achèvement futur (contrats déficitaires).</li>
  <li><code>194</code> : Provisions pour pertes de change (risque de change latent sur créances/dettes en devises).</li>
  <li><code>195</code> : Provisions pour impôts (redressement fiscal probable suite à un contrôle).</li>
  <li><code>196</code> : Provisions pour pensions et obligations similaires (indemnités de fin de carrière / départ à la retraite).</li>
  <li><code>197</code> : Provisions pour restructuration (plan social formalisé et annoncé avant la clôture).</li>
  <li><code>198</code> : Autres provisions pour risques et charges (ex. <code>1981</code> Provisions pour amendes et pénalités).</li>
</ul>

<h3>4. Comptabilisation selon la nature : Exploitation, Financière ou HAO</h3>
<p>Le choix du compte de dotation (classe 6 ou 8) et du compte de reprise (classe 7 ou 8) dépend strictement de la <strong>nature du risque</strong> couvert :</p>
<table>
  <thead><tr><th>Nature du risque</th><th>Dotation (création ou augmentation)</th><th>Reprise (diminution ou annulation)</th><th>Exemples typiques</th></tr></thead>
  <tbody>
    <tr><td><strong>Exploitation (AO)</strong></td><td>Débit <code>6911</code> / Crédit <code>19x</code></td><td>Débit <code>19x</code> / Crédit <code>7911</code></td><td>Litige prud'homal (<code>191</code>), garanties clients (<code>192</code>), indemnités de retraite (<code>196</code>).</td></tr>
    <tr><td><strong>Financière (AO)</strong></td><td>Débit <code>6971</code> / Crédit <code>194</code></td><td>Débit <code>194</code> / Crédit <code>7971</code></td><td>Provisions pour pertes de change (<code>194</code>) sur emprunts ou créances en devises.</td></tr>
    <tr><td><strong>Hors Activités Ordinaires (HAO)</strong></td><td>Débit <code>854</code> / Crédit <code>19x</code></td><td>Débit <code>19x</code> / Crédit <code>864</code></td><td>Litige exceptionnel sans lien avec l'activité courante, restructuration majeure (<code>197</code>), pénalité HAO.</td></tr>
  </tbody>
</table>

<h3>5. Suivi et dénouement d'une provision : exemple chiffré complet</h3>
<p>En octobre N, la société Porto-Industrie licencie un employé qui saisit le tribunal du travail. L'avocat de l'entité estime au <strong>31/12/N</strong> que le risque de condamnation est probable et évalue les dommages-intérêts à <strong>1 800 000 F CFA</strong> (risque d'exploitation à plus d'un an).</p>
<ul>
  <li><strong>Au 31/12/N (constitution)</strong> : dotation de 1 800 000 F au débit de <code>6911</code> et au crédit de <code>191</code>.</li>
  <li><strong>Au 31/12/N+1 (ajustement)</strong> : la procédure se poursuit et l'avocat réévalue le risque à <strong>2 200 000 F CFA</strong>. Il faut passer une dotation complémentaire de 2 200 000 - 1 800 000 = <strong>400 000 F CFA</strong>.</li>
  <li><strong>Le 15/06/N+2 (dénouement)</strong> : le jugement condamne finalement l'entité à payer <strong>2 050 000 F CFA</strong>, réglés par chèque bancaire. On enregistre la charge réelle en <code>658</code> (Charges diverses d'exploitation) par le crédit de <code>521</code>.</li>
  <li><strong>Au 31/12/N+2 (reprise)</strong> : la provision de 2 200 000 F est devenue <strong>sans objet</strong> ; elle est reprise intégralement au débit de <code>191</code> et au crédit de <code>7911</code>.</li>
</ul>

<h4>Écritures au journal</h4>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>6911</code></td><td>Dotations aux provisions pour risques et charges (31/12/N : constitution)</td><td>1 800 000</td><td></td></tr>
    <tr><td><code>191</code></td><td>Provisions pour litiges</td><td></td><td>1 800 000</td></tr>
    <tr><td><code>6911</code></td><td>Dotations aux provisions pour risques et charges (31/12/N+1 : ajustement)</td><td>400 000</td><td></td></tr>
    <tr><td><code>191</code></td><td>Provisions pour litiges</td><td></td><td>400 000</td></tr>
    <tr><td><code>658</code></td><td>Charges diverses (15/06/N+2 : condamnation prud'homale)</td><td>2 050 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques</td><td></td><td>2 050 000</td></tr>
    <tr><td><code>191</code></td><td>Provisions pour litiges (31/12/N+2 : reprise devenue sans objet)</td><td>2 200 000</td><td></td></tr>
    <tr><td><code>7911</code></td><td>Reprises de provisions pour risques et charges</td><td></td><td>2 200 000</td></tr>
  </tbody>
</table>
<p>Impact global sur le résultat des trois exercices : N (-1 800 000), N+1 (-400 000), N+2 (-2 050 000 + 2 200 000 = +150 000). Somme cumulée = <strong>-2 050 000 F CFA</strong>, soit exactement la dépense réelle, mais correctement rattachée aux exercices concernés.</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Lorsqu'un risque provisionné se réalise, on n'impute <strong>jamais</strong> la dépense directement au débit du compte <code>19x</code> ! On comptabilise d'abord la charge réelle par nature (classe 6 ou 8) contre la trésorerie, puis on annule la provision devenue sans objet par un compte de <strong>reprise</strong> (<code>7911</code>, <code>7971</code> ou <code>864</code>).</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Depuis le SYSCOHADA révisé (2017), les <strong>provisions pour grosses réparations</strong> (anciennes charges à répartir) sont <strong>supprimées</strong> : un remplacement majeur d'élément d'immobilisation relève désormais de l'approche par composants (chapitre 2) et non d'une provision pour risques et charges.</p></div>`,
      recap: [
        "Une provision pour risques et charges (compte 19x) est un passif externe dont l'échéance ou le montant est incertain.",
        "Elle requiert 3 conditions : obligation actuelle née d'un événement passé, sortie probable de ressources, estimation fiable.",
        "Les dotations et reprises dépendent de la nature du risque : exploitation (6911 / 7911), financière (6971 / 7971) ou HAO (854 / 864).",
        "À chaque clôture, la provision est ajustée à la hausse (dotation complémentaire) ou à la baisse (reprise partielle).",
        "Lors du dénouement du risque, on enregistre la charge réelle par nature, puis on reprend intégralement la provision devenue sans objet.",
        "Les provisions pour grosses réparations sont supprimées en SYSCOHADA révisé (remplacées par l'approche par composants)."
      ]
    },

    /* -- Chapitre 7 ------------------------------------------ */
    {
      id: "l2-regularisations",
      title: "Les régularisations des charges et des produits",
      summary: "Charges constatées d'avance (476), produits constatés d'avance (477), charges à payer (408, 428, 438, 4486), produits à recevoir (418, 4487) et extourne.",
      key: true,
      minutes: 13,
      content: `<p class="lead">En cours d'exercice, les charges et les produits sont enregistrés à la date de réception ou d'émission des pièces justificatives (factures, quittances, avis). Or, à la clôture du 31 décembre, certains documents déjà enregistrés couvrent une partie de l'exercice suivant, tandis que d'autres opérations déjà consommées ou livrées n'ont pas encore fait l'objet de facture. Les écritures de régularisation rétablissent l'exactitude du résultat de l'exercice.</p>

<h3>1. Fondement : le postulat de spécialisation des exercices</h3>
<p>En vertu du postulat de <strong>spécialisation (indépendance) des exercices</strong>, l'exercice N ne doit supporter que les charges qui lui incombent et ne bénéficier que des produits qui lui sont acquis. Deux types d'anomalies doivent être corrigés au 31/12/N :</p>
<ul>
  <li><strong>Éliminer ce qui a été comptabilisé en N mais concerne N+1</strong> : Charges constatées d'avance (CCA) et Produits constatés d'avance (PCA) ;</li>
  <li><strong>Ajouter ce qui concerne N mais n'a pas encore été comptabilisé au 31/12/N</strong> : Charges à payer (CAP) et Produits à recevoir (PAR).</li>
</ul>

<h3>2. Tableau de synthèse des quatre régularisations</h3>
<table>
  <thead><tr><th>Catégorie</th><th>Situation au 31/12/N</th><th>Écriture au 31/12/N</th><th>TVA ?</th></tr></thead>
  <tbody>
    <tr><td><strong>Charges constatées d'avance (CCA)</strong></td><td>Charge enregistrée en N mais consommée en N+1 (assurance, loyer, fournitures non consommées).</td><td>Débit <code>476</code> / Crédit <code>6xx</code></td><td>Non (montant <strong>HT</strong> uniquement, TVA déjà récupérée).</td></tr>
    <tr><td><strong>Produits constatés d'avance (PCA)</strong></td><td>Produit enregistré en N mais livré ou exécuté en N+1 (loyer perçu d'avance, abonnement).</td><td>Débit <code>7xx</code> / Crédit <code>477</code></td><td>Non (montant <strong>HT</strong> uniquement, TVA déjà collectée).</td></tr>
    <tr><td><strong>Charges à payer (CAP)</strong></td><td>Charge consommée en N mais pièce non parvenue au 31/12/N (livraison sans facture, eau/électricité, congés, impôts, intérêts courus).</td><td>Débit <code>6xx</code> (+ <code>4455</code> si TVA) / Crédit <code>408</code>, <code>428</code>, <code>438</code>, <code>4486</code> ou <code>166</code></td><td>Oui si opération taxable (<code>4455</code> TVA sur factures non parvenues).</td></tr>
    <tr><td><strong>Produits à recevoir (PAR)</strong></td><td>Produit acquis en N mais facture non encore établie au 31/12/N (vente livrée non facturée, RRR à obtenir, subvention accordée).</td><td>Débit <code>418</code>, <code>4098</code> ou <code>4487</code> / Crédit <code>7xx</code> (ou <code>6019</code>) (+ <code>4435</code> si TVA)</td><td>Oui si opération taxable (<code>4435</code> TVA sur factures à établir).</td></tr>
  </tbody>
</table>

<h3>3. Détail des comptes de tiers utilisés pour les CAP et PAR</h3>
<p>Remarquez une règle mnémotechnique précieuse du plan comptable SYSCOHADA : le chiffre <strong>8 en troisième position</strong> dans les comptes de tiers signale presque toujours une charge à payer ou un produit à recevoir !</p>
<ul>
  <li><code>408</code> : Fournisseurs, factures non parvenues (achats de marchandises, matières, services consommés en N).</li>
  <li><code>4098</code> : Fournisseurs, rabais, remises, ristournes et autres avoirs à obtenir (créance de RRR sur achats de N -> crédit <code>6019</code> ou <code>6029</code>).</li>
  <li><code>418</code> (<code>4181</code> Clients, factures à établir ; <code>4186</code> Clients, intérêts courus) : produits à recevoir sur clients.</li>
  <li><code>4198</code> : Clients, RRR et autres avoirs à accorder (dette de RRR sur ventes de N -> débit <code>701</code> ou <code>7019</code>).</li>
  <li><code>428</code> : Personnel, charges à payer (ex. <code>4281</code> Dettes provisionnées pour congés à payer, primes de fin d'année).</li>
  <li><code>438</code> : Organismes sociaux, charges à payer (cotisations CNSS sur congés ou primes à payer).</li>
  <li><code>4486</code> : État, charges à payer (impôts et taxes dus au titre de N non encore liquidés).</li>
  <li><code>4487</code> : État, produits à recevoir (subventions d'exploitation notifiées en N non encore encaissées).</li>
  <li><code>166</code> : Intérêts courus sur emprunts et dettes assimilées (intérêts courus entre la dernière échéance et le 31/12/N).</li>
</ul>

<h3>4. Exemple chiffré complet au 31/12/N</h3>
<p>Au 31/12/N, la société Abomey-Services recense quatre opérations à régulariser (TVA 18 % au Bénin) :</p>
<ol>
  <li><strong>CCA</strong> : une prime d'assurance incendie annuelle de <strong>720 000 F CFA</strong> (exonérée de TVA) a été payée et comptabilisée le 01/10/N pour la période du 01/10/N au 30/09/N+1. La quote-part concernant N+1 correspond à <strong>9 mois</strong> : 720 000 × (9 / 12) = <strong>540 000 F CFA</strong>.</li>
  <li><strong>PCA</strong> : un loyer commercial trimestriel de <strong>450 000 F CFA HT</strong> couvrant novembre N, décembre N et janvier N+1 a été facturé et enregistré le 01/11/N. La quote-part concernant N+1 (1 mois : janvier N+1) vaut : 450 000 × (1 / 3) = <strong>150 000 F CFA</strong>.</li>
  <li><strong>CAP</strong> : un lot de marchandises de <strong>1 000 000 F CFA HT</strong> (TVA 18 % = 180 000 F, TTC = 1 180 000 F) a été livré le 27/12/N et inclus dans le stock final, mais la facture du fournisseur n'est pas encore parvenue.</li>
  <li><strong>PAR</strong> : une prestation de maintenance achevée le 29/12/N pour un client, d'un montant de <strong>500 000 F CFA HT</strong> (TVA 18 % = 90 000 F, TTC = 590 000 F), ne sera facturée qu'en janvier N+1.</li>
</ol>

<h4>Écritures de régularisation au 31/12/N</h4>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>476</code></td><td>Charges constatées d'avance (assurance 9 mois sur N+1)</td><td>540 000</td><td></td></tr>
    <tr><td><code>625</code></td><td>Primes d'assurance</td><td></td><td>540 000</td></tr>
    <tr><td><code>7073</code></td><td>Locations (loyer janvier N+1 constaté d'avance)</td><td>150 000</td><td></td></tr>
    <tr><td><code>477</code></td><td>Produits constatés d'avance</td><td></td><td>150 000</td></tr>
    <tr><td><code>601</code></td><td>Achats de marchandises (livraison du 27/12 sans facture)</td><td>1 000 000</td><td></td></tr>
    <tr><td><code>4455</code></td><td>TVA récupérable sur factures non parvenues (18 %)</td><td>180 000</td><td></td></tr>
    <tr><td><code>408</code></td><td>Fournisseurs, factures non parvenues</td><td></td><td>1 180 000</td></tr>
    <tr><td><code>4181</code></td><td>Clients, factures à établir (prestation du 29/12)</td><td>590 000</td><td></td></tr>
    <tr><td><code>706</code></td><td>Services vendus</td><td></td><td>500 000</td></tr>
    <tr><td><code>4435</code></td><td>TVA sur factures à établir (18 %)</td><td></td><td>90 000</td></tr>
  </tbody>
</table>

<h3>5. Le principe de l'extourne (contre-passation) au 01/01/N+1</h3>
<p>Dès l'ouverture de l'exercice suivant (le <strong>01/01/N+1</strong>), toutes les écritures de régularisation (CCA, PCA, CAP, PAR) sont <strong>contre-passées (extournées)</strong>, c'est-à-dire enregistrées exactement en sens inverse :</p>
<ul>
  <li>Pour la CCA d'assurance : Débit <code>625</code> / Crédit <code>476</code> pour 540 000 F -> le compte <code>476</code> est soldé et l'exercice N+1 supporte bien ses 9 mois d'assurance.</li>
  <li>Pour la CAP de marchandises : Débit <code>408</code> (1 180 000) / Crédit <code>601</code> (1 000 000) et Crédit <code>4455</code> (180 000). Ainsi, lorsque la vraie facture arrivera en janvier N+1 et sera enregistrée normalement (Débit <code>601</code> 1 000 000 + Débit <code>4452</code> 180 000 / Crédit <code>401</code> 1 180 000), le compte <code>601</code> aura un impact net <strong>nul</strong> sur N+1 (1 000 000 au débit - 1 000 000 au crédit = 0) !</li>
</ul>

<div class="callout"><div class="callout-title">À retenir</div><p>Les CCA (<code>476</code>) et PCA (<code>477</code>) s'enregistrent toujours pour leur montant <strong>HT</strong> (sans toucher aux comptes de TVA). À l'inverse, les factures non parvenues (<code>408</code>) et factures à établir (<code>4181</code>) incluent la TVA provisoire (<code>4455</code> et <code>4435</code>).</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Dans un calcul de prorata pour une CCA ou un PCA, vérifiez toujours quelle fraction doit être régularisée : on régularise la part qui concerne <strong>l'exercice suivant (N+1)</strong>, et non la part déjà consommée en N ! Par exemple, pour une assurance payée le 01/10/N pour 12 mois, on a consommé 3 mois en N et on régularise <strong>9 mois</strong> (N+1) en <code>476</code>.</p></div>`,
      recap: [
        "Les régularisations appliquent le postulat de spécialisation des exercices en rattachant à N ses seules charges et produits.",
        "Une charge constatée d'avance (CCA) s'enregistre HT au débit de 476 et au crédit de 6xx.",
        "Un produit constaté d'avance (PCA) s'enregistre HT au débit de 7xx et au crédit de 477.",
        "Une charge à payer (CAP) débite 6xx (+ 4455 si TVA) et crédite 408, 428, 438, 4486 ou 166.",
        "Un produit à recevoir (PAR) débite 418, 4098 ou 4487 et crédite 7xx (+ 4435 si TVA).",
        "Au 01/01/N+1, toutes ces écritures sont extournées (contre-passées) afin d'éviter toute double comptabilisation."
      ]
    },

    /* -- Chapitre 8 ------------------------------------------ */
    {
      id: "l2-etats-financiers",
      title: "Du résultat aux états financiers",
      summary: "Balance après inventaire, soldes significatifs de gestion du SYSCOHADA révisé, détermination du résultat net et bilan en 3 colonnes.",
      key: true,
      minutes: 14,
      content: `<p class="lead">Une fois toutes les écritures d'inventaire enregistrées et contrôlées dans la balance après inventaire, le comptable procède à la détermination du résultat net de l'exercice et à l'établissement des états financiers de synthèse annuels du SYSCOHADA révisé : Compte de résultat, Bilan, Tableau des flux de trésorerie et Notes annexes.</p>

<h3>1. La balance après inventaire : socle des états financiers</h3>
<p>La <strong>balance après inventaire</strong> récapitule les soldes définitifs de tous les comptes des classes 1 à 8 au 31/12/N après prise en compte des amortissements, cessions, variations de stocks, dépréciations, provisions et régularisations. Elle permet deux contrôles immédiats :</p>
<ul>
  <li>Total des mouvements Débit = Total des mouvements Crédit (et égalité avec le total du livre-journal) ;</li>
  <li>Total des Soldes Débiteurs = Total des Soldes Créditeurs.</li>
</ul>
<p>À partir de cette balance, les comptes des <strong>classes 6, 7 et 8</strong> servent à bâtir le <strong>Compte de résultat</strong>, tandis que les comptes des <strong>classes 1 à 5</strong> (complétés par le résultat net <code>131</code> ou <code>139</code>) forment le <strong>Bilan</strong>.</p>

<h3>2. Le Compte de résultat en liste et les Soldes Significatifs de Gestion (SIG)</h3>
<p>Le SYSCOHADA révisé adopte une présentation <strong>en liste</strong> du compte de résultat qui fait apparaître en cascade <strong>huit soldes significatifs de gestion</strong> (plus le chiffre d'affaires), permettant d'analyser finement la formation du résultat :</p>
<table>
  <thead><tr><th>Solde Significatif de Gestion</th><th>Compte 13</th><th>Formule de calcul en SYSCOHADA révisé</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Marge commerciale (MC)</strong></td><td><code>132</code></td><td>Ventes de marchandises (<code>701</code>) - Achats de marchandises (<code>601</code>) +/- Variation de stocks de marchandises (<code>6031</code>)</td></tr>
    <tr><td><strong>2. Valeur ajoutée (VA)</strong></td><td><code>133</code></td><td>MC + Production vendue (<code>702</code> à <code>706</code>) + Produits accessoires (<code>707</code>) + Production stockée (<code>73</code>) + Production immobilisée (<code>72</code>) + Subventions d'exploitation (<code>71</code>) + Autres produits (<code>75</code>) + Transferts de charges d'exploitation (<code>781</code>) - Achats matières/autres (<code>602</code>, <code>604</code>, <code>605</code>, <code>608</code>) +/- Variations stocks (<code>6032</code>, <code>6033</code>) - Transports (<code>61</code>) - Services extérieurs (<code>62</code>, <code>63</code>) - Impôts et taxes (<code>64</code>) - Autres charges (<code>65</code>)</td></tr>
    <tr><td><strong>3. Excédent Brut d'Exploitation (EBE)</strong></td><td><code>134</code></td><td>Valeur ajoutée (VA) - Charges de personnel (<code>66</code>)</td></tr>
    <tr><td><strong>4. Résultat d'Exploitation (RE)</strong></td><td><code>135</code></td><td>EBE + Reprises d'amortissements, provisions et dépréciations d'exploitation (<code>791</code>, <code>798</code>, <code>799</code>) - Dotations aux amortissements et provisions d'exploitation (<code>681</code>, <code>691</code>)</td></tr>
    <tr><td><strong>5. Résultat Financier (RF)</strong></td><td><code>136</code></td><td>Revenus financiers et produits assimilés (<code>77</code>, <code>787</code>, <code>797</code>) - Frais financiers et charges assimilées (<code>67</code>, <code>687</code>, <code>697</code>)</td></tr>
    <tr><td><strong>6. Résultat des Activités Ordinaires (RAO)</strong></td><td><code>137</code></td><td>Résultat d'Exploitation (RE) + Résultat Financier (RF)</td></tr>
    <tr><td><strong>7. Résultat Hors Activités Ordinaires (RHAO)</strong></td><td><code>138</code></td><td>Produits HAO (<code>82</code>, <code>84</code>, <code>86</code>, <code>88</code>) - Charges HAO (<code>81</code>, <code>83</code>, <code>85</code>)</td></tr>
    <tr><td><strong>8. Résultat Net (RN)</strong></td><td><code>131</code> / <code>139</code></td><td>RAO + RHAO - Participation des travailleurs (<code>87</code>) - Impôts sur le résultat (<code>89</code>)</td></tr>
  </tbody>
</table>
<p>Le <strong>Chiffre d'affaires (CA)</strong> est également mis en évidence : il correspond à la somme des comptes <code>701</code> à <code>706</code> (ventes de marchandises, de produits fabriqués, travaux et services vendus).</p>

<h3>3. Exemple chiffré : calcul des SIG et détermination du résultat</h3>
<p>Extrait de la balance après inventaire au 31/12/N de la société Parakou-Commerce (en F CFA) :</p>
<ul>
  <li>Produits : <code>701</code> Ventes de marchandises = 45 000 000 ; <code>707</code> Produits accessoires = 1 200 000 ; <code>791</code> Reprises d'exploitation = 300 000 ; <code>77</code> Revenus financiers = 200 000 ; <code>822</code> Produits des cessions d'immobilisations = 1 500 000.</li>
  <li>Charges : <code>601</code> Achats de marchandises = 26 000 000 ; <code>6031</code> Variation de stocks de marchandises = <strong>1 000 000 (solde créditeur, stockage)</strong> ; <code>605</code> Autres achats = 1 500 000 ; <code>61</code> Transports = 900 000 ; <code>62/63</code> Services extérieurs = 3 800 000 ; <code>64</code> Impôts et taxes = 1 100 000 ; <code>65</code> Autres charges = 400 000 ; <code>66</code> Charges de personnel = 6 500 000 ; <code>681</code> Dotations aux amortissements = 2 100 000 ; <code>691</code> Dotations aux provisions = 400 000 ; <code>67</code> Frais financiers = 600 000 ; <code>812</code> VNC des cessions = 1 100 000 ; <code>891</code> Impôt sur le résultat (30 %) = 1 440 000.</li>
</ul>

<h4>Cascade des Soldes Significatifs de Gestion</h4>
<table>
  <thead><tr><th>Solde</th><th>Calcul détaillé (F CFA)</th><th>Montant (F CFA)</th></tr></thead>
  <tbody>
    <tr><td><strong>Marge commerciale (MC)</strong></td><td>45 000 000 - (26 000 000 - 1 000 000)</td><td><strong>20 000 000</strong></td></tr>
    <tr><td><strong>Valeur ajoutée (VA)</strong></td><td>20 000 000 + 1 200 000 - (1 500 000 + 900 000 + 3 800 000 + 1 100 000 + 400 000)</td><td><strong>13 500 000</strong></td></tr>
    <tr><td><strong>EBE</strong></td><td>13 500 000 - 6 500 000</td><td><strong>7 000 000</strong></td></tr>
    <tr><td><strong>Résultat d'exploitation (RE)</strong></td><td>7 000 000 + 300 000 - 2 100 000 - 400 000</td><td><strong>4 800 000</strong></td></tr>
    <tr><td><strong>Résultat financier (RF)</strong></td><td>200 000 - 600 000</td><td><strong>- 400 000</strong></td></tr>
    <tr><td><strong>RAO</strong></td><td>4 800 000 + (- 400 000)</td><td><strong>4 400 000</strong></td></tr>
    <tr><td><strong>RHAO</strong></td><td>1 500 000 - 1 100 000</td><td><strong>400 000</strong></td></tr>
    <tr><td><strong>Résultat Net (RN)</strong></td><td>4 400 000 + 400 000 - 1 440 000</td><td><strong>3 360 000</strong></td></tr>
  </tbody>
</table>

<h4>Écritures de regroupement pour détermination du résultat (méthode synthétique au 31/12/N)</h4>
<p>Pour solder tous les comptes de gestion et faire apparaître le bénéfice net de 3 360 000 F au crédit du compte <code>131</code> (Résultat net : bénéfice), on vire les comptes de produits (soldes créditeurs) au crédit du compte <code>131</code> et les comptes de charges (soldes débiteurs) au débit de <code>131</code> :</p>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>701</code></td><td>Ventes de marchandises</td><td>45 000 000</td><td></td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises (solde créditeur)</td><td>1 000 000</td><td></td></tr>
    <tr><td><code>707</code></td><td>Produits accessoires</td><td>1 200 000</td><td></td></tr>
    <tr><td><code>791</code></td><td>Reprises de provisions d'exploitation</td><td>300 000</td><td></td></tr>
    <tr><td><code>77</code></td><td>Revenus financiers</td><td>200 000</td><td></td></tr>
    <tr><td><code>822</code></td><td>Produits des cessions d'immobilisations</td><td>1 500 000</td><td></td></tr>
    <tr><td><code>131</code></td><td>Résultat net : bénéfice (virement des produits)</td><td></td><td>49 200 000</td></tr>
    <tr><td><code>131</code></td><td>Résultat net : bénéfice (virement des charges)</td><td>45 840 000</td><td></td></tr>
    <tr><td><code>601</code></td><td>Achats de marchandises</td><td></td><td>26 000 000</td></tr>
    <tr><td><code>605-65</code></td><td>Autres achats, transports, services, impôts et autres charges</td><td></td><td>7 700 000</td></tr>
    <tr><td><code>66</code></td><td>Charges de personnel</td><td></td><td>6 500 000</td></tr>
    <tr><td><code>681/691</code></td><td>Dotations aux amortissements et provisions d'exploitation</td><td></td><td>2 500 000</td></tr>
    <tr><td><code>67</code></td><td>Frais financiers</td><td></td><td>600 000</td></tr>
    <tr><td><code>812</code></td><td>Valeurs comptables des cessions d'immobilisations</td><td></td><td>1 100 000</td></tr>
    <tr><td><code>891</code></td><td>Impôts sur les bénéfices de l'exercice</td><td></td><td>1 440 000</td></tr>
  </tbody>
</table>
<p>Solde du compte <code>131</code> = 49 200 000 (Crédit) - 45 840 000 (Débit) = <strong>3 360 000 F CFA (solde créditeur = Bénéfice)</strong>.</p>

<h3>4. Présentation du Bilan après inventaire</h3>
<p>Après détermination du résultat, seuls les comptes de bilan (classes 1 à 5) demeurent ouverts. Au bilan du SYSCOHADA révisé :</p>
<ul>
  <li><strong>L'Actif comporte trois colonnes chiffrées</strong> : <strong>Brut</strong> (valeurs d'origine <code>2x</code>, <code>3x</code>, <code>4x</code>, <code>5x</code>), <strong>Amortissements et Dépréciations</strong> (soldes créditeurs de <code>28x</code>, <code>29x</code>, <code>39x</code>, <code>49x</code>, <code>59x</code>, qui viennent en déduction de l'actif et <em>jamais</em> au passif !), et <strong>Net</strong> (<code>Net = Brut - Amortissements et Dépréciations</code>).</li>
  <li><strong>Le Passif comporte une colonne Net</strong>, structurée en Capitaux propres (incluant le résultat net <code>131</code> en positif ou <code>139</code> en négatif), Dettes financières et ressources assimilées (emprunts <code>16</code>, provisions pour risques et charges <code>19</code>), Passif circulant (<code>401</code>, <code>408</code>, <code>477</code>, dettes fiscales et sociales) et Trésorerie-Passif (<code>56</code>).</li>
  <li>Les comptes de régularisation apparaissent à leur juste place : <code>476</code> (CCA) à l'<strong>Actif circulant</strong> et <code>477</code> (PCA) au <strong>Passif circulant</strong>.</li>
</ul>

<div class="callout"><div class="callout-title">À retenir</div><p>Dans le bilan du SYSCOHADA révisé, les comptes d'amortissements (<code>28x</code>) et de dépréciations (<code>29x</code>, <code>39x</code>, <code>49x</code>, <code>59x</code>), bien qu'ayant un solde <strong>créditeur</strong>, ne figurent <strong>jamais au Passif</strong> : ils sont soustraits à l'Actif dans la colonne « Amortissements et dépréciations ».</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Lors du calcul de la Marge Commerciale, faites très attention au signe du compte <code>6031</code> ! Un solde <strong>créditeur</strong> de <code>6031</code> (stockage) se <em>retranche</em> des achats (ce qui augmente la marge), tandis qu'un solde <strong>débiteur</strong> (déstockage) s'<em>ajoute</em> aux achats (ce qui réduit la marge).</p></div>`,
      recap: [
        "La balance après inventaire regroupe tous les comptes ajustés au 31/12/N et sert de base au Compte de résultat et au Bilan.",
        "Le Compte de résultat en liste du SYSCOHADA révisé dégage en cascade : Marge commerciale, Valeur ajoutée, EBE, Résultat d'exploitation, Résultat financier, RAO, RHAO et Résultat net.",
        "EBE = Valeur ajoutée - Charges de personnel ; il mesure la performance économique pure de l'exploitation avant politique d'amortissement et de financement.",
        "RAO = Résultat d'exploitation + Résultat financier ; Résultat net = RAO + RHAO - Participation (87) - Impôts sur le résultat (89).",
        "À la clôture, tous les comptes des classes 6, 7 et 8 sont soldés par virement au compte 13 (131 bénéfice ou 139 perte).",
        "Au bilan, l'Actif est présenté en 3 colonnes (Brut, Amortissements et Dépréciations, Net) : les comptes 28x, 29x, 39x, 49x viennent toujours en déduction de l'Actif."
      ]
    }
  ],

  /* -- 24 QCM (3 par chapitre, 10 calculs) ----------------- */
  questions: [
    /* Chapitre 1 : l2-inventaire */
    {
      q: "Dans une balance avant inventaire au 31/12/N (en inventaire intermittent), à quoi correspond le solde du compte 311 Marchandises ?",
      o: [
        "Au stock final au 31/12/N",
        "Au stock initial au 01/01/N",
        "Aux achats de marchandises de l'exercice N",
        "À la marge commerciale de l'exercice N"
      ],
      a: 1,
      e: "En inventaire intermittent, les comptes de la classe 3 ne sont pas mouvementés en cours d'année ; avant inventaire, ils affichent donc toujours le stock initial du 01/01/N.",
      calc: false,
      ch: "l2-inventaire"
    },
    {
      q: "Un terrain acquis 15 000 000 F CFA a une valeur actuelle de 19 000 000 F CFA au 31/12/N. Quelle écriture faut-il passer à l'inventaire ?",
      o: [
        "Aucune écriture (en vertu des conventions de prudence et du coût historique)",
        "Débit 22 Terrains / Crédit 758 Produits divers pour 4 000 000 F",
        "Débit 22 Terrains / Crédit 84 Produits HAO pour 4 000 000 F",
        "Débit 292 Dépréciations / Crédit 7914 Reprises pour 4 000 000 F"
      ],
      a: 0,
      e: "Par application des conventions de prudence et du coût historique, les plus-values latentes (gains non réalisés) ne sont jamais comptabilisées.",
      calc: false,
      ch: "l2-inventaire"
    },
    {
      q: "Au 31/12/N, le solde comptable du compte 571 Caisse est débiteur de 620 000 F CFA alors que le comptage physique des espèces donne 605 000 F CFA. Quelle écriture d'ajustement faut-il enregistrer ?",
      o: [
        "Débit 571 Caisse 15 000 / Crédit 758 Produits divers 15 000",
        "Débit 658 Charges diverses 15 000 / Crédit 571 Caisse 15 000",
        "Débit 658 Charges diverses 605 000 / Crédit 571 Caisse 605 000",
        "Débit 521 Banques 15 000 / Crédit 571 Caisse 15 000"
      ],
      a: 1,
      e: "Il y a un manquant de caisse de 620 000 - 605 000 = 15 000 F CFA. On crédite 571 Caisse pour ramener le solde à 605 000 F et on débite 658 Charges diverses.",
      calc: true,
      ch: "l2-inventaire"
    },

    /* Chapitre 2 : l2-amortissements */
    {
      q: "Un matériel informatique acquis 3 600 000 F CFA HT est mis en service le 01/05/N et amorti en linéaire sur 3 ans. Quelle est l'annuité d'amortissement de l'exercice N ?",
      o: [
        "1 200 000 F CFA",
        "900 000 F CFA",
        "800 000 F CFA",
        "700 000 F CFA"
      ],
      a: 2,
      e: "Annuité complète = 3 600 000 / 3 = 1 200 000 F. Du 01/05/N au 31/12/N il y a 8 mois (240 jours) : 1 200 000 × (240 / 360) = 800 000 F CFA.",
      calc: true,
      ch: "l2-amortissements"
    },
    {
      q: "Une machine industrielle neuve est acquise le 12/04/N pour 6 000 000 F CFA HT et amortie en dégressif fiscal sur 5 ans (coefficient 2). Quel est le montant de la première annuité (exercice N) ?",
      o: [
        "1 800 000 F CFA",
        "2 400 000 F CFA",
        "1 600 000 F CFA",
        "900 000 F CFA"
      ],
      a: 0,
      e: "Taux linéaire = 20 % ; taux dégressif = 20 % × 2 = 40 %. Prorata en dégressif du 01/04/N au 31/12/N = 9 mois : 6 000 000 × 40 % × (9 / 12) = 1 800 000 F CFA.",
      calc: true,
      ch: "l2-amortissements"
    },
    {
      q: "Selon l'approche par composants du SYSCOHADA révisé, comment comptabiliser un immeuble dont la toiture a une durée d'utilité beaucoup plus courte que le gros oeuvre ?",
      o: [
        "Amortir l'ensemble sur la durée la plus courte",
        "Amortir l'ensemble sur la durée du gros oeuvre et créer une provision pour grosses réparations",
        "Décomposer le coût d'entrée en sous-comptes distincts ayant chacun son propre plan d'amortissement",
        "Passer directement la toiture en charges d'entretien dès l'acquisition"
      ],
      a: 2,
      e: "L'approche par composants impose d'isoler chaque composant significatif ayant une durée d'utilité différente dans un sous-compte distinct avec son propre plan d'amortissement.",
      calc: false,
      ch: "l2-amortissements"
    },

    /* Chapitre 3 : l2-cessions */
    {
      q: "Un matériel acquis le 01/01/N-2 pour 10 000 000 F CFA HT (linéaire sur 5 ans) est cédé le 30/06/N pour 4 200 000 F CFA HT. Quel est le résultat de cession ?",
      o: [
        "Plus-value de 200 000 F CFA",
        "Moins-value de 800 000 F CFA",
        "Moins-value de 1 800 000 F CFA",
        "Plus-value de 800 000 F CFA"
      ],
      a: 1,
      e: "Annuité = 2 000 000 F. Cumul amortissements sur 2,5 ans (N-2, N-1 et 6 mois de N) = 5 000 000 F -> VNC = 10 000 000 - 5 000 000 = 5 000 000 F. Résultat = 4 200 000 - 5 000 000 = -800 000 F (moins-value).",
      calc: true,
      ch: "l2-cessions"
    },
    {
      q: "Lors de la sortie d'actif d'une immobilisation corporelle cédée, quel compte est débité pour enregistrer la Valeur Nette Comptable (VNC) ?",
      o: [
        "822 Produits des cessions d'immobilisations corporelles",
        "6813 Dotations aux amortissements",
        "485 Créances sur cessions d'immobilisations",
        "812 Valeurs comptables des cessions d'immobilisations corporelles"
      ],
      a: 3,
      e: "La sortie de l'actif débite 812 (pour la VNC) et 28x (pour le cumul des amortissements) par le crédit du compte d'immobilisation 2x (pour la valeur d'origine).",
      calc: false,
      ch: "l2-cessions"
    },
    {
      q: "Un véhicule est cédé à crédit pour 5 000 000 F CFA HT (TVA 18 %). Quel montant est porté au débit du compte 485 Créances sur cessions d'immobilisations ?",
      o: [
        "5 000 000 F CFA",
        "5 900 000 F CFA",
        "4 100 000 F CFA",
        "900 000 F CFA"
      ],
      a: 1,
      e: "La créance sur l'acquéreur (485) est toujours enregistrée TTC : 5 000 000 × 1,18 = 5 900 000 F CFA (en contrepartie de 822 pour 5 000 000 F et 4431 pour 900 000 F).",
      calc: true,
      ch: "l2-cessions"
    },

    /* Chapitre 4 : l2-stocks */
    {
      q: "Au 31/12/N, le stock initial de marchandises est de 2 400 000 F et le stock final est de 3 100 000 F. Quel est le solde du compte 6031 Variations des stocks de marchandises ?",
      o: [
        "Solde débiteur de 700 000 F (déstockage)",
        "Solde créditeur de 700 000 F (stockage)",
        "Solde débiteur de 3 100 000 F",
        "Solde créditeur de 2 400 000 F"
      ],
      a: 1,
      e: "6031 est débité du SI (2 400 000) et crédité du SF (3 100 000). Crédit > Débit -> solde créditeur de 700 000 F, ce qui traduit un stockage qui diminue les charges.",
      calc: true,
      ch: "l2-stocks"
    },
    {
      q: "Quelle méthode de valorisation des sorties de stocks est strictement interdite par le SYSCOHADA révisé ?",
      o: [
        "La méthode PEPS (FIFO)",
        "La méthode du CMUP après chaque entrée",
        "La méthode DEPS (LIFO)",
        "La méthode du CMUP de fin de période"
      ],
      a: 2,
      e: "Le SYSCOHADA révisé n'autorise que le CMUP (après chaque entrée ou sur la durée moyenne de stockage) et le PEPS (FIFO). Le DEPS (LIFO) est interdit.",
      calc: false,
      ch: "l2-stocks"
    },
    {
      q: "Un stock initial compte 100 unités à 2 000 F. On enregistre une entrée de 100 unités à 2 600 F. Quel est le CMUP après cette entrée ?",
      o: [
        "2 300 F CFA",
        "2 200 F CFA",
        "2 400 F CFA",
        "2 600 F CFA"
      ],
      a: 0,
      e: "CMUP = (100 × 2 000 + 100 × 2 600) / (100 + 100) = (200 000 + 260 000) / 200 = 460 000 / 200 = 2 300 F CFA.",
      calc: true,
      ch: "l2-stocks"
    },

    /* Chapitre 5 : l2-depreciations */
    {
      q: "Un nouveau client douteux doit 1 180 000 F CFA TTC (TVA 18 %). On estime perdre 30 % de la créance. Quel est le montant de la dépréciation à doter au 31/12/N ?",
      o: [
        "354 000 F CFA",
        "300 000 F CFA",
        "700 000 F CFA",
        "826 000 F CFA"
      ],
      a: 1,
      e: "La dépréciation se calcule sur le montant HT : 1 180 000 / 1,18 = 1 000 000 F HT. Dépréciation = 1 000 000 × 30 % = 300 000 F CFA (Débit 6594 / Crédit 491).",
      calc: true,
      ch: "l2-depreciations"
    },
    {
      q: "En SYSCOHADA révisé, quel couple de comptes utilise-t-on pour constater la dépréciation d'un stock de marchandises au 31/12 ?",
      o: [
        "Débit 6813 / Crédit 391",
        "Débit 6911 / Crédit 391",
        "Débit 6593 / Crédit 391",
        "Débit 6594 / Crédit 491"
      ],
      a: 2,
      e: "Les dépréciations sur stocks (actif circulant) utilisent le compte de charge 6593 (Charges pour dépréciations sur stocks) et le compte 391 (Dépréciations des stocks de marchandises).",
      calc: false,
      ch: "l2-depreciations"
    },
    {
      q: "Lorsqu'une créance douteuse déjà dépréciée devient définitivement irrécouvrable, que devient la dépréciation constituée en N-1 ?",
      o: [
        "Elle est laissée au bilan jusqu'à la clôture suivante",
        "Elle est compensée directement avec le compte 416",
        "Elle est virée au compte 651 Pertes sur créances",
        "Elle est reprise intégralement par le débit de 491 et le crédit de 7594"
      ],
      a: 3,
      e: "La perte étant devenue définitive (constatée en 651 pour le HT et 4431 pour la TVA), la dépréciation antérieure devient sans objet et doit être intégralement reprise (Débit 491 / Crédit 7594).",
      calc: false,
      ch: "l2-depreciations"
    },

    /* Chapitre 6 : l2-provisions */
    {
      q: "Une entreprise est assignée en justice par un salarié pour un litige d'exploitation à plus d'un an. Quelle écriture permet de constituer la provision au 31/12/N ?",
      o: [
        "Débit 6911 / Crédit 191",
        "Débit 6971 / Crédit 194",
        "Débit 6594 / Crédit 491",
        "Débit 854 / Crédit 191"
      ],
      a: 0,
      e: "Un litige prud'homal relève de l'exploitation : la dotation est portée au débit de 6911 (Dotations aux provisions pour risques et charges) et au crédit de 191 (Provisions pour litiges).",
      calc: false,
      ch: "l2-provisions"
    },
    {
      q: "Une provision pour perte de change (compte 194) est ramenée de 1 200 000 F à 750 000 F au 31/12/N. Quelle écriture faut-il passer ?",
      o: [
        "Débit 6971 / Crédit 194 pour 450 000 F",
        "Débit 194 / Crédit 7971 pour 450 000 F",
        "Débit 194 / Crédit 7911 pour 450 000 F",
        "Débit 194 / Crédit 864 pour 750 000 F"
      ],
      a: 1,
      e: "La diminution d'une provision financière (194) de 1 200 000 - 750 000 = 450 000 F donne lieu à une reprise financière : Débit 194 / Crédit 7971.",
      calc: true,
      ch: "l2-provisions"
    },
    {
      q: "Où figurent les provisions pour risques et charges (compte 19x) dans le bilan du SYSCOHADA révisé ?",
      o: [
        "En soustraction à l'Actif immobilisé",
        "Dans les Capitaux propres au Passif",
        "Dans les Dettes financières et ressources assimilées au Passif",
        "Dans la Trésorerie-Passif"
      ],
      a: 2,
      e: "Les provisions pour risques et charges (compte 19) représentent des passifs externes à plus d'un an classés dans les Dettes financières et ressources assimilées au Passif.",
      calc: false,
      ch: "l2-provisions"
    },

    /* Chapitre 7 : l2-regularisations */
    {
      q: "Une prime d'assurance annuelle de 960 000 F CFA couvrant la période du 01/11/N au 31/10/N+1 a été comptabilisée le 01/11/N. Quel montant régulariser en charges constatées d'avance au 31/12/N ?",
      o: [
        "160 000 F CFA",
        "480 000 F CFA",
        "800 000 F CFA",
        "960 000 F CFA"
      ],
      a: 2,
      e: "La part qui concerne l'exercice N+1 va du 01/01/N+1 au 31/10/N+1, soit 10 mois : 960 000 × (10 / 12) = 800 000 F CFA (Débit 476 / Crédit 625).",
      calc: true,
      ch: "l2-regularisations"
    },
    {
      q: "Des marchandises livrées le 28/12/N pour 500 000 F HT (TVA 18 %) n'ont pas encore été facturées par le fournisseur. Quelle écriture passer au 31/12/N ?",
      o: [
        "Débit 476 (500 000) / Crédit 601 (500 000)",
        "Débit 601 (500 000) + Débit 4455 (90 000) / Crédit 408 (590 000)",
        "Débit 601 (590 000) / Crédit 401 (590 000)",
        "Débit 408 (590 000) / Crédit 601 (500 000) + Crédit 4455 (90 000)"
      ],
      a: 1,
      e: "C'est une charge à payer (facture non parvenue) : on débite 601 (500 000 HT) et 4455 (TVA 90 000) par le crédit de 408 Fournisseurs, factures non parvenues (590 000 TTC).",
      calc: false,
      ch: "l2-regularisations"
    },
    {
      q: "À quoi sert l'extourne (contre-passation) effectuée le 01/01/N+1 ?",
      o: [
        "À annuler les dotations aux amortissements de l'exercice N",
        "À répartir le bénéfice net entre les associés",
        "À annuler les écritures de régularisation (CCA, PCA, CAP, PAR) afin d'éviter toute double comptabilisation en N+1",
        "À supprimer les créances irrécouvrables du grand-livre"
      ],
      a: 2,
      e: "L'extourne au 01/01/N+1 contre-passe les écritures de CCA, PCA, CAP et PAR pour solder les comptes 476, 477, 408 et 418 et assurer le bon rattachement des factures définitives en N+1.",
      calc: false,
      ch: "l2-regularisations"
    },

    /* Chapitre 8 : l2-etats-financiers */
    {
      q: "Une entreprise commerciale réalise : Ventes de marchandises = 30 000 000 F, Achats de marchandises = 18 000 000 F, Variation de stocks 6031 = solde débiteur de 1 500 000 F. Quelle est sa Marge Commerciale ?",
      o: [
        "13 500 000 F CFA",
        "12 000 000 F CFA",
        "10 500 000 F CFA",
        "16 500 000 F CFA"
      ],
      a: 2,
      e: "Un solde débiteur de 6031 signifie un déstockage qui augmente le coût d'achat des marchandises vendues : CAMV = 18 000 000 + 1 500 000 = 19 500 000 F. Marge commerciale = 30 000 000 - 19 500 000 = 10 500 000 F CFA.",
      calc: true,
      ch: "l2-etats-financiers"
    },
    {
      q: "Dans le compte de résultat du SYSCOHADA révisé, comment calcule-t-on l'Excédent Brut d'Exploitation (EBE) ?",
      o: [
        "Marge commerciale - Services extérieurs",
        "Valeur ajoutée - Charges de personnel (66)",
        "Résultat d'exploitation - Dotations aux amortissements",
        "Chiffre d'affaires - Achats de marchandises"
      ],
      a: 1,
      e: "EBE = Valeur ajoutée (133) - Charges de personnel (66). Il mesure la richesse dégagée par l'exploitation avant amortissements, provisions et financement.",
      calc: false,
      ch: "l2-etats-financiers"
    },
    {
      q: "Où apparaissent les comptes d'amortissements (28x) et de dépréciations (29x, 39x, 49x) dans le bilan du SYSCOHADA révisé ?",
      o: [
        "Au Passif dans les capitaux propres",
        "Au Passif dans les dettes financières",
        "À l'Actif en déduction, dans la colonne Amortissements et dépréciations",
        "Uniquement dans le compte de résultat"
      ],
      a: 2,
      e: "Bien que leurs soldes soient créditeurs, les comptes 28x, 29x, 39x, 49x et 59x viennent toujours en soustraction à l'Actif pour obtenir la colonne Net.",
      calc: false,
      ch: "l2-etats-financiers"
    }
  ],

  /* -- 12 Vrai ou Faux (0 = Vrai, 1 = Faux) ---------------- */
  trueFalse: [
    {
      q: "En vertu de la convention de prudence, une moins-value latente sur un terrain doit être enregistrée à l'inventaire, tandis qu'une plus-value latente ne doit pas être comptabilisée.",
      a: 0,
      e: "Vrai. La convention de prudence impose de constater toute perte probable (dépréciation) mais interdit d'enregistrer les gains latents non réalisés.",
      ch: "l2-inventaire"
    },
    {
      q: "En amortissement linéaire, le prorata temporis commence toujours à courir à la date de commande du matériel.",
      a: 1,
      e: "Faux. En amortissement linéaire, le point de départ du prorata temporis est la date de mise en service effective du bien (et non la date de commande ou d'acquisition).",
      ch: "l2-amortissements"
    },
    {
      q: "En amortissement dégressif fiscal, on bascule en mode linéaire dès que le taux linéaire sur la durée restante devient supérieur ou égal au taux dégressif.",
      a: 0,
      e: "Vrai. Cette règle permet d'amortir intégralement la valeur nette comptable sur la durée d'utilité exacte sans allonger le plan d'amortissement.",
      ch: "l2-amortissements"
    },
    {
      q: "Lors de la cession d'une immobilisation en cours d'exercice, il est inutile de calculer la dotation complémentaire de l'année de cession puisque le bien sort du patrimoine.",
      a: 1,
      e: "Faux. Il est obligatoire d'enregistrer la dotation complémentaire du 01/01/N jusqu'à la date de cession avant de calculer la VNC et de sortir le bien.",
      ch: "l2-cessions"
    },
    {
      q: "Pour une entreprise commerciale, si le stock final de marchandises est supérieur au stock initial, le compte 6031 présente un solde créditeur qui diminue les charges.",
      a: 0,
      e: "Vrai. Un stock final supérieur au stock initial traduit un stockage : le crédit (SF) dépasse le débit (SI), donc le solde créditeur de 6031 réduit le coût d'achat des marchandises vendues.",
      ch: "l2-stocks"
    },
    {
      q: "Le SYSCOHADA révisé autorise les entités à valoriser leurs sorties de stocks selon la méthode DEPS (Dernier Entré, Premier Sorti / LIFO).",
      a: 1,
      e: "Faux. La méthode DEPS (LIFO) est interdite par le SYSCOHADA révisé ; seules les méthodes CMUP et PEPS (FIFO) sont autorisées.",
      ch: "l2-stocks"
    },
    {
      q: "Le reclassement d'un client ordinaire en client douteux (416 / 411) s'effectue sur le montant TTC, alors que le calcul de sa dépréciation (6594 / 491) s'effectue sur le montant HT.",
      a: 0,
      e: "Vrai. Le compte client porte une créance TTC, donc le reclassement se fait TTC ; en revanche, la TVA étant récupérable en cas d'irrécouvrabilité définitive, la perte probable se calcule sur le montant HT.",
      ch: "l2-depreciations"
    },
    {
      q: "Le SYSCOHADA révisé maintient les provisions pour grosses réparations au compte 198 afin d'anticiper les travaux futurs sur les bâtiments.",
      a: 1,
      e: "Faux. Le SYSCOHADA révisé (2017) a supprimé les provisions pour grosses réparations et les a remplacées par l'approche par composants.",
      ch: "l2-provisions"
    },
    {
      q: "Lorsqu'un litige provisionné aboutit à une condamnation, l'entité enregistre la charge réelle par nature et reprend intégralement la provision devenue sans objet.",
      a: 0,
      e: "Vrai. On ne débite jamais le compte 191 par le crédit de la banque : on comptabilise la charge réelle (658 ou 831) contre 521, puis on reprend la provision par 191 / 7911 (ou 864).",
      ch: "l2-provisions"
    },
    {
      q: "Les charges constatées d'avance (476) et les produits constatés d'avance (477) s'enregistrent pour leur montant TTC au 31 décembre.",
      a: 1,
      e: "Faux. Les CCA (476) et PCA (477) s'enregistrent toujours pour leur montant HT, car la TVA a déjà été comptabilisée sur la facture d'origine.",
      ch: "l2-regularisations"
    },
    {
      q: "Au 01/01/N+1, les écritures de charges à payer et de produits à recevoir doivent être extournées (contre-passées) pour éviter les doublons avec les factures reçues ou émises en N+1.",
      a: 0,
      e: "Vrai. L'extourne solde immédiatement les comptes 408, 418, 4455 et 4435 et neutralise l'enregistrement des factures définitives relatives à l'exercice N.",
      ch: "l2-regularisations"
    },
    {
      q: "Dans le compte de résultat du SYSCOHADA révisé, le Résultat des Activités Ordinaires (RAO) est égal à la somme du Résultat d'Exploitation et du Résultat HAO.",
      a: 1,
      e: "Faux. Le RAO est égal à la somme du Résultat d'Exploitation (135) et du Résultat Financier (136). Le Résultat HAO (138) s'ajoute ensuite pour former le Résultat Net avant impôt.",
      ch: "l2-etats-financiers"
    }
  ],

  /* -- 8 Questions directes (1 par chapitre) --------------- */
  directQuestions: [
    {
      q: "Expliquez la différence entre inventaire physique et inventaire comptable, et citez trois principes comptables qui justifient les travaux d'inventaire.",
      r: "L'inventaire physique (extracomptable) consiste à recenser et compter matériellement tous les éléments du patrimoine au 31/12 (stocks, immobilisations, caisse, rapprochement bancaire, revue des clients et litiges). L'inventaire comptable consiste à traduire ces constats dans le journal par des écritures de régularisation (amortissements, variations de stocks, dépréciations, provisions, régularisations de charges et produits).\nPrincipes comptables clés : la spécialisation des exercices (rattacher à chaque année ses propres charges et produits), la prudence (constater les pertes probables sans anticiper les gains latents) et la continuité d'exploitation (ou coût historique et permanence des méthodes).",
      keywords: ["physique", "comptable", "specialisation", "prudence", "continuite", "regularisation"],
      ch: "l2-inventaire"
    },
    {
      q: "Comparez les règles de calcul de l'amortissement linéaire et de l'amortissement dégressif fiscal (point de départ, prorata, base de calcul et fin de plan).",
      r: "En amortissement linéaire : le point de départ est la date de mise en service, le prorata se calcule en jours sur 360 jours, la base est constante (V0 - valeur résiduelle) et le plan s'étale sur n+1 exercices civils en cas de mise en service en cours d'année.\nEn amortissement dégressif fiscal : le point de départ est le 1er jour du mois d'acquisition, le prorata se compte en mois entiers sur 12, le taux est le taux linéaire multiplié par un coefficient (1,5 ; 2 ; 2,5 selon la durée), la base est la VNC en début d'exercice, et l'on bascule en linéaire dès que 100 / années restantes >= taux dégressif afin que le plan tienne sur exactement n exercices.",
      keywords: ["mise en service", "jours", "mois", "coefficient", "vnc", "bascule", "lineaire"],
      ch: "l2-amortissements"
    },
    {
      q: "Décrivez les trois étapes comptables obligatoires lors de la cession en cours d'exercice d'une immobilisation corporelle amortissable, en précisant les numéros de comptes SYSCOHADA.",
      r: "1. Dotation complémentaire aux amortissements du 01/01/N à la date de cession : Débit 6813 / Crédit 28xx.\n2. Sortie de l'immobilisation du patrimoine : Débit 812 (VNC) et Débit 28xx (cumul total des amortissements, dotation complémentaire comprise) / Crédit 2xxx (valeur d'origine).\n3. Constatation du prix de cession : Débit 485 (à crédit) ou 521 (au comptant) pour le TTC / Crédit 822 (prix de cession HT) et Crédit 4431 (TVA facturée si applicable). Le résultat de cession vaut 822 - 812 (plus-value si positif, moins-value si négatif).",
      keywords: ["dotation complementaire", "6813", "812", "822", "485", "vnc", "plus-value"],
      ch: "l2-cessions"
    },
    {
      q: "Comment comptabilise-t-on les variations de stocks en inventaire intermittent au 31/12 pour les marchandises et pour les produits finis ? Précisez le sens du solde en cas de stockage.",
      r: "En inventaire intermittent au 31/12, on passe deux écritures :\n1. Annulation du stock initial (SI) : Débit 6031 / Crédit 311 (marchandises) et Débit 736 / Crédit 361 (produits finis).\n2. Constatation du stock final (SF) : Débit 311 / Crédit 6031 (marchandises) et Débit 361 / Crédit 736 (produits finis).\nEn cas de stockage (SF > SI), les deux comptes présentent un solde créditeur : pour 6031 (classe 6), ce solde créditeur diminue les charges ; pour 736 (classe 7), il augmente les produits (production stockée positive).",
      keywords: ["6031", "736", "annulation", "stock initial", "stock final", "crediteur", "stockage"],
      ch: "l2-stocks"
    },
    {
      q: "Quelles sont les étapes comptables à suivre au 31/12/N lorsqu'une créance douteuse déjà dépréciée en N-1 devient définitivement irrécouvrable ? (TVA 18 %).",
      r: "Lorsque la créance douteuse devient définitivement irrécouvrable :\n1. Constatation de la perte définitive et régularisation de la TVA : Débit 651 (Pertes sur créances clients) pour le montant HT et Débit 4431 (TVA facturée) pour la TVA à 18 %, par le crédit de 416 (Clients, créances litigieuses ou douteuses) pour le montant TTC.\n2. Reprise intégrale de la dépréciation antérieure devenue sans objet : Débit 491 (Dépréciations des comptes clients) / Crédit 7594 (Reprises de charges pour dépréciations sur créances).",
      keywords: ["651", "4431", "416", "ht", "tva", "491", "7594", "reprise"],
      ch: "l2-depreciations"
    },
    {
      q: "Citez les trois conditions cumulatives requises par le SYSCOHADA révisé pour constituer une provision pour risques et charges, et indiquez les comptes de dotation et de reprise selon la nature du risque.",
      r: "Trois conditions cumulatives : (1) existence d'une obligation actuelle (juridique ou implicite) résultant d'un événement passé antérieur à la clôture ; (2) sortie probable de ressources sans contrepartie équivalente ; (3) estimation fiable du montant de l'obligation.\nComptes de dotation et reprise (en contrepartie de 19x) : Exploitation -> 6911 / 7911 ; Financière -> 6971 / 7971 ; Hors Activités Ordinaires (HAO) -> 854 / 864.",
      keywords: ["obligation", "evenement passe", "sortie probable", "estimation fiable", "6911", "6971", "854"],
      ch: "l2-provisions"
    },
    {
      q: "Expliquez la différence entre une charge constatée d'avance (CCA) et une charge à payer (CAP), en donnant pour chacune un exemple et son schéma d'écriture au 31/12/N.",
      r: "Une charge constatée d'avance (CCA) est une charge déjà comptabilisée en N mais qui concerne l'exercice N+1 (ex. prime d'assurance annuelle payée le 01/10/N). On l'exclut des charges de N pour son montant HT : Débit 476 / Crédit 6xx (ex. 625).\nUne charge à payer (CAP) est une charge consommée en N dont la facture n'est pas encore parvenue au 31/12/N (ex. livraison de marchandises reçue le 28/12 sans facture). On la rattache à N : Débit 6xx (HT) + Débit 4455 (TVA) / Crédit 408 (TTC). Toutes deux sont extournées le 01/01/N+1.",
      keywords: ["476", "408", "ht", "4455", "specialisation", "extourne"],
      ch: "l2-regularisations"
    },
    {
      q: "Listez dans l'ordre les principaux Soldes Significatifs de Gestion (SIG) du compte de résultat en liste du SYSCOHADA révisé et indiquez comment se présente l'Actif du bilan après inventaire.",
      r: "Les Soldes Significatifs de Gestion en cascade sont : 1. Marge commerciale (132), 2. Valeur ajoutée (133), 3. Excédent Brut d'Exploitation - EBE (134), 4. Résultat d'exploitation (135), 5. Résultat financier (136), 6. Résultat des Activités Ordinaires - RAO (137), 7. Résultat Hors Activités Ordinaires - RHAO (138), 8. Résultat Net (131 bénéfice ou 139 perte).\nÀ l'Actif du bilan, chaque poste est présenté en 3 colonnes : Brut (coût d'entrée), Amortissements et Dépréciations (28x, 29x, 39x, 49x, 59x en soustraction) et Net (Brut - Amortissements et Dépréciations).",
      keywords: ["marge commerciale", "valeur ajoutee", "ebe", "rao", "rhao", "resultat net", "brut", "net"],
      ch: "l2-etats-financiers"
    }
  ],

  /* -- 4 Exercices de journal équilibrés ------------------- */
  exercises: [
    {
      id: "l2-ex-amort",
      type: "journal",
      ch: "l2-cessions",
      title: "Amortissement linéaire et cession d'un véhicule",
      source: "Comptabilité Générale II",
      level: 2,
      context: "<p>La société Bénin-Transport clôture son exercice le 31/12/N (TVA 18 %). Elle vous confie deux opérations d'inventaire :</p><ul><li>Un matériel informatique (<code>2442</code>) acquis et mis en service le <strong>01/07/N</strong> pour <strong>2 400 000 F CFA HT</strong>, amorti en linéaire sur <strong>4 ans</strong> (taux 25 %).</li><li>Un camion (<code>245</code>) acquis le <strong>01/01/N-2</strong> pour <strong>12 000 000 F CFA HT</strong>, amorti en linéaire sur <strong>5 ans</strong> (taux 20 %), cédé à crédit le <strong>30/06/N</strong> pour <strong>6 500 000 F CFA HT</strong> (TVA 18 % = 1 170 000 F, TTC = 7 670 000 F). Aucune écriture n'a encore été passée pour cette cession.</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Dotation aux amortissements du matériel informatique (mis en service le 01/07/N, 6 mois sur 4 ans).",
          lines: [
            { a: "6813", l: "Dotations aux amortissements des immobilisations corporelles", d: 300000 },
            { a: "2844", l: "Amortissements du matériel et mobilier", c: 300000 }
          ],
          note: "Annuité complète = 2 400 000 × 25 % = 600 000 F. Prorata de 6 mois (180/360) = 300 000 F CFA."
        },
        {
          date: "30/06",
          text: "Dotation complémentaire aux amortissements du camion cédé le 30/06/N (6 mois de N).",
          lines: [
            { a: "6813", l: "Dotations aux amortissements des immobilisations corporelles", d: 1200000 },
            { a: "2845", l: "Amortissements du matériel de transport", c: 1200000 }
          ],
          note: "Annuité complète = 12 000 000 × 20 % = 2 400 000 F. Du 01/01/N au 30/06/N (6 mois) : 2 400 000 × 6/12 = 1 200 000 F CFA."
        },
        {
          date: "30/06",
          text: "Sortie de l'actif du camion cédé (V0 = 12 000 000 F, cumul amortissements sur 2,5 ans = 6 000 000 F, VNC = 6 000 000 F).",
          lines: [
            { a: "812", l: "Valeurs comptables des cessions d'immobilisations corporelles", d: 6000000 },
            { a: "2845", l: "Amortissements du matériel de transport", d: 6000000 },
            { a: "245", l: "Matériel de transport", c: 12000000 }
          ],
          note: "Amortissements antérieurs (2 ans) = 4 800 000 F + dotation complémentaire = 1 200 000 F -> cumul 6 000 000 F. VNC = 12 000 000 - 6 000 000 = 6 000 000 F."
        },
        {
          date: "30/06",
          text: "Constatation du prix de cession à crédit du camion (6 500 000 F HT + TVA 18 % = 7 670 000 F TTC).",
          lines: [
            { a: "485", l: "Créances sur cessions d'immobilisations", d: 7670000 },
            { a: "822", l: "Produits des cessions d'immobilisations corporelles", c: 6500000 },
            { a: "4431", l: "TVA facturée sur ventes", c: 1170000 }
          ],
          note: "Résultat de cession = 6 500 000 (822) - 6 000 000 (812) = +500 000 F CFA (plus-value de cession)."
        }
      ]
    },
    {
      id: "l2-ex-creances",
      type: "journal",
      ch: "l2-depreciations",
      title: "Créances douteuses et créance irrécouvrable",
      source: "Comptabilité Générale II",
      level: 2,
      context: "<p>Au 31/12/N (TVA 18 %), la société Littoral-Distribution régularise deux dossiers clients :</p><ul><li><strong>Client Mensah</strong> (nouveau douteux) : créance de <strong>708 000 F CFA TTC</strong> (600 000 F HT). La perte probable est estimée à <strong>35 %</strong>.</li><li><strong>Client Houngbo</strong> (déjà douteux en N-1) : créance de <strong>590 000 F CFA TTC</strong> (500 000 F HT, TVA 90 000 F), dépréciée au 31/12/N-1 pour <strong>250 000 F</strong>. Il est déclaré définitivement insolvable au 31/12/N.</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Reclassement du client ordinaire Mensah en client douteux pour le montant TTC (708 000 F).",
          lines: [
            { a: "416", l: "Clients, créances litigieuses ou douteuses", d: 708000 },
            { a: "411", l: "Clients", c: 708000 }
          ],
          note: "Le reclassement s'effectue toujours sur le montant TTC figurant au compte 411."
        },
        {
          date: "31/12",
          text: "Constitution de la dépréciation sur le client Mensah (35 % de 600 000 F HT = 210 000 F).",
          lines: [
            { a: "6594", l: "Charges pour dépréciations sur créances", d: 210000 },
            { a: "491", l: "Dépréciations des comptes clients", c: 210000 }
          ],
          note: "Base HT = 708 000 / 1,18 = 600 000 F. Dépréciation = 600 000 × 35 % = 210 000 F CFA."
        },
        {
          date: "31/12",
          text: "Constatation de la perte définitive sur le client Houngbo (500 000 F HT) et régularisation de la TVA (90 000 F).",
          lines: [
            { a: "651", l: "Pertes sur créances clients", d: 500000 },
            { a: "4431", l: "TVA facturée sur ventes", d: 90000 },
            { a: "416", l: "Clients, créances litigieuses ou douteuses", c: 590000 }
          ],
          note: "Le compte 416 est soldé pour le TTC (590 000 F) ; la perte nette est portée en 651 (500 000 F HT) et la TVA de 90 000 F est régularisée au débit de 4431."
        },
        {
          date: "31/12",
          text: "Reprise intégrale de la dépréciation antérieure sur le client Houngbo (250 000 F) devenue sans objet.",
          lines: [
            { a: "491", l: "Dépréciations des comptes clients", d: 250000 },
            { a: "7594", l: "Reprises de charges pour dépréciations sur créances", c: 250000 }
          ],
          note: "Une créance devenue définitivement irrécouvrable ne peut plus conserver de dépréciation au bilan."
        }
      ]
    },
    {
      id: "l2-ex-regul",
      type: "journal",
      ch: "l2-regularisations",
      title: "Régularisations de charges et de produits au 31/12",
      source: "Comptabilité Générale II",
      level: 2,
      context: "<p>Au 31/12/N (TVA 18 %), enregistrez les écritures de régularisation suivantes pour la société Zou-Services :</p><ul><li>Prime d'assurance annuelle de <strong>480 000 F CFA</strong> (exonérée de TVA) payée le 01/10/N pour la période du 01/10/N au 30/09/N+1.</li><li>Loyer d'un entrepôt sous-loué encaissé d'avance le 01/12/N pour le trimestre décembre N à février N+1 : <strong>300 000 F CFA HT</strong>.</li><li>Facture d'électricité consommée en décembre N non encore reçue, estimée à <strong>150 000 F CFA HT</strong> (TVA 18 % = 27 000 F, TTC = 177 000 F).</li><li>Prestation de conseil réalisée en décembre N non encore facturée au client : <strong>400 000 F CFA HT</strong> (TVA 18 % = 72 000 F, TTC = 472 000 F).</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Charge constatée d'avance : 9 mois d'assurance concernant l'exercice N+1 (480 000 × 9/12).",
          lines: [
            { a: "476", l: "Charges constatées d'avance", d: 360000 },
            { a: "625", l: "Primes d'assurance", c: 360000 }
          ],
          note: "La part N+1 (janvier à septembre N+1 = 9 mois) est exclue des charges de N pour son montant HT."
        },
        {
          date: "31/12",
          text: "Produit constaté d'avance : 2 mois de loyer (janvier et février N+1) encaissés d'avance (300 000 × 2/3).",
          lines: [
            { a: "7073", l: "Locations", d: 200000 },
            { a: "477", l: "Produits constatés d'avance", c: 200000 }
          ],
          note: "Les 2 mois concernant N+1 sont retirés des produits de N pour leur montant HT."
        },
        {
          date: "31/12",
          text: "Charge à payer : consommation d'électricité de décembre N non facturée (150 000 F HT + TVA 27 000 F).",
          lines: [
            { a: "6052", l: "Fournitures non stockables - Électricité", d: 150000 },
            { a: "4455", l: "TVA récupérable sur factures non parvenues", d: 27000 },
            { a: "408", l: "Fournisseurs, factures non parvenues", c: 177000 }
          ],
          note: "La facture non parvenue inclut la TVA provisoire au débit du compte 4455."
        },
        {
          date: "31/12",
          text: "Produit à recevoir : prestation de conseil achevée en décembre N non facturée (400 000 F HT + TVA 72 000 F).",
          lines: [
            { a: "4181", l: "Clients, factures à établir", d: 472000 },
            { a: "706", l: "Services vendus", c: 400000 },
            { a: "4435", l: "TVA sur factures à établir", c: 72000 }
          ],
          note: "La facture à établir rattache le chiffre d'affaires HT à N et enregistre la TVA provisoire en 4435."
        }
      ]
    },
    {
      id: "l2-ex-stocks",
      type: "journal",
      ch: "l2-stocks",
      title: "Variations et dépréciation des stocks au 31/12",
      source: "Comptabilité Générale II",
      level: 2,
      context: "<p>Au 31/12/N, la société Borgou-Agro (inventaire intermittent) présente les informations suivantes sur ses stocks :</p><ul><li><strong>Marchandises (311)</strong> : Stock initial = <strong>2 600 000 F</strong> ; Stock final = <strong>2 950 000 F</strong>. Dépréciation existante sur SI (<code>391</code>) = <strong>120 000 F</strong> ; dépréciation nécessaire sur SF = <strong>180 000 F</strong>.</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Annulation du stock initial de marchandises (2 600 000 F).",
          lines: [
            { a: "6031", l: "Variations des stocks de marchandises", d: 2600000 },
            { a: "311", l: "Marchandises", c: 2600000 }
          ],
          note: "Première écriture obligatoire en inventaire intermittent pour solder le stock initial."
        },
        {
          date: "31/12",
          text: "Constatation du stock final de marchandises issu de l'inventaire physique (2 950 000 F).",
          lines: [
            { a: "311", l: "Marchandises", d: 2950000 },
            { a: "6031", l: "Variations des stocks de marchandises", c: 2950000 }
          ],
          note: "Le solde de 6031 est créditeur de 350 000 F (stockage qui réduit les charges)."
        },
        {
          date: "31/12",
          text: "Annulation (reprise) de la dépréciation du stock initial de marchandises (120 000 F).",
          lines: [
            { a: "391", l: "Dépréciations des stocks de marchandises", d: 120000 },
            { a: "7593", l: "Reprises de charges pour dépréciations sur stocks", c: 120000 }
          ],
          note: "Comme le stock initial a été annulé, sa dépréciation antérieure doit être intégralement reprise."
        },
        {
          date: "31/12",
          text: "Constatation de la dépréciation du stock final de marchandises (180 000 F).",
          lines: [
            { a: "6593", l: "Charges pour dépréciations sur stocks", d: 180000 },
            { a: "391", l: "Dépréciations des stocks de marchandises", c: 180000 }
          ],
          note: "Au bilan, le stock de marchandises apparaîtra pour 2 950 000 (Brut) - 180 000 (Dépréciation) = 2 770 000 F (Net)."
        }
      ]
    },
    {
      id: "l2-ex-rapprochement",
      type: "journal",
      ch: "l2-inventaire",
      title: "État de rapprochement bancaire et écritures de régularisation",
      source: "Sujet type UAC / ENEAM",
      level: 2,
      context: "<p>Au 31/12/N, la comparaison du compte <code>521 Banques locales</code> (solde débiteur <strong>1 420 000 F CFA</strong>) et du relevé bancaire fait apparaître les opérations non encore enregistrées en comptabilité :</p><ul><li>Virement reçu directement du client Kora : <strong>350 000 F CFA</strong>.</li><li>Frais de tenue de compte prélevés par la banque : <strong>18 000 F CFA</strong> (exonérés de TVA).</li><li>Intérêts créditeurs servis par la banque : <strong>24 000 F CFA</strong>.</li><li>Prélèvement automatique de la facture d'eau (fournisseur SONEB déjà comptabilisé) : <strong>46 000 F CFA</strong>.</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Enregistrement du virement reçu du client Kora (350 000 F) et des intérêts créditeurs (24 000 F).",
          lines: [
            { a: "521", l: "Banques locales", d: 374000 },
            { a: "411", l: "Clients", c: 350000 },
            { a: "771", l: "Intérêts de prêts et créances diverses", c: 24000 }
          ],
          note: "Les opérations portées au crédit du relevé bancaire augmentent le solde débiteur du compte 521 chez l'entité."
        },
        {
          date: "31/12",
          text: "Enregistrement des frais bancaires (18 000 F) et du prélèvement fournisseur SONEB (46 000 F).",
          lines: [
            { a: "631", l: "Frais bancaires", d: 18000 },
            { a: "401", l: "Fournisseurs, dettes en compte", d: 46000 },
            { a: "521", l: "Banques locales", c: 64000 }
          ],
          note: "Solde comptable rapproché final : 1 420 000 + 374 000 - 64 000 = 1 730 000 F CFA (débiteur)."
        }
      ]
    },
    {
      id: "l2-ex-amort-degressif",
      type: "journal",
      ch: "l2-amortissements",
      title: "Amortissement dégressif fiscal & amortissement dérogatoire",
      source: "Sujet type FASEG / BTS",
      level: 2,
      context: "<p>Le 01/01/N, la société Atlantique Industrie acquiert une machine industrielle neuve pour <strong>10 000 000 F CFA HT</strong>, amortissable sur <strong>5 ans</strong> (taux linéaire 20 %, coefficient dégressif fiscal 2 → taux dégressif 40 %). Au 31/12/N :</p><ul><li>Annuité économique (linéaire) : 10 000 000 × 20 % = <strong>2 000 000 F CFA</strong>.</li><li>Annuité fiscale (dégressive) : 10 000 000 × 40 % = <strong>4 000 000 F CFA</strong>.</li><li>Complément dérogatoire (fiscal − économique) : <strong>2 000 000 F CFA</strong>.</li></ul>",
      ops: [
        {
          date: "31/12",
          text: "Dotation aux amortissements économiques (linéaires) de la machine industrielle (2 000 000 F).",
          lines: [
            { a: "6813", l: "Dotations aux amortissements des immobilisations corporelles", d: 2000000 },
            { a: "2841", l: "Amortissements du matériel et outillage industriel", c: 2000000 }
          ],
          note: "En SYSCOHADA révisé, l'amortissement comptable au bilan (2841) reflète toujours la consommation économique linéaire."
        },
        {
          date: "31/12",
          text: "Dotation à l'amortissement dérogatoire (fraction fiscale excédentaire de 2 000 000 F).",
          lines: [
            { a: "851", l: "Dotations aux provisions réglementées", d: 2000000 },
            { a: "151", l: "Amortissements dérogatoires", c: 2000000 }
          ],
          note: "L'excédent fiscal (4 000 000 - 2 000 000) est inscrit en provisions réglementées (151) par le débit de 851 (HAO)."
        }
      ]
    }
  ],

  /* -- 12 Termes du glossaire ------------------------------ */
  glossary: [
    {
      term: "Amortissement",
      def: "Répartition systématique du montant amortissable d'une immobilisation sur sa durée d'utilité selon un plan d'amortissement défini dès l'entrée du bien."
    },
    {
      term: "Approche par composants",
      def: "Règle du SYSCOHADA révisé imposant de comptabiliser et d'amortir séparément les éléments significatifs d'une immobilisation ayant des durées d'utilité distinctes de la structure principale."
    },
    {
      term: "Balance avant inventaire",
      def: "Balance générale établie au 31 décembre à partir des seules opérations courantes de l'exercice, avant l'enregistrement des écritures de régularisation."
    },
    {
      term: "Charge constatée d'avance (CCA)",
      def: "Charge enregistrée durant l'exercice N mais correspondant à un bien ou service qui sera consommé durant l'exercice N+1 ; régularisée HT au débit du compte 476."
    },
    {
      term: "CMUP (Coût Moyen Unitaire Pondéré)",
      def: "Méthode autorisée d'évaluation des stocks consistant à calculer un coût unitaire moyen pondéré par les quantités, soit après chaque entrée, soit en fin de période."
    },
    {
      term: "Dépréciation",
      def: "Constatation comptable d'une perte de valeur probable et réversible d'un élément d'actif (immobilisation 29x, stock 39x, créance 49x) lorsque sa valeur actuelle est inférieure à sa valeur nette comptable."
    },
    {
      term: "Excédent Brut d'Exploitation (EBE)",
      def: "Solde significatif de gestion (compte 134) égal à la Valeur ajoutée diminuée des charges de personnel ; il mesure la performance économique pure de l'exploitation."
    },
    {
      term: "Extourne (contre-passation)",
      def: "Écriture passée au 1er janvier N+1 exactement en sens inverse des écritures de régularisation (CCA, PCA, CAP, PAR) du 31/12/N afin d'éviter toute double comptabilisation."
    },
    {
      term: "Inventaire intermittent",
      def: "Méthode de suivi comptable des stocks dans laquelle les comptes de la classe 3 ne sont mis à jour qu'une fois par an au 31/12 par annulation du stock initial et constatation du stock final."
    },
    {
      term: "PEPS (FIFO)",
      def: "Méthode « Premier Entré, Premier Sorti » d'évaluation des stocks selon laquelle les lots les plus anciens sortent en priorité et le stock final est valorisé aux coûts des entrées les plus récentes."
    },
    {
      term: "Provision pour risques et charges",
      def: "Passif externe (compte 19x) dont l'échéance ou le montant n'est pas fixé de façon précise, constitué pour couvrir une obligation probable née d'un événement passé."
    },
    {
      term: "Valeur Nette Comptable (VNC)",
      def: "Valeur résiduelle comptable d'une immobilisation à une date donnée, égale à la valeur d'origine diminuée du cumul des amortissements (et dépréciations éventuelles)."
    }
  ],

  /* -- 6 Pièges d'examen classiques ------------------------ */
  traps: [
    {
      title: "Base HT vs TTC des créances douteuses",
      trap: "Calculer la dépréciation d'une créance douteuse directement sur le montant TTC du compte client.",
      rule: "Le reclassement (416 / 411) se fait sur le montant TTC, mais la dépréciation (6594 / 491) et la perte définitive (651) se calculent toujours sur le montant HT (= TTC / 1,18 au Bénin)."
    },
    {
      title: "Oubli de la dotation complémentaire lors d'une cession",
      trap: "Calculer la VNC d'un bien cédé en cours d'année en utilisant uniquement les amortissements arrêtés au 31/12/N-1.",
      rule: "Il faut toujours enregistrer d'abord la dotation complémentaire du 01/01/N à la date de cession (6813 / 28x), puis inclure cette dotation dans le cumul 28x soldé lors de la sortie."
    },
    {
      title: "Mauvaise période retenue pour une CCA ou un PCA",
      trap: "Porter au compte 476 ou 477 la part de charge ou de produit consommée en N au lieu de la part concernant N+1.",
      rule: "Les comptes 476 (CCA) et 477 (PCA) enregistrent exclusivement la quote-part HT qui concerne l'exercice suivant (N+1) afin de la retirer du résultat de N."
    },
    {
      title: "Sens du solde du compte 6031 dans la Marge Commerciale",
      trap: "Additionner systématiquement le compte 6031 aux achats sans vérifier si son solde est débiteur ou créditeur.",
      rule: "Un solde débiteur de 6031 (SI > SF, déstockage) s'ajoute aux achats ; un solde créditeur de 6031 (SF > SI, stockage) se retranche des achats."
    },
    {
      title: "Taux de récupération confondu avec le taux de perte",
      trap: "Appliquer 70 % de dépréciation lorsque l'énoncé indique « on espère récupérer 70 % de la créance ».",
      rule: "Si l'on espère encaisser 70 %, la perte probable à déprécier est le complément à 100 %, soit 30 % de la créance HT."
    },
    {
      title: "Inscription des amortissements et dépréciations au Passif",
      trap: "Placer les comptes 28x, 29x, 39x ou 49x au Passif du bilan parce que leur solde est créditeur.",
      rule: "Dans le bilan du SYSCOHADA révisé, les comptes d'amortissements et de dépréciations d'actifs figurent toujours en soustraction à l'Actif (colonne Amortissements et dépréciations)."
    }
  ],

  /* -- Comptes complémentaires de 2e année ----------------- */
  extraAccounts: [
    { n: "131", l: "Résultat net : bénéfice", c: 1 },
    { n: "132", l: "Marge commerciale (MC)", c: 1 },
    { n: "133", l: "Valeur ajoutée (VA)", c: 1 },
    { n: "134", l: "Excédent brut d'exploitation (EBE)", c: 1 },
    { n: "135", l: "Résultat d'exploitation (RE)", c: 1 },
    { n: "136", l: "Résultat financier (RF)", c: 1 },
    { n: "137", l: "Résultat des activités ordinaires (RAO)", c: 1 },
    { n: "138", l: "Résultat hors activités ordinaires (RHAO)", c: 1 },
    { n: "139", l: "Résultat net : perte", c: 1 },
    { n: "151", l: "Amortissements dérogatoires", c: 1 },
    { n: "166", l: "Intérêts courus sur emprunts et dettes assimilées", c: 1 },
    { n: "191", l: "Provisions pour litiges", c: 1 },
    { n: "192", l: "Provisions pour garanties données aux clients", c: 1 },
    { n: "194", l: "Provisions pour pertes de change", c: 1 },
    { n: "195", l: "Provisions pour impôts", c: 1 },
    { n: "196", l: "Provisions pour pensions et obligations similaires", c: 1 },
    { n: "197", l: "Provisions pour restructuration", c: 1 },
    { n: "281", l: "Amortissements des immobilisations incorporelles", c: 2 },
    { n: "283", l: "Amortissements des bâtiments, installations techniques et agencements", c: 2 },
    { n: "2841", l: "Amortissements du matériel et outillage industriel et commercial", c: 2 },
    { n: "2844", l: "Amortissements du matériel et mobilier", c: 2 },
    { n: "2845", l: "Amortissements du matériel de transport", c: 2 },
    { n: "291", l: "Dépréciations des immobilisations incorporelles", c: 2 },
    { n: "292", l: "Dépréciations des terrains", c: 2 },
    { n: "296", l: "Dépréciations des titres de participation", c: 2 },
    { n: "391", l: "Dépréciations des stocks de marchandises", c: 3 },
    { n: "392", l: "Dépréciations des stocks de matières premières", c: 3 },
    { n: "396", l: "Dépréciations des stocks de produits finis", c: 3 },
    { n: "408", l: "Fournisseurs, factures non parvenues", c: 4 },
    { n: "4098", l: "Fournisseurs, rabais, remises, ristournes et autres avoirs à obtenir", c: 4 },
    { n: "416", l: "Clients, créances litigieuses ou douteuses", c: 4 },
    { n: "418", l: "Clients, produits à recevoir", c: 4 },
    { n: "4181", l: "Clients, factures à établir", c: 4 },
    { n: "428", l: "Personnel, charges à payer et produits à recevoir", c: 4 },
    { n: "438", l: "Organismes sociaux, charges à payer et produits à recevoir", c: 4 },
    { n: "4435", l: "État, TVA sur factures à établir", c: 4 },
    { n: "4455", l: "État, TVA récupérable sur factures non parvenues", c: 4 },
    { n: "4486", l: "État, charges à payer", c: 4 },
    { n: "4487", l: "État, produits à recevoir", c: 4 },
    { n: "476", l: "Charges constatées d'avance", c: 4 },
    { n: "477", l: "Produits constatés d'avance", c: 4 },
    { n: "485", l: "Créances sur cessions d'immobilisations", c: 4 },
    { n: "491", l: "Dépréciations des comptes clients", c: 4 },
    { n: "499", l: "Provisions pour risques à court terme", c: 4 },
    { n: "6031", l: "Variations des stocks de marchandises", c: 6 },
    { n: "6032", l: "Variations des stocks de matières premières et fournitures liées", c: 6 },
    { n: "6033", l: "Variations des stocks d'autres approvisionnements", c: 6 },
    { n: "651", l: "Pertes sur créances clients et autres débiteurs", c: 6 },
    { n: "6593", l: "Charges pour dépréciations sur stocks", c: 6 },
    { n: "6594", l: "Charges pour dépréciations sur créances", c: 6 },
    { n: "6812", l: "Dotations aux amortissements des immobilisations incorporelles", c: 6 },
    { n: "6813", l: "Dotations aux amortissements des immobilisations corporelles", c: 6 },
    { n: "6911", l: "Dotations aux provisions pour risques et charges", c: 6 },
    { n: "6914", l: "Dotations aux dépréciations des immobilisations corporelles", c: 6 },
    { n: "6971", l: "Dotations aux provisions pour risques et charges financiers", c: 6 },
    { n: "6972", l: "Dotations aux dépréciations des immobilisations financières", c: 6 },
    { n: "734", l: "Variations des stocks de produits en cours", c: 7 },
    { n: "736", l: "Variations des stocks de produits finis", c: 7 },
    { n: "7593", l: "Reprises de charges pour dépréciations sur stocks", c: 7 },
    { n: "7594", l: "Reprises de charges pour dépréciations sur créances", c: 7 },
    { n: "7911", l: "Reprises de provisions pour risques et charges", c: 7 },
    { n: "7914", l: "Reprises de dépréciations des immobilisations corporelles", c: 7 },
    { n: "7971", l: "Reprises de provisions pour risques et charges financiers", c: 7 },
    { n: "812", l: "Valeurs comptables des cessions d'immobilisations corporelles", c: 8 },
    { n: "822", l: "Produits des cessions d'immobilisations corporelles", c: 8 },
    { n: "851", l: "Dotations aux provisions réglementées", c: 8 },
    { n: "854", l: "Dotations aux provisions pour risques et charges HAO", c: 8 },
    { n: "864", l: "Reprises de provisions pour risques et charges HAO", c: 8 },
    { n: "891", l: "Impôts sur les bénéfices de l'exercice", c: 8 }
  ],

  /* -- Cas pratique de synthèse (8 points) ----------------- */
  examCase: {
    statement: `<p><strong>Cas pratique de synthèse (8 points) — Travaux d'inventaire au 31/12/N</strong></p>
<p>La société <strong>Ouidah-Logistique</strong> (entreprise commerciale soumise au SYSCOHADA révisé, TVA 18 %) clôture son exercice comptable le <strong>31 décembre N</strong>. À partir des données d'inventaire ci-dessous, il vous est demandé de procéder aux calculs préparatoires et de passer les écritures de régularisation nécessaires au journal.</p>
<ol>
  <li><strong>Amortissement d'une machine industrielle (241)</strong> : acquise et mise en service le <strong>01/04/N</strong> pour <strong>8 000 000 F CFA HT</strong>, amortie selon le mode linéaire sur <strong>5 ans</strong> (valeur résiduelle nulle).</li>
  <li><strong>Cession d'un véhicule utilitaire (245)</strong> : acquis et mis en service le <strong>01/01/N-2</strong> pour <strong>10 000 000 F CFA HT</strong>, amorti en linéaire sur <strong>5 ans</strong>. Ce véhicule a été cédé à crédit le <strong>30/06/N</strong> pour <strong>4 500 000 F CFA HT</strong> (TVA 18 %). Aucune écriture relative à cette cession n'a encore été comptabilisée.</li>
  <li><strong>Créance douteuse (client Agbo)</strong> : le client ordinaire Agbo, qui doit <strong>944 000 F CFA TTC</strong> (TVA 18 %), connaît de graves difficultés de trésorerie au 31/12/N. On estime la perte probable à <strong>40 %</strong>.</li>
  <li><strong>Charge constatée d'avance</strong> : une prime d'assurance multirisque annuelle de <strong>600 000 F CFA</strong> (exonérée de TVA), couvrant la période du <strong>01/09/N au 31/08/N+1</strong>, a été payée et enregistrée intégralement en charge le 01/09/N.</li>
  <li><strong>Variation de stock de marchandises (inventaire intermittent)</strong> : la balance avant inventaire indique un stock initial (<code>311</code>) de <strong>3 400 000 F CFA</strong>. L'inventaire physique au 31/12/N évalue le stock final à <strong>3 950 000 F CFA</strong>.</li>
</ol>
<p><strong>Travail à faire :</strong></p>
<ul>
  <li>1. Effectuer tous les calculs préparatoires justifiés (amortissement N, VNC et résultat de cession, base HT et dépréciation client, prorata de la CCA, sens de la variation de stock).</li>
  <li>2. Enregistrer au journal toutes les écritures d'inventaire au 31/12/N.</li>
</ul>`,

    solution: `<p><strong>Corrigé détaillé du cas pratique de synthèse</strong></p>
<h4>1. Calculs préparatoires</h4>
<ul>
  <li><strong>Opération 1 — Machine industrielle (241)</strong> : taux linéaire = 100 / 5 = 20 %. Annuité complète = 8 000 000 × 20 % = 1 600 000 F. Prorata du 01/04/N au 31/12/N = 9 mois (270 jours) -> Dotation N = 1 600 000 × (270 / 360) = <strong>1 200 000 F CFA</strong>.</li>
  <li><strong>Opération 2 — Cession du véhicule utilitaire (245)</strong> :
    <ul>
      <li>Annuité complète = 10 000 000 × 20 % = 2 000 000 F.</li>
      <li>Amortissements antérieurs (N-2 et N-1 = 2 ans) = 2 000 000 × 2 = 4 000 000 F.</li>
      <li>Dotation complémentaire N (du 01/01/N au 30/06/N = 6 mois) = 2 000 000 × (6 / 12) = <strong>1 000 000 F CFA</strong>.</li>
      <li>Cumul total des amortissements au 30/06/N = 4 000 000 + 1 000 000 = <strong>5 000 000 F CFA</strong>.</li>
      <li>VNC = 10 000 000 - 5 000 000 = <strong>5 000 000 F CFA</strong>.</li>
      <li>TVA sur cession = 4 500 000 × 18 % = 810 000 F -> Prix TTC = <strong>5 310 000 F CFA</strong>.</li>
      <li>Résultat de cession = 4 500 000 (prix HT) - 5 000 000 (VNC) = <strong>- 500 000 F CFA (moins-value de cession)</strong>.</li>
    </ul>
  </li>
  <li><strong>Opération 3 — Client Agbo</strong> : reclassement sur le montant TTC = <strong>944 000 F CFA</strong>. Base HT = 944 000 / 1,18 = <strong>800 000 F CFA</strong>. Dépréciation au 31/12/N = 800 000 × 40 % = <strong>320 000 F CFA</strong>.</li>
  <li><strong>Opération 4 — Charge constatée d'avance</strong> : la période concernant N+1 va du 01/01/N+1 au 31/08/N+1, soit <strong>8 mois</strong>. Montant CCA = 600 000 × (8 / 12) = <strong>400 000 F CFA</strong>.</li>
  <li><strong>Opération 5 — Stock de marchandises</strong> : annulation SI = 3 400 000 F ; constatation SF = 3 950 000 F. Solde du compte <code>6031</code> = 3 950 000 (Crédit) - 3 400 000 (Débit) = <strong>550 000 F CFA créditeur (stockage)</strong>.</li>
</ul>

<h4>2. Écritures au journal au 31/12/N</h4>
<table>
  <thead><tr><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead>
  <tbody>
    <tr><td><code>6813</code></td><td>Dotations aux amortissements des immobilisations corporelles (machine 241)</td><td>1 200 000</td><td></td></tr>
    <tr><td><code>2841</code></td><td>Amortissements du matériel et outillage industriel</td><td></td><td>1 200 000</td></tr>
    <tr><td><code>6813</code></td><td>Dotations aux amortissements des immobilisations corporelles (dotation compl. véhicule)</td><td>1 000 000</td><td></td></tr>
    <tr><td><code>2845</code></td><td>Amortissements du matériel de transport</td><td></td><td>1 000 000</td></tr>
    <tr><td><code>812</code></td><td>Valeurs comptables des cessions d'immobilisations corporelles</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>2845</code></td><td>Amortissements du matériel de transport (cumul soldé)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>245</code></td><td>Matériel de transport (sortie valeur d'origine)</td><td></td><td>10 000 000</td></tr>
    <tr><td><code>485</code></td><td>Créances sur cessions d'immobilisations (TTC)</td><td>5 310 000</td><td></td></tr>
    <tr><td><code>822</code></td><td>Produits des cessions d'immobilisations corporelles (HT)</td><td></td><td>4 500 000</td></tr>
    <tr><td><code>4431</code></td><td>TVA facturée sur ventes (18 %)</td><td></td><td>810 000</td></tr>
    <tr><td><code>416</code></td><td>Clients, créances litigieuses ou douteuses (reclassement Agbo TTC)</td><td>944 000</td><td></td></tr>
    <tr><td><code>411</code></td><td>Clients (Agbo)</td><td></td><td>944 000</td></tr>
    <tr><td><code>6594</code></td><td>Charges pour dépréciations sur créances (40 % × 800 000 HT)</td><td>320 000</td><td></td></tr>
    <tr><td><code>491</code></td><td>Dépréciations des comptes clients</td><td></td><td>320 000</td></tr>
    <tr><td><code>476</code></td><td>Charges constatées d'avance (assurance 8 mois sur N+1)</td><td>400 000</td><td></td></tr>
    <tr><td><code>625</code></td><td>Primes d'assurance</td><td></td><td>400 000</td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises (annulation SI)</td><td>3 400 000</td><td></td></tr>
    <tr><td><code>311</code></td><td>Marchandises</td><td></td><td>3 400 000</td></tr>
    <tr><td><code>311</code></td><td>Marchandises (constatation SF)</td><td>3 950 000</td><td></td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises</td><td></td><td>3 950 000</td></tr>
  </tbody>
</table>
<p><strong>Contrôle de l'équilibre général du journal :</strong> Total Débits = Total Crédits = <strong>26 524 000 F CFA</strong>. Chaque bloc d'écriture est strictement équilibré.</p>`
  }
};
