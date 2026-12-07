/* ============================================================
   data-l3.js — Comptabilité des sociétés (3e année)
   Référentiel SYSCOHADA révisé (2017) et AUSCGIE révisé (2014)
   Contexte République du Bénin (F CFA)
   ============================================================ */

window.LEVELS = window.LEVELS || {};
window.LEVELS.l3 = {
  id: "l3",
  short: "3e année",
  title: "Comptabilité des sociétés",
  subtitle: "Constitution, résultat et capital",
  certSummary: "la comptabilité des sociétés selon le SYSCOHADA révisé et l'AUSCGIE (typologie des sociétés commerciales OHADA, constitution, affectation du résultat, augmentation et réduction du capital, dissolution et liquidation)",

  /* ==========================================================
     6 CHAPITRES COMPLETS
     ========================================================== */
  chapters: [
    {
      id: "l3-societes",
      title: "Les sociétés commerciales dans l'espace OHADA",
      summary: "Contrat de société, personnalité morale, typologie OHADA (SNC, SCS, SARL, SA, SAS), capital minimum et organes sociaux.",
      key: true,
      minutes: 12,
      content: `<p class="lead">La comptabilité des sociétés applique les règles du SYSCOHADA révisé aux opérations juridiques propres aux personnes morales commerciales régies par l'Acte uniforme OHADA relatif au droit des sociétés commerciales et du groupement d'intérêt économique (AUSCGIE révisé en 2014). Avant d'enregistrer ces opérations, il est indispensable de maîtriser le statut juridique de chaque forme de société.</p>

<h3>1. Notion de société commerciale et personnalité morale</h3>
<p>Selon l'article 4 de l'AUSCGIE, la société commerciale est créée par deux ou plusieurs personnes qui conviennent, par un <strong>contrat</strong>, d'affecter à une activité des biens en numéraire ou en nature, ou de l'industrie, dans le but de partager le bénéfice ou de profiter de l'économie qui peut en résulter. Les associés s'engagent également à contribuer aux pertes dans les conditions prévues par l'Acte uniforme.</p>
<p>Par dérogation au principe de pluralité d'associés, l'article 5 de l'AUSCGIE autorise la création d'une <strong>société unipersonnelle</strong> (par un acte de volonté d'une seule personne) sous trois formes : la <strong>SARL</strong>, la <strong>SA</strong> et la <strong>SAS</strong>.</p>
<p>Trois éléments constitutifs caractérisent toute société :</p>
<ul>
  <li><strong>Les apports</strong> : mise en commun de numéraire, de biens en nature ou d'industrie (savoir-faire) formant le gage initial de l'activité ;</li>
  <li><strong>La vocation aux résultats</strong> : partage des bénéfices, recherche d'économies et contribution aux pertes (les clauses léonines, qui attribuent la totalité des profits à un seul associé ou l'exonèrent de toute perte, sont réputées non écrites) ;</li>
  <li><strong>L'affectio societatis</strong> : volonté réelle de collaborer activement et sur un pied d'égalité à l'entreprise commune.</li>
</ul>
<p>Toute société commerciale acquiert la <strong>personnalité morale</strong> à compter de son immatriculation au <strong>Registre du Commerce et du Crédit Mobilier (RCCM)</strong>. Dès cette immatriculation, elle dispose d'un patrimoine propre strictement distinct de celui de ses associés, d'une dénomination sociale, d'un siège social, d'une nationalité et d'une durée qui ne peut excéder <strong>99 ans</strong> (prorogeable). En comptabilité, cette autonomie patrimoniale traduit directement le postulat de l'entité : les opérations personnelles des associés ne doivent jamais se confondre avec les charges ou les actifs de la société.</p>

<h3>2. Classification et typologie des sociétés commerciales OHADA</h3>
<p>L'AUSCGIE reconnaît cinq grandes formes de sociétés commerciales dotées de la personnalité morale, classées traditionnellement en trois familles selon le degré d'engagement des associés et la nature des titres émis.</p>

<h4>a) Les sociétés de personnes : SNC et SCS</h4>
<ul>
  <li><strong>Société en Nom Collectif (SNC)</strong> : tous les associés ont la qualité de commerçant et répondent <strong>indéfiniment et solidairement</strong> des dettes sociales. Le capital social est divisé en parts sociales de même valeur nominale, dont la cession exige le consentement unanime des associés. Aucun capital minimum n'est imposé par la loi.</li>
  <li><strong>Société en Commandite Simple (SCS)</strong> : elle fait coexister deux catégories d'associés : les <strong>commandités</strong> (commerçants, responsables indéfiniment et solidairement, seuls habilités à gérer) et les <strong>commanditaires</strong> (bailleurs de fonds responsables uniquement à concurrence de leurs apports, interdits de gestion externe). Aucun minimum légal de capital n'est exigé.</li>
</ul>

<h4>b) La société hybride : la SARL</h4>
<p>La <strong>Société à Responsabilité Limitée (SARL)</strong> combine une structure fermée (parts sociales dont la cession à des tiers est soumise à agrément) et une responsabilité des associés limitée au montant de leurs apports. Elle peut être constituée par un associé unique (SARL unipersonnelle) ou plusieurs associés. Selon l'article 311 de l'AUSCGIE révisé de 2014, le capital social est <strong>librement fixé par les statuts</strong>, sauf dispositions nationales contraires, et divisé en parts sociales dont la valeur nominale ne peut être inférieure à <strong>5 000 F CFA</strong>. En République du Bénin, la législation nationale a libéralisé le capital minimum de la SARL afin de faciliter la création d'entreprises, tout en maintenant la règle de la valeur nominale minimale de 5 000 F CFA par part. La direction est assurée par un ou plusieurs gérants (personnes physiques). La nomination d'un commissaire aux comptes (CAC) n'est obligatoire que si deux des trois seuils légaux sont dépassés à la clôture d'un exercice (total bilan supérieur à 125 000 000 F CFA, chiffre d'affaires annuel supérieur à 250 000 000 F CFA, ou effectif permanent supérieur à 50 personnes).</p>

<h4>c) Les sociétés de capitaux : SA et SAS</h4>
<ul>
  <li><strong>Société Anonyme (SA)</strong> : les actionnaires ne sont responsables qu'à concurrence de leurs apports et reçoivent des titres librement négociables appelés <strong>actions</strong>. Elle peut comprendre un seul actionnaire (SA unipersonnelle) ou plusieurs. Le capital social minimum est fixé à <strong>10 000 000 F CFA</strong> pour une SA ne faisant pas appel public à l'épargne, et à <strong>100 000 000 F CFA</strong> pour une SA faisant appel public à l'épargne. Depuis la réforme de 2014, la valeur nominale des actions est librement fixée par les statuts. La SA comprenant jusqu'à 3 actionnaires peut être dirigée par un <strong>Administrateur Général</strong> ; au-delà de 3 actionnaires, elle est obligatoirement dotée d'un <strong>Conseil d'Administration</strong> (3 à 12 membres) avec soit un Président-Directeur Général (PDG), soit un Président du Conseil d'Administration (PCA) et un Directeur Général (DG). La désignation d'au moins un <strong>commissaire aux comptes</strong> est obligatoire dès la constitution.</li>
  <li><strong>Société par Actions Simplifiée (SAS)</strong> : introduite par l'AUSCGIE révisé de 2014, la SAS offre une très grande souplesse statutaire. Elle peut être unipersonnelle (SASU) ou pluripersonnelle. Le montant du capital social et la valeur nominale des actions sont <strong>librement fixés par les statuts</strong>. Le seul organe de direction légalement obligatoire est le <strong>Président</strong> (personne physique ou morale). En revanche, la SAS ne peut pas faire appel public à l'épargne.</li>
</ul>

<h3>3. Tableau comparatif des sociétés commerciales OHADA</h3>
<table>
  <thead>
    <tr>
      <th>Forme</th>
      <th>Associés</th>
      <th>Capital minimum (AUSCGIE)</th>
      <th>Titres</th>
      <th>Responsabilité</th>
      <th>Organes et CAC</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>SNC</strong></td>
      <td>Minimum 2</td>
      <td>Libre (aucun minimum)</td>
      <td>Parts sociales</td>
      <td>Indéfinie et solidaire</td>
      <td>Un ou plusieurs gérants ; CAC selon seuils</td>
    </tr>
    <tr>
      <td><strong>SCS</strong></td>
      <td>Minimum 2 (1 commandité + 1 commanditaire)</td>
      <td>Libre (aucun minimum)</td>
      <td>Parts sociales</td>
      <td>Commandités : indéfinie et solidaire ; Commanditaires : limitée</td>
      <td>Gérants (commandités uniquement) ; CAC selon seuils</td>
    </tr>
    <tr>
      <td><strong>SARL</strong></td>
      <td>1 ou plusieurs</td>
      <td>Libre selon statuts (sauf texte national) ; VN au moins 5 000 F CFA</td>
      <td>Parts sociales</td>
      <td>Limitée aux apports</td>
      <td>Un ou plusieurs gérants (personnes physiques) ; CAC si 2 seuils dépassés</td>
    </tr>
    <tr>
      <td><strong>SA</strong></td>
      <td>1 ou plusieurs</td>
      <td>10 000 000 F CFA (100 000 000 F CFA si appel public à l'épargne)</td>
      <td>Actions</td>
      <td>Limitée aux apports</td>
      <td>Conseil d'administration (PDG ou PCA+DG) ou Administrateur Général ; CAC obligatoire</td>
    </tr>
    <tr>
      <td><strong>SAS</strong></td>
      <td>1 ou plusieurs</td>
      <td>Libre selon statuts</td>
      <td>Actions</td>
      <td>Limitée aux apports</td>
      <td>Président obligatoire + liberté statutaire ; CAC si seuils dépassés</td>
    </tr>
  </tbody>
</table>

<h3>4. Exemple chiffré : séparation des patrimoines dès la création</h3>
<p>Le 02 janvier N, M. Kossi crée à Cotonou une SARL unipersonnelle « BÉNIN LOGISTIQUE SARL » au capital de <strong>2 000 000 F CFA</strong> (200 parts sociales de 10 000 F CFA) entièrement souscrit et libéré en numéraire sur le compte bancaire de la société. Le 10 janvier N, M. Kossi règle par chèque bancaire de la société une facture personnelle d'achat de mobilier pour son domicile privé d'un montant de <strong>350 000 F CFA</strong>.</p>
<p>En vertu de la personnalité morale et du postulat de l'entité, cette dépense personnelle ne peut pas être enregistrée en charge de la SARL : elle doit être portée au débit du compte courant d'associé <code>462</code> (Associés, comptes courants), traduisant une créance de la société sur son gérant (attention : dans une SARL, les emprunts ou découverts en compte courant consentis par la société à un gérant personne physique sont en principe interdits par l'article 356 AUSCGIE et doivent être immédiatement remboursés).</p>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire (02/01)</td><td>2 000 000</td><td></td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (promesse)</td><td></td><td>2 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (02/01 — libération)</td><td>2 000 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td></td><td>2 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (02/01 — reclassement)</td><td>2 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>2 000 000</td></tr>
    <tr><td><code>462</code></td><td>Associés, comptes courants (10/01 — dépense privée à rembourser)</td><td>350 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales (chèque personnel réglé par erreur)</td><td></td><td>350 000</td></tr>
  </tbody>
</table>

<div class="callout"><div class="callout-title">À retenir</div><p>Trois formes sociales OHADA peuvent être unipersonnelles : la <strong>SARL</strong>, la <strong>SA</strong> et la <strong>SAS</strong>. Le commissaire aux comptes est obligatoire dès la création dans toute <strong>SA</strong>, quels que soient son capital ou son chiffre d'affaires.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne confondez pas les anciens seuils de l'AUSCGIE de 1997 avec ceux de l'AUSCGIE révisé de 2014 : le capital de la SARL est désormais librement fixé par les statuts sauf disposition nationale contraire (avec une valeur nominale minimale de 5 000 F CFA par part), et la valeur nominale des actions de SA n'est plus plafonnée au plancher de 10 000 F CFA.</p></div>`,
      recap: [
        "Toute société commerciale OHADA acquiert la personnalité morale à la date de son immatriculation au RCCM.",
        "La SARL, la SA et la SAS peuvent être constituées par un seul associé (sociétés unipersonnelles).",
        "Dans la SNC et pour les commandités de la SCS, la responsabilité des associés est indéfinie et solidaire.",
        "Le capital minimum d'une SA est de 10 000 000 F CFA (100 000 000 F CFA en cas d'appel public à l'épargne).",
        "Dans la SARL, la valeur nominale de chaque part sociale doit être au moins égale à 5 000 F CFA.",
        "La SAS, introduite en 2014, offre une liberté statutaire maximale mais ne peut pas faire appel public à l'épargne.",
        "En vertu du postulat de l'entité, aucune dépense personnelle d'un associé ne doit être enregistrée en charge de la société."
      ]
    },

    {
      id: "l3-constitution",
      title: "La constitution des sociétés",
      summary: "Promesse d'apport, libération partielle ou intégrale, comptes 1011 à 1013 et 109, frais de constitution en charges et appels ultérieurs.",
      key: true,
      minutes: 15,
      content: `<p class="lead">La constitution d'une société commerciale marque la naissance juridique et comptable de l'entité. Le SYSCOHADA révisé distingue rigoureusement la <strong>promesse d'apport</strong> (souscription du capital), la <strong>libération effective</strong> des apports (réalisation) et, le cas échéant, les <strong>appels ultérieurs</strong> du solde du capital en numéraire.</p>

<h3>1. Typologie des apports et règles légales de libération</h3>
<p>Sur le plan juridique et fiscal, on distingue trois catégories d'apports :</p>
<ul>
  <li><strong>Les apports en nature</strong> : biens corporels (terrains, bâtiments, matériels, stocks), incorporels (brevets, fonds commercial) ou créances. Ils doivent être <strong>intégralement libérés dès la constitution</strong> dans toutes les sociétés. Lorsqu'un apport en nature est grevé d'une dette prise en charge par la société (par exemple un emprunt ou des fournisseurs), la partie nette rémunérée par des titres constitue un apport pur et simple, et le passif repris un apport à titre onéreux.</li>
  <li><strong>Les apports en numéraire</strong> : sommes d'argent déposées chez un notaire ou dans un établissement bancaire. L'AUSCGIE révisé autorise une libération fractionnée selon la forme sociale :
    <ul>
      <li><strong>SA</strong> : libération d'au moins le <strong>quart (1/4)</strong> de la valeur nominale à la souscription ; le solde doit être libéré dans un délai maximal de <strong>3 ans</strong> à compter de l'immatriculation au RCCM.</li>
      <li><strong>SARL</strong> : libération d'au moins la <strong>moitié (1/2)</strong> de la valeur nominale à la souscription ; le solde doit être libéré dans un délai maximal de <strong>2 ans</strong> à compter de l'immatriculation au RCCM.</li>
      <li><strong>SNC / SCS</strong> : modalités librement fixées par les statuts.</li>
    </ul>
  </li>
  <li><strong>Les apports en industrie</strong> : mise à disposition de connaissances techniques ou de services. Autorisés en SNC, SCS (commandités), SARL et SAS mais interdits en SA, ils ne concourent pas à la formation du capital social et ne font pas l'objet d'une inscription au bilan.</li>
</ul>

<h3>2. Les comptes de constitution dans le SYSCOHADA révisé</h3>
<p>Le suivi précis du capital social repose sur l'articulation entre les subdivisions du compte <code>101</code>, le compte soustractif <code>109</code> et les comptes de tiers <code>461</code> :</p>
<table>
  <thead>
    <tr><th>Compte</th><th>Intitulé SYSCOHADA révisé</th><th>Rôle comptable</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé</td><td>Fraction du capital en numéraire promise mais pas encore réclamée par la société.</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td>Fraction du capital exigée des associés mais en attente de versement effectif.</td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td>Capital définitivement libéré (apports en nature réalisés + numéraire encaissé).</td></tr>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé</td><td>Compte de bilan à solde débiteur figurant en <strong>déduction</strong> du capital au passif.</td></tr>
    <tr><td><code>4611</code></td><td>Apporteurs, apports en nature</td><td>Créance sur les apporteurs de biens en nature entre la promesse et la réalisation.</td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td>Créance sur les apporteurs en numéraire pour la fraction appelée à la constitution.</td></tr>
    <tr><td><code>4613</code></td><td>Apporteurs, capital appelé, non versé</td><td>Créance constatée lors des appels ultérieurs (2e, 3e, 4e quarts ou seconde moitié).</td></tr>
    <tr><td><code>4616</code></td><td>Apporteurs, versements anticipés</td><td>Dette envers les associés qui libèrent plus que la fraction appelée (soldée lors des appels suivants).</td></tr>
    <tr><td><code>467</code></td><td>Apporteurs, restant dû sur capital appelé</td><td>Compte utilisé en cas de retard ou de défaillance d'un actionnaire après la date limite.</td></tr>
  </tbody>
</table>

<h3>3. Traitement des frais de constitution dans le SYSCOHADA révisé</h3>
<p>L'une des réformes majeures du SYSCOHADA révisé de 2017 est la <strong>suppression des charges immobilisées</strong> (l'ancien compte 201 « Frais d'établissement » a disparu). Désormais, tous les frais engagés pour la création de la société sont comptabilisés directement en <strong>charges par nature</strong> de l'exercice de constitution :</p>
<ul>
  <li>Honoraires du notaire et du commissaire aux apports : <code>6324</code> (Honoraires des professions réglementées) ;</li>
  <li>Droits d'enregistrement et timbres fiscaux : <code>646</code> (Droits d'enregistrement) ;</li>
  <li>Frais d'annonces légales et d'insertion : <code>6271</code> (Annonces, insertions) ;</li>
  <li>Frais de greffe et d'immatriculation au RCCM : <code>6328</code> (Divers frais).</li>
</ul>

<h3>4. Exemple 1 : Constitution complète d'une SARL avec apports mixtes</h3>
<p>Le 05 janvier N, deux associés créent la SARL « PORTO-NOVO TEXTILES » au capital de <strong>4 000 000 F CFA</strong> (400 parts de 10 000 F CFA) :</p>
<ul>
  <li>M. Dossou apporte un matériel industriel évalué à <strong>1 500 000 F CFA</strong> ;</li>
  <li>Mme Adjo apporte <strong>2 500 000 F CFA</strong> en numéraire, intégralement déposés chez le notaire (<code>4732</code>).</li>
</ul>
<p>Le 12 janvier N, après immatriculation au RCCM, le notaire vire les fonds sur le compte bancaire de la société sous déduction de ses débours et honoraires : honoraires 150 000 F CFA, droits d'enregistrement 60 000 F CFA, annonces légales 40 000 F CFA (total des frais : 250 000 F CFA ; net viré en banque : 2 250 000 F CFA).</p>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>4611</code></td><td>Apporteurs, apports en nature (05/01 — promesse)</td><td>1 500 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td>2 500 000</td><td></td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td></td><td>4 000 000</td></tr>
    <tr><td><code>241</code></td><td>Matériel et outillage industriel et commercial (05/01 — réalisation nature)</td><td>1 500 000</td><td></td></tr>
    <tr><td><code>4611</code></td><td>Apporteurs, apports en nature</td><td></td><td>1 500 000</td></tr>
    <tr><td><code>4732</code></td><td>Mandataires — Notaire (05/01 — dépôt numéraire)</td><td>2 500 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td></td><td>2 500 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (05/01 — reclassement)</td><td>4 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>4 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (12/01 — virement net du notaire)</td><td>2 250 000</td><td></td></tr>
    <tr><td><code>6324</code></td><td>Honoraires des professions réglementées</td><td>150 000</td><td></td></tr>
    <tr><td><code>646</code></td><td>Droits d'enregistrement</td><td>60 000</td><td></td></tr>
    <tr><td><code>6271</code></td><td>Annonces, insertions</td><td>40 000</td><td></td></tr>
    <tr><td><code>4732</code></td><td>Mandataires — Notaire (pour solde)</td><td></td><td>2 500 000</td></tr>
  </tbody>
</table>

<h3>5. Exemple 2 : Constitution d'une SA avec libération partielle puis appel du 2e quart</h3>
<p>Le 02 janvier N, la SA « COTONOU TRANSIT » est constituée au capital de <strong>20 000 000 F CFA</strong> (2 000 actions de 10 000 F CFA) entièrement en numéraire. Les statuts prévoient la libération du minimum légal (1/4 = <strong>5 000 000 F CFA</strong>) à la souscription. Les fonds sont versés sur le compte bancaire de la société le 05 janvier N. Le 01 juillet N, le Conseil d'Administration appelle le 2e quart (<strong>5 000 000 F CFA</strong>), intégralement libéré par virement bancaire le 15 juillet N.</p>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé (02/01 — 3/4 non appelés)</td><td>15 000 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire (1/4 appelé)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé</td><td></td><td>15 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (05/01 — libération du 1er quart)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (05/01 — reclassement)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé (01/07 — appel du 2e quart)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>4613</code></td><td>Apporteurs, capital appelé, non versé (01/07 — exigibilité)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (15/07 — encaissement du 2e quart)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>4613</code></td><td>Apporteurs, capital appelé, non versé</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (15/07 — reclassement)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>5 000 000</td></tr>
  </tbody>
</table>

<p>Après le 15 juillet N, le solde du compte <code>1013</code> est de 10 000 000 F CFA, celui de <code>1011</code> est de 10 000 000 F CFA (créditeur) et celui de <code>109</code> est de 10 000 000 F CFA (débiteur). Au bilan, les capitaux propres nets ressortent à 20 000 000 - 10 000 000 = <strong>10 000 000 F CFA</strong>, ce qui correspond exactement à la trésorerie encaissée en banque.</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Dans le SYSCOHADA révisé, le compte <code>109</code> (Apporteurs, capital souscrit, non appelé) ne figure pas à l'actif du bilan : il est inscrit au <strong>passif</strong>, immédiatement sous la ligne « Capital », avec un <strong>signe négatif</strong>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>N'immobilisez jamais les frais de constitution en classe 2 ! Depuis le SYSCOHADA révisé (2017), les honoraires de notaire, droits d'enregistrement et frais de publicité légale sont obligatoirement enregistrés en <strong>charges par nature</strong> (classe 6).</p></div>`,
      recap: [
        "Les apports en nature doivent être libérés intégralement dès la constitution dans toutes les formes de sociétés.",
        "La libération minimale des apports en numéraire à la souscription est de 1/4 dans la SA (solde en 3 ans) et de 1/2 dans la SARL (solde en 2 ans).",
        "Les apports en industrie sont interdits dans la SA et ne concourent jamais à la formation du capital social.",
        "Le compte 109 (solde débiteur) représente la fraction non appelée du capital et se présente en négatif dans les capitaux propres au passif du bilan.",
        "Chaque appel ultérieur du capital entraîne un double reclassement : 1011 vers 1012 et 109 vers 4613.",
        "Une fois les fonds encaissés, le compte 1012 est soldé par le crédit du compte 1013 (Capital souscrit, appelé, versé, non amorti).",
        "Dans le SYSCOHADA révisé, les frais de constitution sont inscrits directement en charges par nature (comptes 627, 6324, 646)."
      ]
    },

    {
      id: "l3-affectation",
      title: "L'affectation du résultat",
      summary: "Bénéfice distribuable, réserve légale plafonnée à 20 %, intérêt statutaire, superdividende, report à nouveau, dividendes et IRVM.",
      key: true,
      minutes: 14,
      content: `<p class="lead">À la clôture de chaque exercice, le résultat net déterminé par le compte de résultat (bénéfice <code>131</code> ou perte <code>139</code>) est transféré à l'ouverture de l'exercice suivant en résultat en instance d'affectation (<code>1301</code> ou <code>1309</code>). Il appartient à l'Assemblée Générale Ordinaire (AGO), réunie dans les <strong>6 mois</strong> de la clôture, d'en décider l'affectation dans le respect de la loi et des statuts.</p>

<h3>1. Détermination du bénéfice distribuable</h3>
<p>Selon l'article 143 de l'AUSCGIE, le <strong>bénéfice distribuable</strong> est égal au résultat de l'exercice augmenté du report bénéficiaire antérieur et diminué des pertes antérieures ainsi que des sommes portées en réserves en application de la loi ou des statuts :</p>
<p><strong>Bénéfice distribuable = Bénéfice net (N) - Report à nouveau débiteur (N-1) - Réserve légale - Réserves statutaires + Report à nouveau créditeur (N-1)</strong></p>

<h4>La réserve légale (compte <code>111</code>)</h4>
<p>Dans les SA, les SARL et les SAS, il est fait obligation de prélever chaque année <strong>10 %</strong> du bénéfice net de l'exercice, diminué le cas échéant des pertes antérieures (<code>129</code>), pour constituer la réserve légale. Ce prélèvement cesse d'être obligatoire lorsque la réserve légale atteint le <strong>cinquième (20 %) du capital social</strong>. Attention : la base de calcul de la dotation à la réserve légale ne comprend jamais le report à nouveau créditeur antérieur (car celui-ci a déjà supporté le prélèvement lors d'un exercice précédent).</p>

<h4>Les autres réserves</h4>
<ul>
  <li><strong>Réserves statutaires ou contractuelles (<code>112</code>)</strong> : dotations rendues obligatoires par une clause des statuts ;</li>
  <li><strong>Réserves facultatives (<code>1181</code>)</strong> : sommes mises en réserve librement par décision de l'AGO afin de renforcer l'autofinancement de la société.</li>
</ul>

<h3>2. Calcul des dividendes : intérêt statutaire et superdividende</h3>
<p>Lorsque l'AGO décide une distribution aux associés, le dividende unitaire comprend généralement deux composantes :</p>
<ul>
  <li><strong>L'intérêt statutaire (ou premier dividende)</strong> : il rémunère le capital effectivement mis à disposition. Il se calcule au taux fixé par les statuts sur le montant du <strong>capital libéré et non amorti</strong>. Si des fractions de capital ont été libérées en cours d'exercice, l'intérêt statutaire sur ces fractions est calculé <strong>prorata temporis</strong> (à compter de la date de libération jusqu'à la clôture). Les versements anticipés ouvrent droit à l'intérêt statutaire si les statuts le prévoient.</li>
  <li><strong>Le superdividende (ou second dividende)</strong> : fixé librement par l'AGO sur le solde disponible, il est attribué de manière <strong>égale à toutes les actions ou parts</strong>, qu'elles soient entièrement libérées, partiellement libérées ou amorties. Il est habituellement arrondi à un multiple (par exemple la centaine ou le millier de F CFA inférieur), le reliquat formant le nouveau <strong>report à nouveau créditeur</strong> (<code>121</code>).</li>
</ul>
<p>Le <strong>dividende brut total</strong> (intérêt statutaire + superdividende) est inscrit au crédit du compte <code>465</code> (Associés, dividendes à payer). Il doit être mis en paiement dans un délai maximal de <strong>9 mois</strong> après la clôture de l'exercice.</p>

<h3>3. Principe de la retenue à la source (IRVM)</h3>
<p>En République du Bénin comme dans l'ensemble de l'espace UEMOA, la distribution de dividendes est soumise à l'<strong>Impôt sur le Revenu des Valeurs Mobilières (IRVM)</strong>. La société distributrice joue le rôle de collecteur d'impôt : lors de la mise en paiement, elle retient l'IRVM à la source (par exemple 10 % selon le régime fiscal applicable) qu'elle enregistre au crédit du compte <code>447</code> (État, impôts retenus à la source) ou <code>4424</code>, et ne verse aux associés que le <strong>dividende net</strong>. La société reverse ensuite la retenue au Trésor public dans les délais fiscaux légaux.</p>

<h3>4. Affectation d'une perte (compte <code>1309</code>)</h3>
<p>Lorsque l'exercice se solde par une perte nette, l'AGO dispose de deux options :</p>
<ul>
  <li>La reporter à nouveau en la virant au débit du compte <code>129</code> (Report à nouveau débiteur) par le crédit du compte <code>1309</code> : cette perte viendra s'imputer en priorité sur les bénéfices des exercices ultérieurs ;</li>
  <li>L'imputer directement sur des réserves facultatives (<code>1181</code>) ou sur un report à nouveau créditeur antérieur (<code>121</code>) existants.</li>
</ul>

<h3>5. Exemple chiffré complet : tableau d'affectation et écritures</h3>
<p>La SA « ATLANTIC AGRO » possède un capital entièrement libéré de <strong>20 000 000 F CFA</strong> (2 000 actions de 10 000 F CFA). Avant affectation du résultat de l'exercice N, les capitaux propres présentent notamment :</p>
<ul>
  <li>Réserve légale (<code>111</code>) : <strong>3 600 000 F CFA</strong> ;</li>
  <li>Report à nouveau créditeur (<code>121</code>) : <strong>300 000 F CFA</strong> ;</li>
  <li>Résultat net en instance d'affectation — bénéfice (<code>1301</code>) : <strong>8 000 000 F CFA</strong>.</li>
</ul>
<p>Les statuts prévoient un intérêt statutaire de <strong>6 %</strong> l'an. L'AGO du 20 mai N+1 décide de doter la réserve facultative de <strong>2 500 000 F CFA</strong>, de distribuer un superdividende arrondi au millier de F CFA inférieur par action et de porter le reliquat en report à nouveau. Le paiement intervient le 15 juin N+1 par virement bancaire avec retenue à la source IRVM au taux de <strong>10 %</strong>.</p>

<h4>Tableau d'affectation du résultat</h4>
<table>
  <thead>
    <tr><th>Postes de répartition</th><th>Calcul détaillé</th><th>Montant (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td>Bénéfice net de l'exercice N</td><td>Compte <code>1301</code></td><td>8 000 000</td></tr>
    <tr><td>Dotation à la réserve légale (<code>111</code>)</td><td>10 % × 8 000 000 = 800 000, mais plafond 20 % × 20 000 000 = 4 000 000 -> plafonnée à 4 000 000 - 3 600 000</td><td>- 400 000</td></tr>
    <tr><td>Report à nouveau créditeur antérieur (<code>121</code>)</td><td>Repris dans la masse distribuable</td><td>+ 300 000</td></tr>
    <tr><td><strong>Bénéfice distribuable</strong></td><td>8 000 000 - 400 000 + 300 000</td><td><strong>7 900 000</strong></td></tr>
    <tr><td>Intérêt statutaire (6 %)</td><td>20 000 000 × 6 % (soit 600 F CFA par action)</td><td>- 1 200 000</td></tr>
    <tr><td>Réserves facultatives (<code>1181</code>)</td><td>Décision de l'AGO</td><td>- 2 500 000</td></tr>
    <tr><td>Solde disponible pour superdividende</td><td>7 900 000 - 1 200 000 - 2 500 000</td><td>4 200 000</td></tr>
    <tr><td>Superdividende (2 000 actions)</td><td>4 200 000 / 2 000 = 2 100 -> arrondi à 2 000 F CFA × 2 000 actions</td><td>- 4 000 000</td></tr>
    <tr><td><strong>Nouveau report à nouveau créditeur (<code>121</code>)</strong></td><td>4 200 000 - 4 000 000</td><td><strong>200 000</strong></td></tr>
  </tbody>
</table>
<p>Le dividende brut total s'élève à 1 200 000 + 4 000 000 = <strong>5 200 000 F CFA</strong> (soit 2 600 F CFA par action). La retenue IRVM de 10 % est de <strong>520 000 F CFA</strong> et le dividende net versé aux actionnaires est de <strong>4 680 000 F CFA</strong>.</p>

<h4>Écritures au journal</h4>
<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1301</code></td><td>Résultat en instance d'affectation : bénéfice (20/05/N+1)</td><td>8 000 000</td><td></td></tr>
    <tr><td><code>121</code></td><td>Report à nouveau créditeur (reprise RAN antérieur)</td><td>300 000</td><td></td></tr>
    <tr><td><code>111</code></td><td>Réserve légale (dotation plafonnée)</td><td></td><td>400 000</td></tr>
    <tr><td><code>1181</code></td><td>Réserves facultatives</td><td></td><td>2 500 000</td></tr>
    <tr><td><code>465</code></td><td>Associés, dividendes à payer (dividende brut)</td><td></td><td>5 200 000</td></tr>
    <tr><td><code>121</code></td><td>Report à nouveau créditeur (nouveau RAN)</td><td></td><td>200 000</td></tr>
    <tr><td><code>465</code></td><td>Associés, dividendes à payer (15/06/N+1 — mise en paiement)</td><td>5 200 000</td><td></td></tr>
    <tr><td><code>447</code></td><td>État, impôts retenus à la source (IRVM 10 %)</td><td></td><td>520 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (dividendes nets virés)</td><td></td><td>4 680 000</td></tr>
  </tbody>
</table>

<div class="callout"><div class="callout-title">À retenir</div><p>Avant de calculer la réserve légale, vérifiez toujours deux éléments : l'existence d'un <strong>report à nouveau débiteur antérieur</strong> (qui réduit la base de calcul) et le <strong>plafond légal de 20 % du capital social</strong> (qui limite la dotation).</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne calculez jamais les 10 % de réserve légale en incluant le report à nouveau créditeur antérieur (<code>121</code>), et n'oubliez pas que l'intérêt statutaire se calcule uniquement sur le capital <strong>libéré</strong> (prorata temporis), alors que le superdividende rémunère toutes les actions de manière égale.</p></div>`,
      recap: [
        "L'AGO statue sur l'affectation du résultat dans les 6 mois suivant la clôture de l'exercice.",
        "La réserve légale est dotée à hauteur de 10 % du bénéfice diminué des pertes antérieures, jusqu'à atteindre 20 % du capital social.",
        "Le report à nouveau créditeur antérieur entre dans le bénéfice distribuable mais n'entre pas dans l'assiette de la réserve légale.",
        "L'intérêt statutaire (premier dividende) rémunère le capital libéré et non amorti, prorata temporis en cas de libération en cours d'exercice.",
        "Le superdividende est identique pour toutes les actions ou parts sociales, libérées ou non.",
        "Les dividendes bruts sont portés au crédit du compte 465 et supportent la retenue à la source IRVM (compte 447) lors de leur règlement.",
        "Une perte nette est soit reportée à nouveau (débit 129), soit imputée sur les réserves facultatives ou un RAN créditeur."
      ]
    },

    {
      id: "l3-augmentation",
      title: "L'augmentation du capital",
      summary: "Apports nouveaux en numéraire, prime d'émission et DPS, incorporation de réserves et DA, conversion de dettes et apports en nature.",
      key: true,
      minutes: 15,
      content: `<p class="lead">Au cours de son développement, une société peut augmenter son capital social pour financer de nouveaux investissements, renforcer sa crédibilité financière ou assainir son endettement. Toute modification du capital relève de la compétence exclusive de l'<strong>Assemblée Générale Extraordinaire (AGE)</strong>.</p>

<h3>1. Augmentation par apports nouveaux en numéraire</h3>
<p>Dans la SA, l'article 572 de l'AUSCGIE pose une condition préalable impérative : le capital ancien doit être <strong>intégralement libéré</strong> avant toute émission d'actions nouvelles en numéraire (sous peine de nullité de l'opération).</p>

<h4>a) Valeur nominale, prix d'émission et prime d'émission (<code>1051</code>)</h4>
<p>Lorsque la société a accumulé des réserves ou des plus-values latentes, la valeur réelle (ou valeur mathématique) d'une action avant augmentation (<strong>V1</strong>) est supérieure à sa valeur nominale (<strong>VN</strong>). Pour ne pas léser les anciens actionnaires, les actions nouvelles sont émises à un <strong>prix d'émission</strong> (<strong>E</strong>) compris entre VN et V1.</p>
<p>La différence <strong>(E - VN)</strong> par action constitue la <strong>prime d'émission</strong>, enregistrée au crédit du compte <code>1051</code> (Primes d'émission). Règle impérative de l'AUSCGIE : la prime d'émission doit être <strong>libérée intégralement</strong> dès la souscription, même lorsque la valeur nominale n'est libérée que du minimum légal (1/4 en SA, 1/2 en SARL).</p>

<h4>b) Le Droit Préférentiel de Souscription (DPS)</h4>
<p>Lorsque le prix d'émission <strong>E</strong> est inférieur à la valeur réelle <strong>V1</strong>, les actions nouvelles sont émises « en dessous de leur valeur ». Pour compenser la baisse de valeur mécanique subie par les titres anciens, chaque ancien actionnaire reçoit un <strong>Droit Préférentiel de Souscription (DPS)</strong> par action détenue, qu'il peut soit exercer pour souscrire à titre irréductible, soit vendre à un nouvel investisseur.</p>
<ul>
  <li>Valeur mathématique après augmentation : <strong>V2 = (N1 × V1 + N2 × E) / (N1 + N2)</strong> ;</li>
  <li>Valeur théorique du DPS : <strong>DPS = V1 - V2 = (V1 - E) × N2 / (N1 + N2)</strong> ;</li>
  <li>Parité de souscription : <strong>N1</strong> actions anciennes donnent droit à <strong>N2</strong> actions nouvelles.</li>
</ul>

<h4>c) Exemple chiffré complet (numéraire avec prime et libération partielle)</h4>
<p>La SA « BÉNIN INDUSTRIES » a un capital entièrement libéré de <strong>30 000 000 F CFA</strong> (3 000 actions de valeur nominale 10 000 F CFA). La valeur réelle d'une action avant augmentation est estimée à <strong>18 000 F CFA</strong>. L'AGE décide d'émettre <strong>1 000 actions nouvelles</strong> au prix d'émission de <strong>14 000 F CFA</strong> (nominal 10 000 + prime d'émission 4 000). À la souscription (10 avril N), les souscripteurs libèrent la <strong>moitié du nominal</strong> (5 000 F CFA/action) et l'<strong>intégralité de la prime d'émission</strong> (4 000 F CFA/action), soit 9 000 F CFA par action. La constatation définitive intervient le 20 avril N.</p>
<ul>
  <li>Montant nominal appelé : 1 000 × 5 000 = <strong>5 000 000 F CFA</strong> ;</li>
  <li>Montant nominal non appelé : 1 000 × 5 000 = <strong>5 000 000 F CFA</strong> ;</li>
  <li>Prime d'émission (intégralement libérée) : 1 000 × 4 000 = <strong>4 000 000 F CFA</strong> ;</li>
  <li>Total encaissé en banque : 5 000 000 + 4 000 000 = <strong>9 000 000 F CFA</strong> ;</li>
  <li>Valeur après augmentation : V2 = (3 000 × 18 000 + 1 000 × 14 000) / 4 000 = 68 000 000 / 4 000 = <strong>17 000 F CFA</strong> ;</li>
  <li>Valeur théorique du DPS : 18 000 - 17 000 = <strong>1 000 F CFA</strong>. Un nouvel actionnaire qui achète 3 DPS (parité 3 anciennes pour 1 nouvelle) paie 3 × 1 000 + 14 000 = 17 000 F CFA, soit exactement V2.</li>
</ul>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>521</code></td><td>Banques locales (10/04 — versement des souscripteurs)</td><td>9 000 000</td><td></td></tr>
    <tr><td><code>4615</code></td><td>Apporteurs, versements reçus sur augmentation de capital</td><td></td><td>9 000 000</td></tr>
    <tr><td><code>4615</code></td><td>Apporteurs, versements reçus sur augmentation de capital (20/04)</td><td>9 000 000</td><td></td></tr>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé (moitié non appelée)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé</td><td></td><td>5 000 000</td></tr>
    <tr><td><code>1051</code></td><td>Primes d'émission</td><td></td><td>4 000 000</td></tr>
  </tbody>
</table>

<h3>2. Augmentation par incorporation de réserves et Droit d'Attribution (DA)</h3>
<p>L'incorporation de réserves (facultatives <code>1181</code>, statutaires <code>112</code>, primes <code>105</code> ou report à nouveau créditeur <code>121</code>) est un simple jeu d'écritures à l'intérieur des capitaux propres : elle n'apporte aucune trésorerie nouvelle mais stabilise durablement les fonds propres en les rendant indisponibles.</p>
<p>Elle s'effectue soit par <strong>élévation de la valeur nominale</strong> des titres existants, soit par <strong>émission d'actions gratuites</strong> attribuées proportionnellement aux anciens associés. Dans le second cas, chaque action ancienne bénéficie d'un <strong>Droit d'Attribution (DA)</strong> :</p>
<ul>
  <li><strong>V2 = (N1 × V1) / (N1 + N2)</strong> ;</li>
  <li><strong>DA = V1 - V2 = V1 × N2 / (N1 + N2)</strong>.</li>
</ul>
<p><strong>Illustration</strong> : si une société de 4 000 actions valant chacune 15 000 F CFA (nominal 10 000 F CFA) incorpore <strong>10 000 000 F CFA</strong> de réserves facultatives par attribution de 1 000 actions gratuites (1 gratuite pour 4 anciennes), la valeur après opération est V2 = (4 000 × 15 000) / 5 000 = <strong>12 000 F CFA</strong>, et le DA vaut 15 000 - 12 000 = <strong>3 000 F CFA</strong>. L'écriture consiste simplement à débiter <code>1181</code> (10 000 000) par le crédit de <code>1013</code> (10 000 000).</p>

<h3>3. Augmentation par conversion de dettes et par apports en nature</h3>
<ul>
  <li><strong>Conversion (compensation) de dettes</strong> : un créancier (associé titulaire d'un compte courant <code>462</code> ou fournisseur <code>401</code>) accepte de convertir sa créance certaine, liquide et exigible en titres de capital. L'écriture débite le compte de dette (<code>462</code> ou <code>401</code>) par le crédit de <code>1013</code> (nominal) et, le cas échéant, de <code>1051</code> (prime d'émission).</li>
  <li><strong>Apports nouveaux en nature</strong> : évalués par un commissaire aux apports et libérés intégralement dès la réalisation. L'excédent de la valeur d'apport sur la valeur nominale est porté au crédit du compte <code>1052</code> (<strong>Primes d'apport</strong>). Les anciens actionnaires ne bénéficient pas de DPS lors d'une augmentation par apports en nature.</li>
</ul>

<div class="callout"><div class="callout-title">À retenir</div><p>Lors d'une augmentation de capital en numéraire, la <strong>prime d'émission (<code>1051</code>)</strong> est toujours libérée à <strong>100 %</strong> dès la souscription, quelle que soit la fraction appelée du capital nominal.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne confondez pas le <strong>DPS</strong> (augmentation en numéraire, où le prix d'émission E intervient) et le <strong>DA</strong> (incorporation de réserves avec actions gratuites, où le prix d'émission est nul). De plus, n'oubliez pas d'utiliser le compte <code>1052</code> (Prime d'apport) pour un apport en nature, et non <code>1051</code>.</p></div>`,
      recap: [
        "Dans une SA, toute augmentation de capital en numéraire exige la libération intégrale préalable du capital ancien.",
        "La prime d'émission (1051) correspond à la différence entre le prix d'émission et la valeur nominale ; elle est toujours libérée intégralement à la souscription.",
        "Le Droit Préférentiel de Souscription (DPS) protège les anciens associés contre la dilution : DPS = V1 - V2.",
        "Le compte transitoire 4615 enregistre les versements reçus des souscripteurs avant la constatation définitive de l'augmentation.",
        "L'incorporation de réserves n'apporte aucune trésorerie nouvelle et donne lieu à un Droit d'Attribution (DA) en cas d'actions gratuites.",
        "La conversion d'une créance certaine, liquide et exigible en capital améliore la structure financière sans flux de trésorerie.",
        "Les apports en nature en cours de vie sociale dégagent une prime d'apport enregistrée au crédit du compte 1052."
      ]
    },

    {
      id: "l3-reduction",
      title: "La réduction du capital",
      summary: "Réduction motivée par des pertes, réduction non motivée par des pertes, rachat d'actions propres et protection des créanciers.",
      key: false,
      minutes: 10,
      content: `<p class="lead">La réduction du capital social, décidée par l'Assemblée Générale Extraordinaire (AGE), répond à deux logiques économiques diamétralement opposées : soit <strong>assainir le bilan</strong> en absorbant des pertes accumulées, soit <strong>ajuster un capital surdimensionné</strong> en remboursant les associés ou en renonçant à appeler la fraction non libérée.</p>

<h3>1. Cadre juridique et protection des créanciers</h3>
<p>Toute réduction de capital doit respecter deux principes fondamentaux de l'AUSCGIE :</p>
<ul>
  <li><strong>Égalité entre les associés</strong> : la réduction ne peut porter atteinte à l'égalité des actionnaires ou associés, sauf accord exprès des intéressés ;</li>
  <li><strong>Respect du capital minimum légal</strong> : dans une SA, le capital ne peut être réduit en dessous de 10 000 000 F CFA, sauf sous la condition suspensive d'une augmentation de capital immédiate destinée à le ramener au moins au minimum légal (opération dite du <strong>« coup d'accordéon »</strong>).</li>
</ul>
<p>Lorsque la réduction n'est <strong>pas motivée par des pertes</strong>, elle diminue le gage général des créanciers sociaux. C'est pourquoi l'AUSCGIE (art. 633 pour la SA, art. 370 pour la SARL) accorde aux créanciers dont la créance est antérieure au dépôt au greffe du procès-verbal d'AGE un <strong>délai d'opposition de 30 jours</strong> à compter de ce dépôt. Les opérations de remboursement ne peuvent commencer pendant ce délai ; le tribunal peut soit rejeter l'opposition, soit ordonner le remboursement de la créance ou la constitution de garanties. En revanche, une réduction <strong>motivée par des pertes</strong> n'ouvre aucun droit d'opposition aux créanciers, car elle ne fait sortir aucune ressource de la société.</p>

<h3>2. La réduction motivée par des pertes</h3>
<p>Lorsqu'une société cumule des pertes importantes (compte <code>129</code> Report à nouveau débiteur ou <code>1309</code> Perte en instance d'affectation), elle ne peut plus distribuer de dividendes et peine à attirer de nouveaux investisseurs. La réduction de capital par imputation des pertes permet de « nettoyer » le bilan afin de repartir sur des bases saines.</p>
<p>Elle s'opère soit par diminution de la valeur nominale de chaque titre, soit par réduction du nombre de titres. Elle n'entraîne <strong>aucun mouvement de trésorerie</strong>. Si, pour des raisons d'arrondi de la valeur nominale, la réduction de capital excède légèrement le montant exact des pertes imputées, la différence est portée au crédit du compte <code>1058</code> (Autres primes) ou d'une réserve spéciale indisponible.</p>

<h4>Exemple 1 : Apurement d'un report à nouveau débiteur</h4>
<p>Le 15 mars N, l'AGE de la SA « PARAKOU COTON » (capital de 40 000 000 F CFA composé de 4 000 actions de 10 000 F CFA) décide d'apurer intégralement son report à nouveau débiteur (<code>129</code>) de <strong>12 000 000 F CFA</strong> en ramenant la valeur nominale de chaque action de 10 000 F CFA à 7 000 F CFA (nouveau capital : 28 000 000 F CFA, supérieur au minimum légal).</p>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti (15/03)</td><td>12 000 000</td><td></td></tr>
    <tr><td><code>129</code></td><td>Report à nouveau débiteur (apurement des pertes)</td><td></td><td>12 000 000</td></tr>
  </tbody>
</table>

<h3>3. La réduction non motivée par des pertes</h3>
<p>Lorsqu'une société dispose de capitaux propres excédentaires par rapport à ses besoins d'exploitation, l'AGE peut réduire le capital selon trois modalités :</p>
<ul>
  <li><strong>Renonciation à l'appel du capital non encore appelé</strong> : si le capital n'est pas entièrement libéré, la société dispense les associés de verser le solde (Débit <code>1011</code> / Crédit <code>109</code>) ;</li>
  <li><strong>Remboursement d'une fraction de la valeur nominale</strong> : la société constate sa dette envers les associés au crédit du compte <code>4619</code> (Apporteurs, capital à rembourser) par le débit de <code>1013</code>, puis règle par banque (<code>521</code>) après expiration du délai d'opposition ;</li>
  <li><strong>Rachat par la société de ses propres titres en vue de leur annulation</strong> : lorsque le prix de rachat diffère de la valeur nominale :
    <ul>
      <li>Si <strong>Prix de rachat supérieur à la valeur nominale</strong> : la fraction excédant le nominal s'impute sur un compte de réserves distribuables (<code>1181</code> Réserves facultatives ou <code>121</code>) ;</li>
      <li>Si <strong>Prix de rachat inférieur à la valeur nominale</strong> : la différence constitue un gain assimilé à une prime d'émission, comptabilisé au crédit du compte <code>1058</code> (Autres primes).</li>
    </ul>
  </li>
</ul>

<h4>Exemple 2 : Remboursement par rachat et annulation d'actions</h4>
<p>Le 10 mai N, après expiration du délai d'opposition des créanciers, la SA « ABOMEY DISTRIBUTION » (capital 30 000 000 F CFA, actions de 10 000 F CFA) rachète <strong>500 de ses propres actions</strong> au prix unitaire de <strong>12 000 F CFA</strong> (total 6 000 000 F CFA) en vue de leur annulation immédiate. L'excédent sur la valeur nominale (500 × 2 000 = 1 000 000 F CFA) est imputé sur les réserves facultatives (<code>1181</code>).</p>

<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti (10/05 — nominal annulé)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>1181</code></td><td>Réserves facultatives (excédent du prix de rachat sur le nominal)</td><td>1 000 000</td><td></td></tr>
    <tr><td><code>4619</code></td><td>Apporteurs, capital à rembourser</td><td></td><td>6 000 000</td></tr>
    <tr><td><code>4619</code></td><td>Apporteurs, capital à rembourser (15/05 — règlement)</td><td>6 000 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales</td><td></td><td>6 000 000</td></tr>
  </tbody>
</table>

<div class="callout"><div class="callout-title">À retenir</div><p>Une réduction de capital motivée par des pertes ne modifie pas le total des capitaux propres (le capital baisse et le RAN débiteur disparaît pour le même montant) et n'entraîne aucune sortie de trésorerie. À l'inverse, une réduction par remboursement diminue à la fois les capitaux propres et la trésorerie.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Lors d'un rachat d'actions propres en vue de leur annulation, la différence entre le prix de rachat et la valeur nominale ne passe <strong>jamais</strong> en compte de résultat (ni en charge 6/8, ni en produit 7/8) : elle s'impute en capitaux propres (débit <code>1181</code> si prix supérieur au nominal, crédit <code>1058</code> si prix inférieur au nominal).</p></div>`,
      recap: [
        "La réduction du capital relève de la compétence de l'Assemblée Générale Extraordinaire (AGE).",
        "La réduction motivée par des pertes apure le report à nouveau débiteur (129) sans sortie de trésorerie et sans droit d'opposition des créanciers.",
        "La réduction non motivée par des pertes ouvre aux créanciers antérieurs un délai d'opposition de 30 jours à compter du dépôt au greffe.",
        "Dans une SA, le capital ne peut tomber sous 10 000 000 F CFA sauf opération de coup d'accordéon (augmentation immédiate concomitante).",
        "Le remboursement aux associés transite par le compte 4619 (Apporteurs, capital à rembourser).",
        "En cas de rachat d'actions propres pour annulation, l'écart entre le prix de rachat et la valeur nominale s'enregistre directement en capitaux propres (1181 ou 1058), jamais en résultat."
      ]
    },

    {
      id: "l3-dissolution",
      title: "Dissolution et liquidation des sociétés",
      summary: "Causes de dissolution, survie de la personnalité morale, réalisation de l'actif, apurement du passif, boni ou mali et partage.",
      key: false,
      minutes: 12,
      content: `<p class="lead">La dissolution marque la fin juridique de l'existence d'une société commerciale. Elle ouvre une période transitoire appelée <strong>liquidation</strong>, au cours de laquelle un liquidateur transforme les actifs en disponibilités, règle l'ensemble des créanciers et procède au partage du solde des capitaux propres entre les associés.</p>

<h3>1. Les causes de dissolution dans l'espace OHADA</h3>
<p>L'article 200 de l'AUSCGIE énumère les principales causes de dissolution d'une société commerciale :</p>
<ul>
  <li><strong>Dissolution de plein droit</strong> : expiration du temps pour lequel la société a été constituée (sauf prorogation préalable), réalisation ou extinction de son objet social, annulation du contrat de société, ou jugement ordonnant la liquidation des biens ;</li>
  <li><strong>Dissolution anticipée volontaire</strong> : décidée par les associés réunis en Assemblée Générale Extraordinaire (AGE) ;</li>
  <li><strong>Dissolution judiciaire</strong> : prononcée par le tribunal pour justes motifs (inexécution par un associé de ses obligations ou mésentente grave paralysant le fonctionnement de la société) ;</li>
  <li><strong>Perte de plus de la moitié du capital social</strong> (art. 664 SA / art. 371 SARL) : lorsque les capitaux propres deviennent inférieurs à la moitié du capital social, les dirigeants doivent consulter les associés dans les 4 mois pour décider s'il y a lieu à dissolution anticipée ou poursuite avec obligation de reconstitution des capitaux propres dans les 2 ans.</li>
</ul>
<p>Conformément à l'article 205 de l'AUSCGIE, la <strong>personnalité morale subsiste pour les besoins de la liquidation</strong> jusqu'à la publication de la clôture de celle-ci. La mention « société en liquidation » doit figurer sur tous les actes et documents destinés aux tiers.</p>

<h3>2. Les trois phases comptables de la liquidation</h3>
<ol>
  <li><strong>Phase 1 — Réalisation de l'actif et apurement du passif</strong> : le liquidateur cède les immobilisations (sortie de la VCN au débit du <code>81</code> et constatation du prix de cession au crédit du <code>82</code>), vend les stocks, recouvre les créances clients (en passant en perte les créances irrécouvrables), paie les dettes (fournisseurs, personnel, État, emprunts) et règle les frais de liquidation (honoraires du liquidateur, publicités, droits).</li>
  <li><strong>Phase 2 — Détermination du résultat de liquidation</strong> : tous les comptes de charges et de produits de la période de liquidation sont soldés pour dégager le <strong>résultat de liquidation</strong> (enregistré au compte <code>138</code> ou <code>131</code>/<code>139</code>). À l'issue de cette étape, le bilan avant partage ne comporte plus à l'actif que la <strong>trésorerie disponible</strong> (<code>521</code>) et au passif que les <strong>capitaux propres nets</strong> (capital, réserves, report à nouveau et résultat de liquidation).</li>
  <li><strong>Phase 3 — Partage des capitaux propres entre les associés</strong> : les capitaux propres sont virés aux comptes des associés (<code>4619</code> Apporteurs, capital à rembourser, et/ou <code>462</code>), puis réglés par la banque. On distingue :
    <ul>
      <li><strong>Boni de liquidation</strong> : lorsque les capitaux propres nets dépassent le capital social (présence de réserves et/ou d'un bénéfice de liquidation) ;</li>
      <li><strong>Mali de liquidation</strong> : lorsque les capitaux propres nets sont inférieurs au capital social (les associés ne récupèrent qu'une fraction de leurs apports).</li>
    </ul>
  </li>
</ol>

<h3>3. Exemple chiffré complet de liquidation d'une SARL</h3>
<p>Les associés A (60 % des parts) et B (40 % des parts) décident la dissolution amiable de la SARL « OUÉMÉ COMMERCE » le 01 septembre N. Le bilan arrêté à cette date se présente ainsi :</p>
<table>
  <thead>
    <tr><th>Actif</th><th>Montant (F CFA)</th><th>Passif</th><th>Montant (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td>Matériel (Brut 12 000 000 - Amort <code>284</code> 4 000 000)</td><td>8 000 000</td><td>Capital social (<code>1013</code>)</td><td>10 000 000</td></tr>
    <tr><td>Stocks de marchandises (<code>311</code>)</td><td>4 000 000</td><td>Réserve légale (<code>111</code>)</td><td>1 500 000</td></tr>
    <tr><td>Clients (<code>411</code>)</td><td>3 000 000</td><td>Réserves facultatives (<code>1181</code>)</td><td>1 500 000</td></tr>
    <tr><td>Banques locales (<code>521</code>)</td><td>2 000 000</td><td>Fournisseurs (<code>401</code>)</td><td>4 000 000</td></tr>
    <tr><td><strong>Total Actif</strong></td><td><strong>17 000 000</strong></td><td><strong>Total Passif</strong></td><td><strong>17 000 000</strong></td></tr>
  </tbody>
</table>
<p>Opérations de liquidation réalisées en septembre N (toutes réglées par banque) :</p>
<ul>
  <li>Cession du matériel pour <strong>9 500 000 F CFA</strong> (VCN = 8 000 000 -> plus-value de 1 500 000 F CFA) ;</li>
  <li>Vente du lot de marchandises pour <strong>3 600 000 F CFA</strong> (perte sur stock de 400 000 F CFA) ;</li>
  <li>Recouvrement des créances clients pour <strong>2 800 000 F CFA</strong> (solde de 200 000 F CFA définitivement irrécouvrable) ;</li>
  <li>Règlement intégral des fournisseurs : <strong>4 000 000 F CFA</strong> ;</li>
  <li>Paiement des frais et honoraires de liquidation : <strong>400 000 F CFA</strong>.</li>
</ul>

<h4>Écritures de liquidation et de partage au journal</h4>
<table>
  <thead>
    <tr><th>Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>521</code></td><td>Banques locales (cession du matériel)</td><td>9 500 000</td><td></td></tr>
    <tr><td><code>822</code></td><td>Produits des cessions d'immobilisations corporelles</td><td></td><td>9 500 000</td></tr>
    <tr><td><code>284</code></td><td>Amortissements du matériel (sortie du matériel)</td><td>4 000 000</td><td></td></tr>
    <tr><td><code>812</code></td><td>Valeurs comptables des cessions d'immobilisations</td><td>8 000 000</td><td></td></tr>
    <tr><td><code>241</code></td><td>Matériel et outillage (pour solde)</td><td></td><td>12 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (liquidation des stocks)</td><td>3 600 000</td><td></td></tr>
    <tr><td><code>701</code></td><td>Ventes de marchandises</td><td></td><td>3 600 000</td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises (annulation du stock)</td><td>4 000 000</td><td></td></tr>
    <tr><td><code>311</code></td><td>Marchandises (pour solde)</td><td></td><td>4 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (encaissement clients)</td><td>2 800 000</td><td></td></tr>
    <tr><td><code>651</code></td><td>Pertes sur créances clients</td><td>200 000</td><td></td></tr>
    <tr><td><code>411</code></td><td>Clients (pour solde)</td><td></td><td>3 000 000</td></tr>
    <tr><td><code>401</code></td><td>Fournisseurs (règlement intégral)</td><td>4 000 000</td><td></td></tr>
    <tr><td><code>6324</code></td><td>Honoraires de liquidation</td><td>400 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales</td><td></td><td>4 400 000</td></tr>
    <tr><td><code>822</code></td><td>Produits des cessions d'immobilisations (détermination du résultat)</td><td>9 500 000</td><td></td></tr>
    <tr><td><code>701</code></td><td>Ventes de marchandises</td><td>3 600 000</td><td></td></tr>
    <tr><td><code>812</code></td><td>Valeurs comptables des cessions d'immobilisations</td><td></td><td>8 000 000</td></tr>
    <tr><td><code>6031</code></td><td>Variations des stocks de marchandises</td><td></td><td>4 000 000</td></tr>
    <tr><td><code>651</code></td><td>Pertes sur créances clients</td><td></td><td>200 000</td></tr>
    <tr><td><code>6324</code></td><td>Honoraires de liquidation</td><td></td><td>400 000</td></tr>
    <tr><td><code>138</code></td><td>Résultat de liquidation (bénéfice = 13 100 000 - 12 600 000)</td><td></td><td>500 000</td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé (constatation des droits au partage)</td><td>10 000 000</td><td></td></tr>
    <tr><td><code>111</code></td><td>Réserve légale</td><td>1 500 000</td><td></td></tr>
    <tr><td><code>1181</code></td><td>Réserves facultatives</td><td>1 500 000</td><td></td></tr>
    <tr><td><code>138</code></td><td>Résultat de liquidation</td><td>500 000</td><td></td></tr>
    <tr><td><code>4619</code></td><td>Apporteurs, capital et boni à rembourser (A : 8 100 000 ; B : 5 400 000)</td><td></td><td>13 500 000</td></tr>
    <tr><td><code>4619</code></td><td>Apporteurs, capital et boni à rembourser (règlement final)</td><td>13 500 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales (solde final = 2M + 9,5M + 3,6M + 2,8M - 4,4M)</td><td></td><td>13 500 000</td></tr>
  </tbody>
</table>

<p><strong>Vérification du partage</strong> : les capitaux propres nets après liquidation s'élèvent à 13 500 000 F CFA, dégageant un <strong>boni de liquidation</strong> de 13 500 000 - 10 000 000 = <strong>3 500 000 F CFA</strong>. L'associé A (60 %) reçoit 6 000 000 (capital) + 2 100 000 (boni) = <strong>8 100 000 F CFA</strong>. L'associé B (40 %) reçoit 4 000 000 (capital) + 1 400 000 (boni) = <strong>5 400 000 F CFA</strong>. Tous les comptes de la société sont désormais rigoureusement soldés à zéro.</p>

<div class="callout"><div class="callout-title">À retenir</div><p>Avant d'enregistrer le partage final, vérifiez toujours l'égalité de contrôle du bilan de liquidation : <strong>Solde disponible en trésorerie (classe 5) = Total des capitaux propres nets (capital + réserves + RAN + résultat de liquidation)</strong>.</p></div>

<div class="callout warn"><div class="callout-title">Piège d'examen</div><p>Ne confondez pas le <strong>résultat de liquidation</strong> (qui mesure uniquement les plus ou moins-values et frais survenus pendant la liquidation) avec le <strong>boni de liquidation</strong> (qui correspond à la différence entre l'ensemble des capitaux propres partagés et le capital social remboursé, incluant donc aussi les réserves antérieures).</p></div>`,
      recap: [
        "La personnalité morale d'une société dissoute survit pour les besoins de la liquidation jusqu'à sa clôture.",
        "La perte de plus de la moitié du capital social impose de consulter les associés en AGE dans les 4 mois.",
        "La liquidation se déroule en trois phases : réalisation de l'actif et apurement du passif, calcul du résultat de liquidation, partage des capitaux propres.",
        "Au bilan final avant partage, la trésorerie disponible à l'actif doit être exactement égale aux capitaux propres nets au passif.",
        "Le boni de liquidation est l'excédent des capitaux propres partagés sur le capital social (il englobe les réserves et le résultat de liquidation positif).",
        "À l'issue du règlement des droits des associés par la banque, tous les comptes de la société doivent être soldés à zéro."
      ]
    }
  ],

  /* ==========================================================
     24 QUESTIONS QCM (4 par chapitre, dont 10 calculs)
     ========================================================== */
  questions: [
    // Chapitre 1 : l3-societes (4 QCM, 1 calc)
    {
      q: "À partir de quel moment une société commerciale OHADA acquiert-elle la personnalité morale ?",
      o: [
        "À la signature des statuts chez le notaire",
        "À son immatriculation au Registre du Commerce et du Crédit Mobilier (RCCM)",
        "Au dépôt des fonds sur un compte bancaire bloqué",
        "À la parution de l'avis de constitution dans un journal d'annonces légales"
      ],
      a: 1,
      e: "Selon l'AUSCGIE, la société commerciale jouit de la personnalité morale à compter de son immatriculation au RCCM.",
      calc: false,
      ch: "l3-societes"
    },
    {
      q: "Quel est le capital social minimum exigé par l'AUSCGIE pour constituer une Société Anonyme (SA) ne faisant pas appel public à l'épargne ?",
      o: [
        "1 000 000 F CFA",
        "5 000 000 F CFA",
        "10 000 000 F CFA",
        "100 000 000 F CFA"
      ],
      a: 2,
      e: "Le capital minimum d'une SA sans appel public à l'épargne est de 10 000 000 F CFA (et de 100 000 000 F CFA en cas d'appel public à l'épargne).",
      calc: false,
      ch: "l3-societes"
    },
    {
      q: "Une SARL est constituée avec un capital de 2 500 000 F CFA divisé en parts sociales de valeur nominale minimale légale selon l'AUSCGIE (5 000 F CFA). Quel est le nombre maximal de parts sociales pouvant être créées ?",
      o: [
        "500 parts sociales",
        "250 parts sociales",
        "1 000 parts sociales",
        "50 parts sociales"
      ],
      a: 0,
      e: "Nombre de parts = Capital / Valeur nominale minimale = 2 500 000 / 5 000 = 500 parts sociales.",
      calc: true,
      ch: "l3-societes"
    },
    {
      q: "Parmi les formes sociales OHADA suivantes, laquelle permet la création d'une société unipersonnelle avec liberté totale d'organisation statutaire autour d'un Président obligatoire, mais interdit l'appel public à l'épargne ?",
      o: [
        "La SNC",
        "La SCS",
        "La SA",
        "La SAS"
      ],
      a: 3,
      e: "La Société par Actions Simplifiée (SAS), introduite par l'AUSCGIE révisé de 2014, peut être unipersonnelle (SASU), impose un Président et interdit l'appel public à l'épargne.",
      calc: false,
      ch: "l3-societes"
    },

    // Chapitre 2 : l3-constitution (4 QCM, 2 calc)
    {
      q: "Dans le SYSCOHADA révisé (2017), comment doivent être comptabilisés les honoraires de notaire et droits d'enregistrement liés à la constitution d'une société ?",
      o: [
        "En charges immobilisées au compte 201 (Frais d'établissement)",
        "En diminution directe du capital social (débit 1013)",
        "Directement en charges par nature de l'exercice (classe 6)",
        "En immobilisations incorporelles amortissables sur 5 ans"
      ],
      a: 2,
      e: "Le SYSCOHADA révisé a supprimé les charges immobilisées (ancien compte 201). Les frais de constitution sont enregistrés directement en charges par nature (6324, 646, 6271).",
      calc: false,
      ch: "l3-constitution"
    },
    {
      q: "Une SA est constituée au capital de 24 000 000 F CFA composé d'un apport en nature de 8 000 000 F CFA et d'apports en numéraire pour le reste. Quel est le montant minimum légal à libérer en numéraire dès la souscription ?",
      o: [
        "6 000 000 F CFA",
        "4 000 000 F CFA",
        "8 000 000 F CFA",
        "12 000 000 F CFA"
      ],
      a: 1,
      e: "Apports en numéraire = 24 000 000 - 8 000 000 = 16 000 000 F CFA. Le minimum légal à la souscription dans une SA est le quart (1/4) du numéraire : 16 000 000 / 4 = 4 000 000 F CFA.",
      calc: true,
      ch: "l3-constitution"
    },
    {
      q: "Une SARL est constituée avec 6 000 000 F CFA d'apports en numéraire libérés du minimum légal à la souscription selon l'AUSCGIE révisé. Quel est le solde débiteur du compte 109 immédiatement après la constitution ?",
      o: [
        "4 500 000 F CFA",
        "1 500 000 F CFA",
        "0 F CFA",
        "3 000 000 F CFA"
      ],
      a: 3,
      e: "Dans une SARL, le minimum légal de libération du numéraire à la souscription est la moitié (1/2 = 3 000 000 F CFA). La fraction non appelée (compte 109) s'élève donc à 3 000 000 F CFA.",
      calc: true,
      ch: "l3-constitution"
    },
    {
      q: "Comment se présente le compte 109 (Apporteurs, capital souscrit, non appelé) au bilan SYSCOHADA révisé ?",
      o: [
        "Au passif dans les capitaux propres, avec un signe négatif",
        "À l'actif circulant, parmi les autres créances",
        "À l'actif immobilisé, en immobilisations financières",
        "En engagements hors bilan (classe 9)"
      ],
      a: 0,
      e: "Bien que son solde soit débiteur, le compte 109 figure au passif du bilan en déduction du capital social afin de faire apparaître le capital effectivement appelé.",
      calc: false,
      ch: "l3-constitution"
    },

    // Chapitre 3 : l3-affectation (4 QCM, 2 calc)
    {
      q: "Une SA au capital de 15 000 000 F CFA réalise un bénéfice net de 4 000 000 F CFA. Elle présente un report à nouveau débiteur antérieur de 500 000 F CFA et une réserve légale existante de 2 800 000 F CFA. Quelle dotation à la réserve légale doit être comptabilisée ?",
      o: [
        "400 000 F CFA",
        "350 000 F CFA",
        "200 000 F CFA",
        "0 F CFA"
      ],
      a: 2,
      e: "Plafond de la réserve légale = 20 % × 15 000 000 = 3 000 000 F CFA. 10 % × (4 000 000 - 500 000) = 350 000 F CFA, mais il ne manque que 3 000 000 - 2 800 000 = 200 000 F CFA pour atteindre le plafond.",
      calc: true,
      ch: "l3-affectation"
    },
    {
      q: "Une SA au capital de 20 000 000 F CFA a libéré 12 000 000 F CFA dès le 1er janvier N et 4 000 000 F CFA le 1er juillet N (4 000 000 F CFA restent non appelés). Les statuts prévoient un intérêt statutaire de 6 % l'an. Quel est le montant total de l'intérêt statutaire au titre de l'exercice N ?",
      o: [
        "840 000 F CFA",
        "960 000 F CFA",
        "1 200 000 F CFA",
        "720 000 F CFA"
      ],
      a: 0,
      e: "Intérêt statutaire = (12 000 000 × 6 %) + (4 000 000 × 6 % × 6/12) = 720 000 + 120 000 = 840 000 F CFA.",
      calc: true,
      ch: "l3-affectation"
    },
    {
      q: "Quel compte enregistre les dividendes bruts décidés par l'Assemblée Générale Ordinaire en attente de mise en paiement ?",
      o: [
        "4612 — Apporteurs, apports en numéraire",
        "465 — Associés, dividendes à payer",
        "467 — Apporteurs, restant dû sur capital appelé",
        "121 — Report à nouveau créditeur"
      ],
      a: 1,
      e: "Les dividendes bruts à distribuer aux associés sont portés au crédit du compte 465 (Associés, dividendes à payer).",
      calc: false,
      ch: "l3-affectation"
    },
    {
      q: "Quelle affirmation concernant le superdividende est exacte ?",
      o: [
        "Il est calculé uniquement sur la fraction libérée du capital",
        "Il est obligatoire dès lors que le bénéfice dépasse 10 % du capital",
        "Il ne supporte pas la retenue à la source IRVM",
        "Il est attribué pour un montant identique à chaque action ou part, libérée ou non"
      ],
      a: 3,
      e: "Contrairement à l'intérêt statutaire qui rémunère le capital libéré, le superdividende est attribué de façon égale à tous les titres composant le capital social.",
      calc: false,
      ch: "l3-affectation"
    },

    // Chapitre 4 : l3-augmentation (4 QCM, 2 calc)
    {
      q: "Une SA de 2 000 actions valant chacune 20 000 F CFA (nominal 10 000 F CFA) émet 500 actions nouvelles au prix d'émission de 15 000 F CFA. Quelle est la valeur théorique du Droit Préférentiel de Souscription (DPS) ?",
      o: [
        "1 000 F CFA",
        "2 000 F CFA",
        "5 000 F CFA",
        "4 000 F CFA"
      ],
      a: 0,
      e: "V2 = (2 000 × 20 000 + 500 × 15 000) / 2 500 = 47 500 000 / 2 500 = 19 000 F CFA. DPS = V1 - V2 = 20 000 - 19 000 = 1 000 F CFA.",
      calc: true,
      ch: "l3-augmentation"
    },
    {
      q: "Une société dont les 4 000 actions valent 25 000 F CFA chacune augmente son capital par incorporation de réserves avec attribution de 1 000 actions gratuites. Quelle est la valeur théorique du Droit d'Attribution (DA) ?",
      o: [
        "2 500 F CFA",
        "5 000 F CFA",
        "6 250 F CFA",
        "20 000 F CFA"
      ],
      a: 1,
      e: "V2 = (4 000 × 25 000) / (4 000 + 1 000) = 20 000 F CFA. DA = V1 - V2 = 25 000 - 20 000 = 5 000 F CFA.",
      calc: true,
      ch: "l3-augmentation"
    },
    {
      q: "Lors d'une augmentation de capital en numéraire avec libération partielle du nominal (par exemple la moitié), quelle est la règle de libération de la prime d'émission ?",
      o: [
        "Elle est libérée dans la même proportion que le nominal",
        "Elle est libérée uniquement lors du dernier appel de fonds",
        "Elle doit être libérée intégralement dès la souscription",
        "Elle peut être étalée sur 3 ans comme le solde du capital"
      ],
      a: 2,
      e: "Selon l'AUSCGIE, la prime d'émission doit obligatoirement être libérée en totalité dès la souscription.",
      calc: false,
      ch: "l3-augmentation"
    },
    {
      q: "Lors d'une augmentation de capital par apports nouveaux en nature, dans quel compte enregistre-t-on l'excédent de la valeur d'apport sur la valeur nominale des titres émis ?",
      o: [
        "1051 — Primes d'émission",
        "1181 — Réserves facultatives",
        "84 — Produits HAO constatés",
        "1052 — Primes d'apport"
      ],
      a: 3,
      e: "La prime dégagée lors d'une augmentation de capital par apports en nature s'enregistre au crédit du compte 1052 (Primes d'apport).",
      calc: false,
      ch: "l3-augmentation"
    },

    // Chapitre 5 : l3-reduction (4 QCM, 1 calc)
    {
      q: "Quel est le délai légal dont disposent les créanciers antérieurs pour former opposition à une réduction de capital non motivée par des pertes dans une SA ou une SARL OHADA ?",
      o: [
        "30 jours à compter du dépôt au greffe du procès-verbal d'AGE",
        "15 jours à compter de la date de l'AGE",
        "60 jours à compter de la publication au journal officiel",
        "Aucun délai : les créanciers ne peuvent pas s'opposer"
      ],
      a: 0,
      e: "L'AUSCGIE accorde aux créanciers dont la créance est antérieure au dépôt au greffe un délai d'opposition de 30 jours.",
      calc: false,
      ch: "l3-reduction"
    },
    {
      q: "Une SA rachète 400 de ses propres actions de valeur nominale 10 000 F CFA au prix unitaire de 11 500 F CFA en vue de les annuler. Comment est enregistré l'écart total de 600 000 F CFA ?",
      o: [
        "Au débit d'un compte de charge HAO (83)",
        "Au débit d'un compte de réserves distribuables (1181)",
        "Au crédit du compte 1058 (Autres primes)",
        "Au débit du compte 129 (Report à nouveau débiteur)"
      ],
      a: 1,
      e: "Prix de rachat (4 600 000) supérieur au nominal (4 000 000) : l'excédent de 600 000 F CFA s'impute au débit des réserves distribuables (1181), jamais en charge.",
      calc: true,
      ch: "l3-reduction"
    },
    {
      q: "Quel est l'impact d'une réduction de capital motivée par des pertes sur le montant total des capitaux propres au bilan ?",
      o: [
        "Les capitaux propres diminuent du montant de la réduction",
        "Les capitaux propres augmentent du montant des pertes annulées",
        "Le total des capitaux propres reste strictement inchangé",
        "La trésorerie diminue à due concurrence"
      ],
      a: 2,
      e: "Débiter 1013 et créditer 129 est une opération interne aux capitaux propres : le capital baisse et le RAN débiteur (négatif) disparaît pour le même montant, laissant le total inchangé.",
      calc: false,
      ch: "l3-reduction"
    },
    {
      q: "Qu'appelle-t-on le « coup d'accordéon » en comptabilité des sociétés ?",
      o: [
        "L'appel simultané de plusieurs quarts du capital non libéré",
        "La transformation d'une SARL en SA suivie d'une fusion",
        "La distribution d'un acompte sur dividendes en cours d'exercice",
        "Une réduction de capital pour apurer des pertes, éventuellement sous le minimum légal, immédiatement suivie d'une augmentation de capital"
      ],
      a: 3,
      e: "Le coup d'accordéon consiste à réduire le capital pour absorber les pertes (même sous le minimum légal de 10 000 000 F CFA en SA) sous condition suspensive d'une augmentation immédiate.",
      calc: false,
      ch: "l3-reduction"
    },

    // Chapitre 6 : l3-dissolution (4 QCM, 2 calc)
    {
      q: "Dans une SA ou une SARL, lorsque les capitaux propres deviennent inférieurs à la moitié du capital social du fait de pertes, dans quel délai l'AGE doit-elle être convoquée ?",
      o: [
        "Dans les 4 mois suivant l'approbation des comptes ayant fait apparaître cette perte",
        "Dans les 12 mois suivant la clôture de l'exercice",
        "Dans les 30 jours suivant la clôture de l'exercice",
        "Aucun délai légal n'est prévu par l'AUSCGIE"
      ],
      a: 0,
      e: "Les articles 371 (SARL) et 664 (SA) de l'AUSCGIE imposent de consulter les associés en AGE dans les 4 mois qui suivent l'approbation des comptes constatant la perte de plus de la moitié du capital.",
      calc: false,
      ch: "l3-dissolution"
    },
    {
      q: "Avant partage, le bilan de liquidation d'une SARL (capital 10 000 000 F CFA) présente une trésorerie de 14 200 000 F CFA, des réserves de 3 000 000 F CFA et un bénéfice de liquidation de 1 200 000 F CFA. Quel est le montant du boni de liquidation ?",
      o: [
        "1 200 000 F CFA",
        "4 200 000 F CFA",
        "14 200 000 F CFA",
        "3 000 000 F CFA"
      ],
      a: 1,
      e: "Le boni de liquidation est l'excédent des capitaux propres nets à partager sur le capital social : 14 200 000 - 10 000 000 = 4 200 000 F CFA (soit réserves 3 000 000 + bénéfice de liquidation 1 200 000).",
      calc: true,
      ch: "l3-dissolution"
    },
    {
      q: "Une SNC au capital de 8 000 000 F CFA (associé X : 75 %, associé Y : 25 %) dispose après réalisation de l'actif et règlement des dettes d'une trésorerie nette de 6 400 000 F CFA (mali de liquidation de 1 600 000 F CFA). Quelle somme l'associé X perçoit-il lors du partage ?",
      o: [
        "6 000 000 F CFA",
        "1 600 000 F CFA",
        "4 800 000 F CFA",
        "5 200 000 F CFA"
      ],
      a: 2,
      e: "L'associé X détient 75 % des droits : il reçoit 75 % × 6 400 000 = 4 800 000 F CFA (soit son capital 6 000 000 diminué de sa part de mali 75 % × 1 600 000 = 1 200 000).",
      calc: true,
      ch: "l3-dissolution"
    },
    {
      q: "Que devient la personnalité morale d'une société commerciale dès le prononcé de sa dissolution ?",
      o: [
        "Elle disparaît instantanément le jour du vote de l'AGE",
        "Elle est transférée au greffe du tribunal de commerce",
        "Elle est maintenue indéfiniment sans limitation d'objet",
        "Elle survit uniquement pour les besoins de la liquidation jusqu'à la publication de la clôture"
      ],
      a: 3,
      e: "Selon l'article 205 de l'AUSCGIE, la personnalité morale de la société subsiste pour les besoins de la liquidation jusqu'à la publication de la clôture de celle-ci.",
      calc: false,
      ch: "l3-dissolution"
    }
  ],

  /* ==========================================================
     12 VRAI / FAUX (6 Vrai = 0, 6 Faux = 1)
     ========================================================== */
  trueFalse: [
    {
      q: "Dans l'espace OHADA, une Société Anonyme (SA) peut être constituée par un actionnaire unique.",
      a: 0,
      e: "Vrai. L'article 5 de l'AUSCGIE autorise la création d'une SA, d'une SARL ou d'une SAS unipersonnelle.",
      ch: "l3-societes"
    },
    {
      q: "Dans une Société en Nom Collectif (SNC), la responsabilité des associés est limitée au montant de leurs apports.",
      a: 1,
      e: "Faux. Les associés d'une SNC ont tous la qualité de commerçant et répondent indéfiniment et solidairement des dettes sociales.",
      ch: "l3-societes"
    },
    {
      q: "Les apports en nature doivent être intégralement libérés dès la constitution, quelle que soit la forme juridique de la société.",
      a: 0,
      e: "Vrai. Seuls les apports en numéraire peuvent faire l'objet d'une libération échelonnée (1/4 en SA, 1/2 en SARL).",
      ch: "l3-constitution"
    },
    {
      q: "Dans le SYSCOHADA révisé, les frais de constitution sont enregistrés au débit du compte 201 (Frais d'établissement) et amortis sur 5 ans.",
      a: 1,
      e: "Faux. Le SYSCOHADA révisé de 2017 a supprimé les charges immobilisées ; les frais de constitution sont passés directement en charges par nature (classe 6).",
      ch: "l3-constitution"
    },
    {
      q: "La dotation annuelle à la réserve légale cesse d'être obligatoire lorsqu'elle atteint 20 % du capital social.",
      a: 0,
      e: "Vrai. Le prélèvement légal de 10 % du bénéfice (diminué des pertes antérieures) est plafonné au cinquième (20 %) du capital social.",
      ch: "l3-affectation"
    },
    {
      q: "Le report à nouveau créditeur antérieur (121) doit être ajouté au bénéfice de l'exercice pour calculer la base de la dotation à la réserve légale.",
      a: 1,
      e: "Faux. Le RAN créditeur antérieur a déjà subi le prélèvement de la réserve légale lors d'un exercice précédent ; il entre dans le bénéfice distribuable mais pas dans l'assiette de la réserve légale.",
      ch: "l3-affectation"
    },
    {
      q: "Dans une SA, une augmentation de capital en numéraire est interdite tant que le capital ancien n'a pas été intégralement libéré.",
      a: 0,
      e: "Vrai. C'est une règle impérative posée par l'article 572 de l'AUSCGIE, sous peine de nullité de l'augmentation.",
      ch: "l3-augmentation"
    },
    {
      q: "Une augmentation de capital par incorporation de réserves entraîne une entrée de liquidités sur le compte bancaire de la société.",
      a: 1,
      e: "Faux. L'incorporation de réserves est un simple virement interne aux capitaux propres (débit réserves, crédit 1013) sans aucun flux de trésorerie.",
      ch: "l3-augmentation"
    },
    {
      q: "Une réduction de capital motivée par des pertes n'ouvre pas de droit d'opposition aux créanciers sociaux.",
      a: 0,
      e: "Vrai. Aucune ressource ne quitte la société ; le droit d'opposition de 30 jours ne concerne que les réductions non motivées par des pertes.",
      ch: "l3-reduction"
    },
    {
      q: "Lorsqu'une société rachète ses propres actions au-dessus de leur valeur nominale pour les annuler, la différence constitue une charge HAO au compte 83.",
      a: 1,
      e: "Faux. L'écart entre le prix de rachat et la valeur nominale s'impute directement sur les réserves distribuables (1181) et ne transite jamais par le compte de résultat.",
      ch: "l3-reduction"
    },
    {
      q: "Avant le partage final d'une société liquidée, la trésorerie disponible à l'actif doit être égale au total des capitaux propres nets au passif.",
      a: 0,
      e: "Vrai. Tous les autres actifs ayant été réalisés et toutes les dettes ayant été réglées, il ne reste que la trésorerie en face des capitaux propres nets.",
      ch: "l3-dissolution"
    },
    {
      q: "Le boni de liquidation est toujours strictement égal au résultat de liquidation dégagé pendant les opérations de cession.",
      a: 1,
      e: "Faux. Le boni de liquidation représente l'excédent total des capitaux propres partagés sur le capital social ; il inclut donc aussi les réserves et le report à nouveau antérieurs.",
      ch: "l3-dissolution"
    }
  ],

  /* ==========================================================
     8 QUESTIONS DIRECTES DE COURS
     ========================================================== */
  directQuestions: [
    {
      q: "Comparez la SARL et la SA dans l'espace OHADA sur quatre critères : capital minimum, titres émis, organes de direction et commissaire aux comptes.",
      r: "1. Capital minimum : dans la SARL, le capital est librement fixé par les statuts sauf disposition nationale contraire (avec une valeur nominale des parts d'au moins 5 000 F CFA) ; dans la SA, le minimum est de 10 000 000 F CFA (100 000 000 F CFA si appel public à l'épargne).\n2. Titres émis : parts sociales (cession à des tiers soumise à agrément) pour la SARL ; actions librement négociables pour la SA.\n3. Organes de direction : un ou plusieurs gérants personnes physiques pour la SARL ; Conseil d'Administration (PDG ou PCA + DG) ou Administrateur Général (1 à 3 actionnaires) pour la SA.\n4. Commissaire aux comptes (CAC) : obligatoire dès la constitution en SA ; obligatoire en SARL uniquement en cas de dépassement de deux des trois seuils légaux.",
      keywords: ["sarl", "10 000 000", "parts", "actions", "gerant", "conseil", "commissaire"],
      ch: "l3-societes"
    },
    {
      q: "Quelles sont les règles légales de libération des apports en nature et en numéraire lors de la constitution d'une SA et d'une SARL selon l'AUSCGIE révisé ?",
      r: "- Apports en nature : ils doivent être intégralement libérés dès la constitution, aussi bien en SA qu'en SARL.\n- Apports en numéraire en SA : libération d'au moins le quart (1/4) de la valeur nominale à la souscription, le solde devant être libéré dans un délai maximal de 3 ans à compter de l'immatriculation au RCCM.\n- Apports en numéraire en SARL : libération d'au moins la moitié (1/2) de la valeur nominale à la souscription, le solde devant être libéré dans un délai maximal de 2 ans à compter de l'immatriculation au RCCM.",
      keywords: ["nature", "integralement", "quart", "3 ans", "moitie", "2 ans"],
      ch: "l3-constitution"
    },
    {
      q: "Expliquez la formule du bénéfice distribuable et les règles de calcul de la réserve légale dans les sociétés commerciales OHADA.",
      r: "Bénéfice distribuable = Bénéfice net de l'exercice - Report à nouveau débiteur antérieur (129) - Dotation à la réserve légale (111) - Réserves statutaires (112) + Report à nouveau créditeur antérieur (121).\nLa réserve légale est dotée à hauteur de 10 % du bénéfice net diminué des pertes antérieures (129), sans inclure le RAN créditeur antérieur. Cette dotation cesse d'être obligatoire lorsque le cumul de la réserve légale atteint 20 % du capital social.",
      keywords: ["benefice distribuable", "10 %", "pertes", "20 %", "capital", "report"],
      ch: "l3-affectation"
    },
    {
      q: "Quelle différence existe-t-il entre l'intérêt statutaire (premier dividende) et le superdividende ?",
      r: "- L'intérêt statutaire (premier dividende) est calculé à un taux fixé par les statuts uniquement sur le capital libéré et non amorti, prorata temporis pour les libérations intervenues en cours d'exercice.\n- Le superdividende (second dividende) est fixé librement par l'AGO sur le solde disponible et est attribué de manière identique à toutes les actions ou parts sociales, qu'elles soient libérées ou non, amorties ou non.",
      keywords: ["interet statutaire", "libere", "prorata", "superdividende", "egale", "toutes"],
      ch: "l3-affectation"
    },
    {
      q: "Qu'est-ce que le Droit Préférentiel de Souscription (DPS), à quoi sert-il et comment calcule-t-on sa valeur théorique ?",
      r: "Le Droit Préférentiel de Souscription (DPS) est un droit attaché à chaque action ancienne lors d'une augmentation de capital en numéraire. Il protège les anciens actionnaires contre la dilution financière et politique lorsque le prix d'émission (E) est inférieur à la valeur réelle avant augmentation (V1).\nSa valeur théorique est égale à la perte de valeur unitaire de l'action : DPS = V1 - V2, avec V2 = (N1 × V1 + N2 × E) / (N1 + N2), soit DPS = (V1 - E) × N2 / (N1 + N2).",
      keywords: ["dilution", "prix", "emission", "v1", "v2", "anciens"],
      ch: "l3-augmentation"
    },
    {
      q: "Comparez sur le plan financier et comptable une augmentation de capital par apports en numéraire et une augmentation par incorporation de réserves.",
      r: "- L'augmentation en numéraire apporte des liquidités nouvelles à la société (débit 521), augmente le total des capitaux propres, peut dégager une prime d'émission (1051) libérée intégralement à la souscription et donne naissance à un DPS.\n- L'incorporation de réserves n'apporte aucune trésorerie nouvelle : c'est un simple virement interne aux capitaux propres (débit 1181/112/105 vers crédit 1013) qui laisse le total des capitaux propres inchangé et donne lieu à un Droit d'Attribution (DA) en cas d'actions gratuites.",
      keywords: ["tresorerie", "prime", "dps", "virement", "capitaux propres", "attribution"],
      ch: "l3-augmentation"
    },
    {
      q: "Expliquez la distinction entre une réduction de capital motivée par des pertes et une réduction non motivée par des pertes, notamment vis-à-vis des créanciers.",
      r: "- La réduction motivée par des pertes vise à apurer un report à nouveau débiteur (129) pour assainir le bilan. Elle n'entraîne aucune sortie de trésorerie, ne modifie pas le total des capitaux propres et n'ouvre aucun droit d'opposition aux créanciers.\n- La réduction non motivée par des pertes intervient lorsque le capital est jugé excessif (remboursement via 4619, rachat d'actions pour annulation ou renonciation à appel). Parce qu'elle réduit le gage des créanciers, ceux dont la créance est antérieure au dépôt au greffe disposent d'un délai d'opposition de 30 jours.",
      keywords: ["pertes", "129", "tresorerie", "remboursement", "creanciers", "30 jours", "opposition"],
      ch: "l3-reduction"
    },
    {
      q: "Quelles sont les trois grandes phases comptables de la liquidation d'une société et comment distingue-t-on boni et mali de liquidation ?",
      r: "1. Réalisation de l'actif (cession des immobilisations et stocks, recouvrement des créances) et apurement du passif (règlement des dettes et frais de liquidation).\n2. Détermination du résultat de liquidation (compte 138) aboutissant à un bilan final où la trésorerie active égale les capitaux propres nets.\n3. Partage des capitaux propres entre les associés via le compte 4619 puis règlement par banque, soldant tous les comptes.\nOn parle de boni de liquidation lorsque les capitaux propres partagés excèdent le capital social, et de mali de liquidation lorsqu'ils lui sont inférieurs.",
      keywords: ["realisation", "passif", "resultat", "partage", "boni", "mali", "capital"],
      ch: "l3-dissolution"
    }
  ],

  /* ==========================================================
     4 EXERCICES DE JOURNAL (toutes opérations équilibrées)
     ========================================================== */
  exercises: [
    {
      id: "l3-ex-constitution",
      type: "journal",
      ch: "l3-constitution",
      title: "Constitution d'une SA avec libération du minimum légal",
      source: "Comptabilité des sociétés",
      level: 3,
      context: "<p>La SA « GOLFE LOGISTIQUE » est constituée le 02/01/N à Cotonou au capital de <strong>16 000 000 F CFA</strong> (1 600 actions de 10 000 F CFA) entièrement souscrit en numéraire. Les actionnaires libèrent le minimum légal (1/4 = 4 000 000 F CFA) sur le compte bancaire le 05/01/N. Le 10/01/N, la société règle par virement bancaire 300 000 F CFA de frais de constitution (honoraires du notaire : 200 000 F CFA ; droits d'enregistrement : 100 000 F CFA). Enregistrez les écritures au journal.</p>",
      ops: [
        {
          date: "02/01",
          text: "Promesse d'apport : capital total de 16 000 000 F CFA dont 1/4 appelé (4 000 000 F CFA) et 3/4 non appelés (12 000 000 F CFA).",
          lines: [
            { a: "109", l: "Apporteurs, capital souscrit, non appelé", d: 12000000 },
            { a: "4612", l: "Apporteurs, apports en numéraire", d: 4000000 },
            { a: "1011", l: "Capital souscrit, non appelé", c: 12000000 },
            { a: "1012", l: "Capital souscrit, appelé, non versé", c: 4000000 }
          ],
          note: "La fraction non appelée (3/4 = 12 000 000) lie 109 à 1011 ; la fraction appelée à la souscription (1/4 = 4 000 000) lie 4612 à 1012."
        },
        {
          date: "05/01",
          text: "Libération effective du premier quart en banque (4 000 000 F CFA).",
          lines: [
            { a: "521", l: "Banques locales", d: 4000000 },
            { a: "4612", l: "Apporteurs, apports en numéraire", c: 4000000 }
          ],
          note: "Le compte 4612 est soldé par le débit de la banque 521."
        },
        {
          date: "05/01",
          text: "Reclassement du capital appelé et versé (4 000 000 F CFA).",
          lines: [
            { a: "1012", l: "Capital souscrit, appelé, non versé", d: 4000000 },
            { a: "1013", l: "Capital souscrit, appelé, versé, non amorti", c: 4000000 }
          ],
          note: "Le capital effectivement libéré passe de 1012 à 1013."
        },
        {
          date: "10/01",
          text: "Règlement par banque des frais de constitution : honoraires 200 000 F CFA et droits d'enregistrement 100 000 F CFA.",
          lines: [
            { a: "6324", l: "Honoraires des professions réglementées", d: 200000 },
            { a: "646", l: "Droits d'enregistrement", d: 100000 },
            { a: "521", l: "Banques locales", c: 300000 }
          ],
          note: "Dans le SYSCOHADA révisé, les frais de constitution sont comptabilisés directement en charges par nature."
        }
      ]
    },

    {
      id: "l3-ex-affectation",
      type: "journal",
      ch: "l3-affectation",
      title: "Affectation du bénéfice et règlement des dividendes avec IRVM",
      source: "Comptabilité des sociétés",
      level: 3,
      context: "<p>L'AGO de la SA « BÉNIN SERVICES » (capital 20 000 000 F CFA, réserve légale existante 1 200 000 F CFA) réunie le 18/05/N+1 affecte le bénéfice net de l'exercice N s'élevant à <strong>6 000 000 F CFA</strong> (compte 1301) : réserve légale 10 % (600 000 F CFA), réserves facultatives 1 400 000 F CFA, dividendes bruts 3 800 000 F CFA et report à nouveau créditeur 200 000 F CFA. Le 10/06/N+1, les dividendes sont mis en paiement par banque sous déduction de l'IRVM au taux de 10 % (380 000 F CFA). Le 15/06/N+1, l'IRVM est reversé au Trésor public par chèque bancaire.</p>",
      ops: [
        {
          date: "18/05",
          text: "Constatation de la décision d'affectation du bénéfice net de 6 000 000 F CFA.",
          lines: [
            { a: "1301", l: "Résultat en instance d'affectation : bénéfice", d: 6000000 },
            { a: "111", l: "Réserve légale", c: 600000 },
            { a: "1181", l: "Réserves facultatives", c: 1400000 },
            { a: "465", l: "Associés, dividendes à payer", c: 3800000 },
            { a: "121", l: "Report à nouveau créditeur", c: 200000 }
          ],
          note: "La réserve légale (1 200 000 + 600 000 = 1 800 000) reste inférieure au plafond de 20 % × 20 000 000 = 4 000 000 F CFA."
        },
        {
          date: "10/06",
          text: "Paiement par banque des dividendes nets aux actionnaires (3 420 000 F CFA) et constatation de la retenue IRVM de 10 % (380 000 F CFA).",
          lines: [
            { a: "465", l: "Associés, dividendes à payer", d: 3800000 },
            { a: "447", l: "État, impôts retenus à la source (IRVM)", c: 380000 },
            { a: "521", l: "Banques locales", c: 3420000 }
          ],
          note: "La société retient 10 % d'IRVM à la source et verse le net (3 800 000 - 380 000 = 3 420 000 F CFA) aux associés."
        },
        {
          date: "15/06",
          text: "Reversement au Trésor public de l'IRVM retenu à la source (380 000 F CFA).",
          lines: [
            { a: "447", l: "État, impôts retenus à la source (IRVM)", d: 380000 },
            { a: "521", l: "Banques locales", c: 380000 }
          ],
          note: "Le compte 447 est soldé lors du versement effectif au Trésor public."
        }
      ]
    },

    {
      id: "l3-ex-augmentation",
      type: "journal",
      ch: "l3-augmentation",
      title: "Augmentation de capital en numéraire avec prime puis incorporation de réserves",
      source: "Comptabilité des sociétés",
      level: 3,
      context: "<p>La SA « ZOUNGBONOU AGRO » procède à une double augmentation de capital : d'abord l'émission de <strong>500 actions nouvelles</strong> de valeur nominale 10 000 F CFA au prix d'émission de <strong>13 000 F CFA</strong>, entièrement libérées par virement bancaire le 04/03/N (constatation définitive le 12/03/N) ; puis, le 20/03/N, l'incorporation de <strong>2 000 000 F CFA</strong> de réserves facultatives au capital social.</p>",
      ops: [
        {
          date: "04/03",
          text: "Encaissement en banque des souscriptions : 500 actions × 13 000 F CFA = 6 500 000 F CFA.",
          lines: [
            { a: "521", l: "Banques locales", d: 6500000 },
            { a: "4615", l: "Apporteurs, versements reçus sur augmentation de capital", c: 6500000 }
          ],
          note: "Les fonds reçus avant la réalisation juridique de l'augmentation transitent par le crédit du compte 4615."
        },
        {
          date: "12/03",
          text: "Constatation définitive de l'augmentation en numéraire : capital nominal 5 000 000 F CFA et prime d'émission 1 500 000 F CFA.",
          lines: [
            { a: "4615", l: "Apporteurs, versements reçus sur augmentation de capital", d: 6500000 },
            { a: "1013", l: "Capital souscrit, appelé, versé, non amorti", c: 5000000 },
            { a: "1051", l: "Primes d'émission", c: 1500000 }
          ],
          note: "Prime d'émission unitaire = 13 000 - 10 000 = 3 000 F CFA × 500 = 1 500 000 F CFA."
        },
        {
          date: "20/03",
          text: "Augmentation de capital par incorporation de 2 000 000 F CFA de réserves facultatives.",
          lines: [
            { a: "1181", l: "Réserves facultatives", d: 2000000 },
            { a: "1013", l: "Capital souscrit, appelé, versé, non amorti", c: 2000000 }
          ],
          note: "Simple reclassement interne aux capitaux propres, sans mouvement de trésorerie."
        }
      ]
    },

    {
      id: "l3-ex-reduction",
      type: "journal",
      ch: "l3-reduction",
      title: "Réduction de capital pour pertes et réduction par remboursement",
      source: "Comptabilité des sociétés",
      level: 3,
      context: "<p>On vous soumet deux opérations distinctes de réduction de capital décidées en AGE : le 05/04/N, apurement d'un report à nouveau débiteur (129) de <strong>5 000 000 F CFA</strong> par réduction du capital ; le 20/05/N (après expiration du délai légal d'opposition de 30 jours), décision de réduction non motivée par des pertes de <strong>4 000 000 F CFA</strong> par remboursement partiel de la valeur nominale aux associés, réglé par virement bancaire le 28/05/N.</p>",
      ops: [
        {
          date: "05/04",
          text: "Réduction de capital motivée par des pertes : imputation du report à nouveau débiteur de 5 000 000 F CFA.",
          lines: [
            { a: "1013", l: "Capital souscrit, appelé, versé, non amorti", d: 5000000 },
            { a: "129", l: "Report à nouveau débiteur", c: 5000000 }
          ],
          note: "Opération d'assainissement du bilan sans sortie de trésorerie."
        },
        {
          date: "20/05",
          text: "Constatation de la réduction de capital non motivée par des pertes : 4 000 000 F CFA à rembourser aux associés.",
          lines: [
            { a: "1013", l: "Capital souscrit, appelé, versé, non amorti", d: 4000000 },
            { a: "4619", l: "Apporteurs, capital à rembourser", c: 4000000 }
          ],
          note: "La dette de remboursement envers les associés est enregistrée au crédit du compte 4619."
        },
        {
          date: "28/05",
          text: "Règlement par virement bancaire du capital remboursé aux associés (4 000 000 F CFA).",
          lines: [
            { a: "4619", l: "Apporteurs, capital à rembourser", d: 4000000 },
            { a: "521", l: "Banques locales", c: 4000000 }
          ],
          note: "Le compte 4619 est soldé lors du décaissement effectif."
        }
      ]
    },
    {
      id: "l3-ex-affectation-plafond",
      type: "journal",
      ch: "l3-affectation",
      title: "Affectation du résultat SA avec plafonnement de la réserve légale et RAN débiteur",
      source: "Sujet type Licence 3 / FASEG",
      level: 3,
      context: "<p>La SA « COTONOU LOGISTIQUE » (capital <strong>10 000 000 F CFA</strong>, réserve légale antérieure <strong>1 850 000 F CFA</strong>, report à nouveau débiteur antérieur <code>129</code> = <strong>500 000 F CFA</strong>) réalise un bénéfice net de <strong>3 500 000 F CFA</strong> (<code>1301</code>). L'AGO décide le 22/05/N+1 :</p><ul><li>Apurement intégral du RAN débiteur (500 000 F).</li><li>Dotation à la réserve légale (10 % de 3 000 000 = 300 000 F, mais <strong>plafonnée à 150 000 F</strong> car 20 % du capital = 2 000 000 F et la réserve atteint déjà 1 850 000 F).</li><li>Dividendes bruts (intérêt statutaire + superdividende) : <strong>2 600 000 F CFA</strong>.</li><li>Solde en report à nouveau créditeur : <strong>250 000 F CFA</strong>.</li></ul>",
      ops: [
        {
          date: "22/05",
          text: "Écriture d'affectation du bénéfice net (3 500 000 F) avec apurement du RAN débiteur et plafonnement de la réserve légale.",
          lines: [
            { a: "1301", l: "Résultat en instance d'affectation : bénéfice", d: 3500000 },
            { a: "129", l: "Report à nouveau débiteur", c: 500000 },
            { a: "111", l: "Réserve légale", c: 150000 },
            { a: "465", l: "Associés, dividendes à payer", c: 2600000 },
            { a: "121", l: "Report à nouveau créditeur", c: 250000 }
          ],
          note: "Piège classique d'examen : le plafond de 20 % du capital (2 000 000 F) limite la dotation de l'exercice à 2 000 000 - 1 850 000 = 150 000 F."
        }
      ]
    },
    {
      id: "l3-ex-liquidation",
      type: "journal",
      ch: "l3-dissolution",
      title: "Dissolution et liquidation : cession d'actifs et partage du boni",
      source: "Sujet type Licence 3 / ENEAM",
      level: 3,
      context: "<p>La SARL « OUÉMÉ DISTRIBUTION » (capital 4 000 000 F, réserves 1 000 000 F) est mise en liquidation amiable. Après réalisation des actifs et paiement des dettes, la trésorerie finale en banque (<code>521</code>) s'élève à <strong>5 600 000 F CFA</strong>, dégageant un <strong>boni de liquidation</strong> de <strong>600 000 F CFA</strong> (<code>1384</code>). Passez les écritures de clôture et de remboursement aux associés.</p>",
      ops: [
        {
          date: "30/06",
          text: "Virement des capitaux propres et du boni de liquidation au compte des associés (5 600 000 F).",
          lines: [
            { a: "101", l: "Capital social", d: 4000000 },
            { a: "118", l: "Autres réserves", d: 1000000 },
            { a: "1384", l: "Résultat de liquidation (boni)", d: 600000 },
            { a: "4619", l: "Associés, capital et boni à rembourser", c: 5600000 }
          ],
          note: "Tous les comptes de capitaux propres sont soldés au profit des associés lors du partage final."
        },
        {
          date: "30/06",
          text: "Règlement final aux associés par virement bancaire (solde du compte 521).",
          lines: [
            { a: "4619", l: "Associés, capital et boni à rembourser", d: 5600000 },
            { a: "521", l: "Banques locales", c: 5600000 }
          ],
          note: "Tous les comptes du bilan de liquidation sont désormais soldés."
        }
      ]
    }
  ],

  /* ==========================================================
     GLOSSAIRE (12 termes)
     ========================================================== */
  glossary: [
    {
      term: "Personnalité morale",
      def: "Aptitude juridique d'une société commerciale à être titulaire de droits et d'obligations et à posséder un patrimoine distinct de celui de ses associés, acquise dès l'immatriculation au RCCM."
    },
    {
      term: "Libération du capital",
      def: "Réalisation effective des apports promis par les associés (remise des biens en nature ou versement des fonds en numéraire). Elle peut être fractionnée pour les apports en numéraire en SA (1/4) et SARL (1/2)."
    },
    {
      term: "Bénéfice distribuable",
      def: "Masse maximale pouvant être répartie entre les associés : bénéfice net de l'exercice diminué des pertes antérieures et des dotations aux réserves légales et statutaires, augmenté du report à nouveau créditeur antérieur."
    },
    {
      term: "Réserve légale",
      def: "Réserve obligatoire constituée par prélèvement annuel de 10 % sur le bénéfice net diminué des pertes antérieures, jusqu'à atteindre un plafond égal à 20 % du capital social (compte 111)."
    },
    {
      term: "Intérêt statutaire",
      def: "Premier dividende prévu par les statuts, calculé en pourcentage du capital libéré et non amorti, prorata temporis pour les fractions libérées en cours d'exercice."
    },
    {
      term: "Superdividende",
      def: "Second dividende fixé librement par l'AGO sur le solde du bénéfice distribuable et attribué de manière égale à chaque action ou part sociale, libérée ou non."
    },
    {
      term: "IRVM",
      def: "Impôt sur le Revenu des Valeurs Mobilières retenu à la source par la société distributrice lors du paiement des dividendes (compte 447) puis reversé au Trésor public."
    },
    {
      term: "Prime d'émission",
      def: "Excédent du prix d'émission d'une action nouvelle sur sa valeur nominale lors d'une augmentation de capital en numéraire (compte 1051). Elle doit être intégralement libérée dès la souscription."
    },
    {
      term: "Droit Préférentiel de Souscription (DPS)",
      def: "Droit négociable attaché à chaque action ancienne lors d'une augmentation de capital en numéraire, destiné à compenser la dilution subie lorsque le prix d'émission est inférieur à la valeur réelle du titre."
    },
    {
      term: "Droit d'Attribution (DA)",
      def: "Droit attaché à chaque action ancienne lors d'une augmentation de capital par incorporation de réserves avec distribution d'actions gratuites."
    },
    {
      term: "Coup d'accordéon",
      def: "Opération d'assainissement financier consistant à réduire le capital pour apurer des pertes (éventuellement sous le minimum légal) sous la condition suspensive d'une augmentation immédiate de capital."
    },
    {
      term: "Boni de liquidation",
      def: "Excédent des capitaux propres nets partagés entre les associés à l'issue de la liquidation sur le montant du capital social remboursé. À l'inverse, une insuffisance constitue un mali de liquidation."
    }
  ],

  /* ==========================================================
     6 PIÈGES CLASSIQUES D'EXAMEN
     ========================================================== */
  traps: [
    {
      title: "Immobiliser les frais de constitution en compte 201",
      trap: "Enregistrer les honoraires du notaire et droits d'enregistrement dans l'ancien compte 201 (Frais d'établissement) pour les amortir sur plusieurs exercices.",
      rule: "Depuis le SYSCOHADA révisé (2017), les charges immobilisées sont supprimées. Tous les frais de constitution sont obligatoirement enregistrés en charges par nature (6324, 646, 6271)."
    },
    {
      title: "Oublier le plafond de 20 % ou inclure le RAN créditeur dans la réserve légale",
      trap: "Calculer 10 % sur (Bénéfice + RAN créditeur antérieur) ou doter la réserve légale au-delà de 20 % du capital social.",
      rule: "La base de la réserve légale est uniquement (Bénéfice net - RAN débiteur antérieur), et la dotation est plafonnée au montant nécessaire pour porter le compte 111 à 20 % du capital."
    },
    {
      title: "Calculer l'intérêt statutaire sur le capital total au lieu du capital libéré",
      trap: "Appliquer le taux d'intérêt statutaire au capital social nominal alors qu'une partie du capital n'est pas encore appelée ou a été libérée en cours d'année.",
      rule: "L'intérêt statutaire rémunère exclusivement le capital libéré et non amorti, prorata temporis pour toute libération intervenue durant l'exercice."
    },
    {
      title: "Libérer partiellement la prime d'émission",
      trap: "Lors d'une augmentation de capital en numéraire libérée du quart ou de la moitié, n'appeler que le quart ou la moitié de la prime d'émission.",
      rule: "L'AUSCGIE impose la libération intégrale (100 %) de la prime d'émission (1051) dès la souscription."
    },
    {
      title: "Passer l'écart de rachat d'actions propres en compte de résultat",
      trap: "Enregistrer en charge HAO (83) ou produit HAO (84) la différence entre le prix de rachat d'actions propres annulées et leur valeur nominale.",
      rule: "L'écart s'impute exclusivement en capitaux propres : débit des réserves distribuables (1181) si le prix de rachat excède le nominal, ou crédit du compte 1058 s'il lui est inférieur."
    },
    {
      title: "Confondre résultat de liquidation et boni de liquidation",
      trap: "Répartir uniquement le résultat de liquidation comme boni en oubliant les réserves antérieures, ou confondre les deux montants.",
      rule: "Le résultat de liquidation (138) ne reflète que les opérations de la période de liquidation, tandis que le boni de liquidation est égal à (Capitaux propres nets à partager - Capital social)."
    }
  ],

  /* ==========================================================
     COMPTES SPÉCIFIQUES SYSCOHADA RÉVISÉ
     ========================================================== */
  extraAccounts: [
    { n: "1011", l: "Capital souscrit, non appelé", c: 1 },
    { n: "1012", l: "Capital souscrit, appelé, non versé", c: 1 },
    { n: "1013", l: "Capital souscrit, appelé, versé, non amorti", c: 1 },
    { n: "1014", l: "Capital souscrit, appelé, versé, amorti", c: 1 },
    { n: "1051", l: "Primes d'émission", c: 1 },
    { n: "1052", l: "Primes d'apport", c: 1 },
    { n: "1058", l: "Autres primes", c: 1 },
    { n: "109", l: "Apporteurs, capital souscrit, non appelé", c: 1 },
    { n: "111", l: "Réserve légale", c: 1 },
    { n: "112", l: "Réserves statutaires ou contractuelles", c: 1 },
    { n: "1181", l: "Réserves facultatives", c: 1 },
    { n: "121", l: "Report à nouveau créditeur", c: 1 },
    { n: "129", l: "Report à nouveau débiteur", c: 1 },
    { n: "1301", l: "Résultat en instance d'affectation : bénéfice", c: 1 },
    { n: "1309", l: "Résultat en instance d'affectation : perte", c: 1 },
    { n: "138", l: "Résultat de liquidation", c: 1 },
    { n: "447", l: "État, impôts retenus à la source", c: 4 },
    { n: "4611", l: "Apporteurs, apports en nature", c: 4 },
    { n: "4612", l: "Apporteurs, apports en numéraire", c: 4 },
    { n: "4613", l: "Apporteurs, capital appelé, non versé", c: 4 },
    { n: "4615", l: "Apporteurs, versements reçus sur augmentation de capital", c: 4 },
    { n: "4616", l: "Apporteurs, versements anticipés", c: 4 },
    { n: "4619", l: "Apporteurs, capital à rembourser", c: 4 },
    { n: "462", l: "Associés, comptes courants", c: 4 },
    { n: "465", l: "Associés, dividendes à payer", c: 4 },
    { n: "467", l: "Apporteurs, restant dû sur capital appelé", c: 4 },
    { n: "4732", l: "Mandataires — Notaire", c: 4 }
  ],

  /* ==========================================================
     CAS PRATIQUE DE SYNTHÈSE (8 points)
     ========================================================== */
  examCase: {
    statement: `<p>La Société Anonyme « ATLANTIQUE IMPORT-EXPORT » est constituée à Cotonou le <strong>02 janvier N</strong> au capital de <strong>20 000 000 F CFA</strong> divisé en <strong>2 000 actions de 10 000 F CFA</strong>. Les apports comprennent :</p>
<ul>
  <li>Un bâtiment entrepôt apporté en nature et évalué par le commissaire aux apports à <strong>8 000 000 F CFA</strong> (800 actions) ;</li>
  <li>Des apports en numéraire pour <strong>12 000 000 F CFA</strong> (1 200 actions), libérés du minimum légal (1/4) dès le 02 janvier N par versement sur le compte bancaire ouvert au nom de la société.</li>
</ul>
<p>Le <strong>08 janvier N</strong>, la société règle par virement bancaire ses frais de constitution : honoraires du notaire <strong>250 000 F CFA</strong>, droits d'enregistrement <strong>150 000 F CFA</strong> et frais d'annonces légales <strong>50 000 F CFA</strong>.</p>
<p>Le <strong>01 juillet N</strong>, le Conseil d'Administration procède à l'appel du <strong>deuxième quart</strong> des apports en numéraire ; tous les actionnaires se libèrent intégralement par virement bancaire le jour même.</p>
<p>L'exercice N (clos le 31 décembre N) dégage un <strong>bénéfice net de 5 000 000 F CFA</strong> (viré en <code>1301</code> à l'ouverture de N+1). L'AGO réunie le <strong>15 mai N+1</strong> adopte le projet d'affectation suivant :</p>
<ul>
  <li>Dotation à la réserve légale conformément à l'AUSCGIE (10 %) ;</li>
  <li>Intérêt statutaire au taux de <strong>6 % l'an</strong> calculé sur le capital libéré et non amorti (prorata temporis) ;</li>
  <li>Dotation à la réserve facultative de <strong>1 200 000 F CFA</strong> ;</li>
  <li>Attribution d'un superdividende unitaire arrondi à la <strong>centaine de F CFA inférieure</strong> ;</li>
  <li>Reliquat porté en report à nouveau créditeur.</li>
</ul>
<p><strong>Travail à faire (8 points) :</strong></p>
<ol>
  <li>Enregistrer au journal toutes les écritures de constitution du 02 janvier N et du 08 janvier N (2,5 points).</li>
  <li>Enregistrer au journal l'appel et la libération du deuxième quart au 01 juillet N (1,5 point).</li>
  <li>Présenter le tableau détaillé d'affectation du bénéfice de l'exercice N (en justifiant le calcul de l'intérêt statutaire prorata temporis) (2,5 points).</li>
  <li>Enregistrer l'écriture d'affectation du résultat au 15 mai N+1, puis celle du paiement par banque le 01 juin N+1 avec retenue à la source IRVM au taux de 10 % (1,5 point).</li>
</ol>`,

    solution: `<p><strong>1. Écritures de constitution (02/01/N et 08/01/N)</strong></p>
<p>Apports en nature : 8 000 000 F CFA (libérés intégralement). Apports en numéraire : 12 000 000 F CFA dont 1/4 appelé à la souscription (3 000 000 F CFA) et 3/4 non appelés (9 000 000 F CFA). Total appelé dès le 02/01/N = 11 000 000 F CFA.</p>
<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé (02/01 — 3/4 numéraire)</td><td>9 000 000</td><td></td></tr>
    <tr><td><code>4611</code></td><td>Apporteurs, apports en nature</td><td>8 000 000</td><td></td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire (1/4 appelé)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé</td><td></td><td>9 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td></td><td>11 000 000</td></tr>
    <tr><td><code>231</code></td><td>Bâtiments industriels, agricoles, administratifs et commerciaux (02/01)</td><td>8 000 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales (encaissement 1er quart)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>4611</code></td><td>Apporteurs, apports en nature</td><td></td><td>8 000 000</td></tr>
    <tr><td><code>4612</code></td><td>Apporteurs, apports en numéraire</td><td></td><td>3 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (02/01 — reclassement)</td><td>11 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>11 000 000</td></tr>
    <tr><td><code>6324</code></td><td>Honoraires des professions réglementées (08/01 — frais de constitution)</td><td>250 000</td><td></td></tr>
    <tr><td><code>646</code></td><td>Droits d'enregistrement</td><td>150 000</td><td></td></tr>
    <tr><td><code>6271</code></td><td>Annonces, insertions</td><td>50 000</td><td></td></tr>
    <tr><td><code>521</code></td><td>Banques locales</td><td></td><td>450 000</td></tr>
  </tbody>
</table>

<p><strong>2. Appel et libération du deuxième quart au 01/07/N (3 000 000 F CFA)</strong></p>
<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1011</code></td><td>Capital souscrit, non appelé (01/07 — appel du 2e quart)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé</td><td></td><td>3 000 000</td></tr>
    <tr><td><code>4613</code></td><td>Apporteurs, capital appelé, non versé (01/07)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>109</code></td><td>Apporteurs, capital souscrit, non appelé</td><td></td><td>3 000 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (01/07 — libération du 2e quart)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>4613</code></td><td>Apporteurs, capital appelé, non versé</td><td></td><td>3 000 000</td></tr>
    <tr><td><code>1012</code></td><td>Capital souscrit, appelé, non versé (01/07 — reclassement)</td><td>3 000 000</td><td></td></tr>
    <tr><td><code>1013</code></td><td>Capital souscrit, appelé, versé, non amorti</td><td></td><td>3 000 000</td></tr>
  </tbody>
</table>

<p><strong>3. Calcul de l'intérêt statutaire et tableau d'affectation du bénéfice N</strong></p>
<ul>
  <li>Apport en nature (8 000 000 F CFA) libéré 12 mois : 8 000 000 × 6 % = <strong>480 000 F CFA</strong> ;</li>
  <li>1er quart numéraire (3 000 000 F CFA) libéré 12 mois : 3 000 000 × 6 % = <strong>180 000 F CFA</strong> ;</li>
  <li>2e quart numéraire (3 000 000 F CFA) libéré le 01/07/N (6 mois sur 12) : 3 000 000 × 6 % × (6/12) = <strong>90 000 F CFA</strong> ;</li>
  <li><strong>Total intérêt statutaire = 480 000 + 180 000 + 90 000 = 750 000 F CFA</strong>.</li>
</ul>
<table>
  <thead>
    <tr><th>Postes</th><th>Calcul</th><th>Montant (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td>Bénéfice net de l'exercice N</td><td>Compte <code>1301</code></td><td>5 000 000</td></tr>
    <tr><td>Réserve légale (10 %)</td><td>10 % × 5 000 000 (inférieure au plafond de 4 000 000)</td><td>- 500 000</td></tr>
    <tr><td><strong>Bénéfice distribuable</strong></td><td>5 000 000 - 500 000</td><td><strong>4 500 000</strong></td></tr>
    <tr><td>Intérêt statutaire (6 %)</td><td>480 000 + 180 000 + 90 000</td><td>- 750 000</td></tr>
    <tr><td>Réserves facultatives</td><td>Décision de l'AGO</td><td>- 1 200 000</td></tr>
    <tr><td>Solde disponible</td><td>4 500 000 - 750 000 - 1 200 000</td><td>2 550 000</td></tr>
    <tr><td>Superdividende (2 000 actions)</td><td>2 550 000 / 2 000 = 1 275 -> arrondi à 1 200 F CFA × 2 000</td><td>- 2 400 000</td></tr>
    <tr><td><strong>Report à nouveau créditeur (<code>121</code>)</strong></td><td>2 550 000 - 2 400 000</td><td><strong>150 000</strong></td></tr>
  </tbody>
</table>
<p>Dividende brut total = 750 000 + 2 400 000 = <strong>3 150 000 F CFA</strong>. Retenue IRVM (10 %) = <strong>315 000 F CFA</strong>. Dividende net payé = <strong>2 835 000 F CFA</strong>.</p>

<p><strong>4. Écritures d'affectation (15/05/N+1) et de mise en paiement (01/06/N+1)</strong></p>
<table>
  <thead>
    <tr><th>Date / Compte</th><th>Libellé</th><th>Débit (F CFA)</th><th>Crédit (F CFA)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>1301</code></td><td>Résultat en instance d'affectation : bénéfice (15/05/N+1)</td><td>5 000 000</td><td></td></tr>
    <tr><td><code>111</code></td><td>Réserve légale</td><td></td><td>500 000</td></tr>
    <tr><td><code>1181</code></td><td>Réserves facultatives</td><td></td><td>1 200 000</td></tr>
    <tr><td><code>465</code></td><td>Associés, dividendes à payer</td><td></td><td>3 150 000</td></tr>
    <tr><td><code>121</code></td><td>Report à nouveau créditeur</td><td></td><td>150 000</td></tr>
    <tr><td><code>465</code></td><td>Associés, dividendes à payer (01/06/N+1 — paiement)</td><td>3 150 000</td><td></td></tr>
    <tr><td><code>447</code></td><td>État, impôts retenus à la source (IRVM 10 %)</td><td></td><td>315 000</td></tr>
    <tr><td><code>521</code></td><td>Banques locales (dividendes nets virés)</td><td></td><td>2 835 000</td></tr>
  </tbody>
</table>`
  }
};
