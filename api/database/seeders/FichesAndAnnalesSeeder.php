<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\Fiche;
use App\Models\Level;
use App\Models\User;
use Illuminate\Database\Seeder;

class FichesAndAnnalesSeeder extends Seeder
{
    public function run(): void
    {
        $levels = Level::query()->get()->keyBy('code');
        $courses = Course::query()->get()->keyBy('level_id');
        $defaultCategory = Category::query()->orderBy('position')->first();
        $admin = User::query()->where('role', 'super_admin')->first();

        $items = [
            // ── LICENCE 1 ─────────────────────────────────────────────
            [
                'level' => 'l1',
                'slug' => 'fiche-l1-bilan-syscohada',
                'title' => 'Fiche Synthèse L1 : Structure du Bilan & Partie Double (SYSCOHADA)',
                'summary' => 'Mémo complet sur les masses du Bilan (Actif immobilisé, Actif circulant, Trésorerie, Ressources stables, Passif circulant) et les règles d\'imputation Débit/Crédit.',
                'description' => 'Indispensable pour les partiels de Comptabilité Générale I (FASEG, ENEAM, BTS).',
                'position' => 1,
                'key_points' => [
                    'Équilibre fondamental : Total Actif = Total Passif (Emplois = Ressources).',
                    'Classes 1 à 5 = Comptes de Bilan ; Classes 6 à 8 = Comptes de Gestion.',
                    'Actif et Charges augmentent au Débit ; Passif et Produits augmentent au Crédit.',
                    'Résultat net (131 bénéfice / 139 perte) = Produits − Charges = Actif − (Capitaux propres hors résultat + Dettes).',
                ],
                'content_html' => '<h3>1. Les grandes masses du Bilan SYSCOHADA révisé</h3>'
                    .'<p>Le bilan photographie le patrimoine de l\'entité à une date donnée. Il oppose les <strong>Emplois (Actif)</strong> classés par liquidité croissante aux <strong>Ressources (Passif)</strong> classées par exigibilité croissante.</p>'
                    .'<ul><li><strong>Actif immobilisé (Classe 2)</strong> : immobilisations incorporelles (21), corporelles (22 à 24) et financières (26-27).</li>'
                    .'<li><strong>Actif circulant (Classes 3 &amp; 4)</strong> : stocks (31 à 38) et créances clients/diverses (411, 409, 445).</li>'
                    .'<li><strong>Trésorerie-Actif (Classe 5)</strong> : banque (521), chèques postaux (531), caisse (571).</li>'
                    .'<li><strong>Ressources stables (Classe 1)</strong> : capital (101), réserves (11), résultat net (131/139), emprunts (162).</li>'
                    .'<li><strong>Passif circulant (Classe 4)</strong> : fournisseurs (401), dettes fiscales et sociales (42, 43, 44).</li></ul>'
                    .'<h3>2. Règle d\'or de la partie double</h3>'
                    .'<blockquote>Pour chaque écriture au journal : Total des sommes au Débit = Total des sommes au Crédit.</blockquote>',
            ],
            [
                'level' => 'l1',
                'slug' => 'annale-l1-faseg-uac-factures-tva',
                'title' => 'Annale FASEG / UAC (L1) : Facturation, Réductions, Transport et TVA 18 %',
                'summary' => 'Sujet type d\'examen L1 FASEG-UAC avec décompte en cascade (Remise, Rabais, Escompte), port facturé (7071), TVA collectée/récupérable 18 % et écritures chez le vendeur et l\'acheteur.',
                'description' => 'Sujet d\'entraînement corrigé — Durée conseillée : 1h30 — Barème : 20 points.',
                'position' => 2,
                'key_points' => [
                    'Toujours calculer les réductions commerciales (Rabais, Remise) avant l\'escompte financier.',
                    'Les réductions commerciales sur facture de Doit ne s\'enregistrent pas ; l\'escompte s\'enregistre (673 chez le vendeur, 773 chez l\'acheteur).',
                    'Au Bénin (UEMOA), la TVA normale est de 18 % calculée sur (Net financier + Port forfaitaire).',
                    'En facture d\'Avoir, les réductions commerciales hors facture s\'enregistrent en 6019 / 7019.',
                ],
                'content_html' => '<h3>Énoncé (Sujet type FASEG / UAC)</h3>'
                    .'<p>Le 12 mars N, la société <strong>COTONOU-NÉGOCE</strong> vend à son client <strong>BENIN-DISTRI</strong> des marchandises pour un montant brut de <strong>4 000 000 F CFA</strong> : remise 5 %, escompte 2 % pour règlement sous huitaine, port forfaitaire 120 000 F CFA HT, TVA 18 %.</p>'
                    .'<h3>Décompte de la facture de Doit</h3>'
                    .'<ul><li>Montant brut : 4 000 000 F</li><li>Remise 5 % : − 200 000 F → <strong>Net commercial : 3 800 000 F</strong></li>'
                    .'<li>Escompte 2 % : − 76 000 F → <strong>Net financier : 3 724 000 F</strong></li>'
                    .'<li>Port forfaitaire : + 120 000 F → <strong>Base TVA : 3 844 000 F</strong></li>'
                    .'<li>TVA 18 % : + 691 920 F → <strong>Net à payer TTC : 4 535 920 F CFA</strong></li></ul>'
                    .'<h3>Écriture corrigée chez le vendeur</h3>'
                    .'<p><strong>Débit :</strong> 411 Clients (4 535 920) ; 673 Escomptes accordés (76 000).<br>'
                    .'<strong>Crédit :</strong> 701 Ventes de marchandises (3 800 000) ; 7071 Ports facturés (120 000) ; 4431 TVA facturée (691 920).</p>',
            ],
            [
                'level' => 'l1',
                'slug' => 'annale-l1-bts-emballages-effets',
                'title' => 'Annale BTS Comptabilité (L1) : Emballages consignés & Effets de commerce',
                'summary' => 'Cas pratique type BTS : consignation d\'emballages récupérables (4194 / 4094), reprise à prix inférieur avec mali/boni, création et remise à l\'escompte d\'une lettre de change (412 / 565).',
                'description' => 'Annale corrigée BTS 1re année — Maîtrise des comptes 4194, 4094, 412 et 415.',
                'position' => 3,
                'key_points' => [
                    'La consignation est une dette conditionnelle chez le fournisseur (4194) et une créance chez le client (4094).',
                    'Si le prix de reprise est inférieur au prix de consignation, la différence est un boni HT (7074) soumis à TVA chez le fournisseur et un mali (6224) chez le client.',
                    'Lors de l\'escompte d\'un effet, le compte 415 (Clients, effets escomptés non échus) constate l\'opération avec 565 (Escompte de crédits ordinaires).',
                ],
                'content_html' => '<h3>1. Traitement des emballages consignés</h3>'
                    .'<p>Consignation de 100 caisses à 5 000 F CFA l\'unité = <strong>500 000 F CFA</strong> (Crédit 4194 chez le vendeur / Débit 4094 chez l\'acheteur).</p>'
                    .'<p>Restitution de 80 caisses reprises à 4 500 F (360 000 F) : différence de 40 000 F TTC (soit 33 898 F HT en 7074 Boni sur reprises d\'emballages + 6 102 F de TVA 4431).</p>'
                    .'<h3>2. Schéma d\'escompte d\'une traite (SYSCOHADA révisé)</h3>'
                    .'<ul><li>Acceptation : Débit 412 Clients, effets à recevoir / Crédit 411 Clients.</li>'
                    .'<li>Remise à l\'escompte : Débit 415 Clients, EENE / Crédit 412.</li>'
                    .'<li>Avis de crédit banque : Débit 521 Banque (Net) + 675 Escompte des effets (Agios) / Crédit 565 Escompte de crédits ordinaires (Nominal).</li></ul>',
            ],

            // ── LICENCE 2 ─────────────────────────────────────────────
            [
                'level' => 'l2',
                'slug' => 'fiche-l2-amortissements-depreciations',
                'title' => 'Fiche Synthèse L2 : Amortissements (Linéaire, Dégressif) & Dépréciations',
                'summary' => 'Toutes les formules d\'amortissement selon le SYSCOHADA révisé (base amortissable, valeur résiduelle, prorata temporis en jours, amortissement dérogatoire 151) et dépréciations des créances clients (416 / 491).',
                'description' => 'Fiche de révision rapide pour les travaux d\'inventaire de Licence 2 (ENEAM / FASEG / BTS).',
                'position' => 4,
                'key_points' => [
                    'Base amortissable = Coût d\'acquisition − Valeur résiduelle prévisionnelle.',
                    'Amortissement linéaire : point de départ = date de mise en service (année commerciale de 360 jours).',
                    'Amortissement dérogatoire (compte 151) = Amortissement fiscal − Amortissement économique (dotation 851 / reprise 861).',
                    'Créances douteuses : reclasser TTC en 4162 puis calculer la dépréciation sur le montant HT (6594 / 491).',
                ],
                'content_html' => '<h3>1. Formules essentielles d\'amortissement</h3>'
                    .'<ul><li><strong>Taux linéaire</strong> : t = 100 / n (en %).</li>'
                    .'<li><strong>Annuité linéaire</strong> : a = Base × t × (j / 360) avec j = nombre de jours depuis la mise en service.</li>'
                    .'<li><strong>Écriture de dotation</strong> : Débit 681 Dotations aux amortissements d\'exploitation / Crédit 28x Amortissements.</li></ul>'
                    .'<h3>2. Dépréciation des créances clients</h3>'
                    .'<p>1) Reclassement TTC : Débit 4162 Créances douteuses / Crédit 411 Clients.<br>'
                    .'2) Dotation sur le montant <strong>Hors Taxes</strong> : Débit 6594 Charges pour dépréciations / Crédit 491 Dépréciations des comptes clients.<br>'
                    .'3) Créance définitivement irrécouvrable : perte HT en 6511, TVA à régulariser en 4431, solde du client en 4162, et reprise intégrale de la dépréciation (491 à 7594).</p>',
            ],
            [
                'level' => 'l2',
                'slug' => 'annale-l2-eneam-travaux-inventaire',
                'title' => 'Annale ENEAM / UAC (L2) : Travaux d\'inventaire, Régularisations & Cessions',
                'summary' => 'Sujet complet d\'examen Licence 2 : régularisation des charges et produits (CCA 476, PCA 477, FNP 408, FAE 4181) et cession d\'un matériel de transport amorti (812 / 822).',
                'description' => 'Annale corrigée ENEAM — Travaux de fin d\'exercice SYSCOHADA révisé.',
                'position' => 5,
                'key_points' => [
                    'Principe d\'indépendance des exercices : rattacher chaque charge et produit à l\'exercice concerné.',
                    'CCA (476) diminue une charge de N ; PCA (477) diminue un produit de N ; FNP (408) ajoute une charge à N.',
                    'Cession d\'immobilisation en 3 étapes : 1) Dotation complémentaire, 2) Sortie de l\'actif (812 VNC + 28x à 24x), 3) Prix de cession (485 à 822 + 4431).',
                ],
                'content_html' => '<h3>1. Régularisations au 31/12/N</h3>'
                    .'<ul><li>Prime d\'assurance annuelle de 600 000 F payée le 01/10/N (couvrant du 01/10/N au 30/09/N+1) : 9 mois concernent N+1 → <strong>CCA = 450 000 F</strong> (Débit 476 / Crédit 625).</li>'
                    .'<li>Facture d\'électricité de décembre N non encore parvenue estimée à 180 000 F HT (TVA 18 % = 32 400 F) : Débit 6052 (180 000) + 4455 (32 400) / Crédit 4081 (212 400).</li></ul>'
                    .'<h3>2. Cession d\'un véhicule (compte 245)</h3>'
                    .'<p>Véhicule acquis 10 000 000 F, amorti à 7 500 000 F à la date de cession, cédé 3 500 000 F HT (TVA 18 % = 630 000 F) :</p>'
                    .'<ul><li>Sortie : Débit 2845 (7 500 000) + 812 VNC (2 500 000) / Crédit 245 (10 000 000).</li>'
                    .'<li>Cession : Débit 485 (4 130 000) / Crédit 822 Produits de cessions (3 500 000) + 4431 TVA (630 000).</li>'
                    .'<li><strong>Plus-value de cession</strong> = 3 500 000 − 2 500 000 = <strong>+ 1 000 000 F CFA</strong>.</li></ul>',
            ],
            [
                'level' => 'l2',
                'slug' => 'annale-l2-bts-rapprochement-paie',
                'title' => 'Annale BTS / L2 : Rapprochement bancaire & Comptabilisation de la Paie (Bénin)',
                'summary' => 'Méthodologie infaillible de l\'état de rapprochement bancaire (compte 521 vs relevé bancaire) et écritures de paie au Bénin (Salaire brut 661, CNSS 431, ITS 4472, Net à payer 422).',
                'description' => 'Cas pratique corrigé conforme au Code Général des Impôts et à la CNSS du Bénin.',
                'position' => 6,
                'key_points' => [
                    'Toujours partir des soldes de fin de période et croiser les opérations non pointées.',
                    'Les agios, virements reçus et prélèvements figurant sur le relevé mais absents du 521 doivent être comptabilisés.',
                    'Part salariale CNSS (3,6 % au Bénin) et ITS sont retenus sur le salaire brut (422) ; charges patronales en 664.',
                ],
                'content_html' => '<h3>1. Règle d\'or de l\'état de rapprochement</h3>'
                    .'<p>Les soldes rapprochés du compte <strong>521 Banque (chez nous)</strong> et du <strong>Relevé bancaire (chez la banque)</strong> doivent être strictement <strong>égaux et de sens opposés</strong>.</p>'
                    .'<h3>2. Schéma comptable de la paie (Bénin)</h3>'
                    .'<ul><li><strong>Constatation du brut</strong> : Débit 661 Rémunérations directes / Crédit 422 Personnel, rémunérations dues.</li>'
                    .'<li><strong>Retenues salariales</strong> : Débit 422 / Crédit 4313 CNSS part salariale (3,6 %) + Crédit 4472 ITS.</li>'
                    .'<li><strong>Charges patronales</strong> : Débit 664 Charges sociales / Crédit 431 CNSS part patronale (16,4 % à 19,4 % selon risque).</li>'
                    .'<li><strong>Règlement du net</strong> : Débit 422 / Crédit 521 Banque.</li></ul>',
            ],

            // ── LICENCE 3 ─────────────────────────────────────────────
            [
                'level' => 'l3',
                'slug' => 'fiche-l3-sig-caf-bfr-frng',
                'title' => 'Fiche Synthèse L3 : SIG, CAF, FRNG, BFR & Trésorerie Nette (SYSCOHADA)',
                'summary' => 'Tableau complet des Soldes Intermédiaires de Gestion du SYSCOHADA révisé (MC, VA, EBE, RE, RF, RAO, RHAO, RN), Capacité d\'Autofinancement Globale (CAFG) et équilibre financier FRNG − BFR = TN.',
                'description' => 'Formulaire de référence pour l\'Analyse Financière et le Diagnostic d\'entreprise en Licence 3.',
                'position' => 7,
                'key_points' => [
                    'EBE = Valeur Ajoutée − Frais de personnel (66) : mesure la performance opérationnelle pure.',
                    'CAFG (méthode soustractive) = EBE + Produits encaissables restants − Charges décaissables restantes.',
                    'FRNG = Ressources stables − Actif immobilisé ; BFR = Actif circulant − Passif circulant.',
                    'Vérification obligatoire : Trésorerie Nette (TN) = FRNG − BFR = Trésorerie-Actif − Trésorerie-Passif.',
                ],
                'content_html' => '<h3>1. Cascade des SIG (SYSCOHADA révisé)</h3>'
                    .'<ol><li><strong>Marge commerciale (MC)</strong> = Ventes de marchandises (701) − Achats de marchandises (601) ± Variation de stocks (6031).</li>'
                    .'<li><strong>Valeur Ajoutée (VA)</strong> = MC + Production de l\'exercice − Consommations intermédiaires (604 à 65).</li>'
                    .'<li><strong>Excédent Brut d\'Exploitation (EBE)</strong> = VA − Charges de personnel (66).</li>'
                    .'<li><strong>Résultat d\'Exploitation (RE)</strong> = EBE + Reprises (791, 798) − Dotations (681, 691).</li>'
                    .'<li><strong>Résultat Financier (RF)</strong> = Produits financiers (77, 797) − Charges financières (67, 697).</li>'
                    .'<li><strong>Résultat Net (RN)</strong> = RAO + RHAO − Participation (87) − Impôt sur le résultat (89).</li></ol>'
                    .'<h3>2. Équilibre financier fonctionnel</h3>'
                    .'<blockquote>FRNG − BFR = Trésorerie Nette (TN). Une TN positive signifie que le FRNG couvre intégralement le BFR.</blockquote>',
            ],
            [
                'level' => 'l3',
                'slug' => 'annale-l3-eneam-analyse-financiere',
                'title' => 'Annale ENEAM / Licence 3 : Diagnostic Financier & Tableau des Flux de Trésorerie (TFT)',
                'summary' => 'Sujet d\'examen Licence 3 Analyse Financière : calcul de la CAFG, variation du BFR, flux de trésorerie opérationnels, d\'investissement et de financement selon le SYSCOHADA révisé.',
                'description' => 'Annale corrigée Licence 3 — Maîtrise du TFT obligatoire dans la liasse SYSCOHADA.',
                'position' => 8,
                'key_points' => [
                    'Le TFT remplace l\'ancien TAFIRE depuis la réforme du SYSCOHADA révisé.',
                    'Flux opérationnels (FA) = CAFG − Variation du BFR d\'exploitation (et HAO).',
                    'Flux d\'investissement (FB) = Cessions d\'immobilisations − Acquisitions d\'immobilisations.',
                    'Variation de trésorerie = FA + FB + FC (Financement) = Trésorerie finale − Trésorerie initiale.',
                ],
                'content_html' => '<h3>Structure du Tableau des Flux de Trésorerie (TFT)</h3>'
                    .'<ul><li><strong>Trésorerie nette au 01/01 (ZA)</strong> : Trésorerie-Actif − Trésorerie-Passif d\'ouverture.</li>'
                    .'<li><strong>Flux des activités opérationnelles (ZB)</strong> : CAFG − Variation des stocks − Variation des créances + Variation du passif circulant.</li>'
                    .'<li><strong>Flux des activités d\'investissement (ZC)</strong> : Décaissements sur acquisitions (21 à 27) + Encaissements sur cessions.</li>'
                    .'<li><strong>Flux des activités de financement (ZD)</strong> : Augmentations de capital + Nouveaux emprunts − Remboursements d\'emprunts − Dividendes versés.</li>'
                    .'<li><strong>Contrôle final</strong> : ZA + ZB + ZC + ZD = Trésorerie nette au 31/12 (ZG).</li></ul>',
            ],
            [
                'level' => 'l3',
                'slug' => 'annale-l3-faseg-augmentation-capital-fusion',
                'title' => 'Annale FASEG / Licence 3 : Comptabilité des Sociétés (Constitution SA & Affectation)',
                'summary' => 'Cas complet de Comptabilité des Sociétés (AUSCGIE / SYSCOHADA) : constitution d\'une SA avec apports en nature et en numéraire libérés par quart, droit préférentiel de souscription (DPS) et projet d\'affectation du résultat.',
                'description' => 'Annale corrigée Licence 3 — Droit des sociétés OHADA (AUSCGIE) & Comptabilité approfondie.',
                'position' => 9,
                'key_points' => [
                    'SA (OHADA) : capital minimum 10 000 000 F CFA ; apports en numéraire libérés au minimum du 1/4 à la souscription.',
                    'Réserve légale obligatoire : 10 % du bénéfice net (après apurement du report à nouveau débiteur), plafonnée à 20 % du capital social.',
                    'Bénéfice distribuable = Résultat net − RAN débiteur − Réserve légale − Réserves statutaires + RAN créditeur.',
                ],
                'content_html' => '<h3>1. Constitution d\'une SA (libération partielle 1/4)</h3>'
                    .'<p>Capital de 20 000 000 F CFA en numéraire libéré du quart (5 000 000 F) chez le notaire :</p>'
                    .'<ul><li>Promesse : Débit 109 Actionnaires, capital non appelé (15 000 000) + 4613 Apporteurs, capital appelé (5 000 000) / Crédit 1011 (15 000 000) + 1012 (5 000 000).</li>'
                    .'<li>Versement : Débit 4732 Mandataires (notaire) 5 000 000 / Crédit 4613 (5 000 000).</li>'
                    .'<li>Reclassement capital appelé versé : Débit 1012 (5 000 000) / Crédit 1013 (5 000 000).</li></ul>'
                    .'<h3>2. Tableau d\'affectation du résultat (AUSCGIE)</h3>'
                    .'<p>Résultat net = 12 000 000 F ; RAN débiteur = − 2 000 000 F → Base réserve légale = 10 000 000 F → <strong>Réserve légale (10 %) = 1 000 000 F</strong> (compte 111) ; Solde distribuable = 9 000 000 F réparti entre dividendes (465) et report à nouveau créditeur (121).</p>',
            ],

            // ── PACK COMPLÉMENTAIRE L1 (+3) ───────────────────────────
            [
                'level' => 'l1',
                'slug' => 'annale-l1-eneam-journal-grand-livre-balance',
                'title' => 'Annale ENEAM / UAC (L1) : Cas complet Journal, Grand-Livre, Balance & Résultat',
                'summary' => 'Sujet de synthèse L1 (20 pts) : de l\'ouverture du bilan jusqu\'à la Balance à 6 colonnes et la détermination du résultat net de l\'entreprise ATLANTIQUE-COM.',
                'description' => 'Sujet complet d\'examen de fin de semestre 1 — ENEAM / FASEG.',
                'position' => 10,
                'key_points' => [
                    'La Balance vérifie 3 égalités : Total Débits = Total Crédits, Total Soldes Débiteurs = Total Soldes Créditeurs, Total Balance = Total Journal.',
                    'Un compte de Classe 6 (Charge) présente normalement un solde débiteur ; un compte de Classe 7 (Produit) un solde créditeur.',
                    'Le résultat net figure à la fois au Compte de Résultat (7 − 6) et au Passif du Bilan (131 ou 139).',
                ],
                'content_html' => '<h3>Énoncé (Cas ATLANTIQUE-COM)</h3>'
                    .'<p>Le 02 janvier N, M. Dossou crée son entreprise avec un apport de <strong>8 000 000 F CFA</strong> (6 500 000 F déposés en banque 521 et 1 500 000 F en caisse 571). Opérations du mois :</p>'
                    .'<ul><li>05/01 : Achat de marchandises à crédit chez Éts Zinsou : 3 000 000 F HT (TVA 18 % = 540 000 F, TTC = 3 540 000 F).</li>'
                    .'<li>10/01 : Acquisition d\'un matériel informatique par chèque : 1 200 000 F HT (TVA 18 % = 216 000 F, TTC = 1 416 000 F).</li>'
                    .'<li>18/01 : Ventes de marchandises au comptant par banque : 4 500 000 F HT (TVA 18 % = 810 000 F, TTC = 5 310 000 F).</li>'
                    .'<li>28/01 : Paiement loyer commercial (6222) par caisse : 250 000 F ; salaires (661) par banque : 600 000 F.</li></ul>'
                    .'<h3>Éléments de corrigé &amp; Résultat</h3>'
                    .'<ul><li>Total Produits (701) = <strong>4 500 000 F</strong> ; Total Charges (601 + 6222 + 661) = 3 000 000 + 250 000 + 600 000 = <strong>3 850 000 F</strong>.</li>'
                    .'<li><strong>Résultat net bénéficiaire (131)</strong> = 4 500 000 − 3 850 000 = <strong>+ 650 000 F CFA</strong> (hors variation de stock final).</li>'
                    .'<li>Liquidation TVA : TVA facturée (810 000) − TVA récupérable (540 000 + 216 000 = 756 000) = <strong>TVA due (4441) = 54 000 F CFA</strong>.</li></ul>',
            ],
            [
                'level' => 'l1',
                'slug' => 'annale-l1-faseg-tva-factures-avoir',
                'title' => 'Annale FASEG (L1) : Déclaration Mensuelle de TVA (18 %) & Factures d\'Avoir',
                'summary' => 'Maîtrisez les factures d\'avoir (retour de marchandises, rabais hors facture 6019/7019, escompte conditionnel) et le bordereau de liquidation de TVA (4441 / 4449).',
                'description' => 'Sujet corrigé FASEG / BTS — Fiscalité courante & TVA au Bénin.',
                'position' => 11,
                'key_points' => [
                    'Un retour de marchandises sur facture d\'avoir s\'enregistre en contre-passation partielle de 701/601 (jamais en 6019/7019).',
                    'Une réduction commerciale accordée hors facture (sur facture d\'avoir) s\'enregistre obligatoirement en 7019 (vendeur) et 6019 (acheteur).',
                    'Le crédit de TVA du mois M−1 (4449) s\'impute sur la TVA due du mois M avant de déterminer la TVA à décaisser (4441).',
                ],
                'content_html' => '<h3>1. Facture d\'Avoir pour retour &amp; rabais</h3>'
                    .'<p>Sur une vente initiale de 2 000 000 F HT (remise 10 %, TVA 18 %), le client retourne 20 % des marchandises (Net commercial retourné = 360 000 F HT, TVA = 64 800 F, Net à déduire = 424 800 F TTC) :</p>'
                    .'<p><strong>Chez le vendeur :</strong> Débit 701 (360 000) + Débit 4431 (64 800) / Crédit 411 Clients (424 800).<br>'
                    .'<strong>Rabais supplémentaire de 50 000 F HT sur le reste :</strong> Débit 7019 RRR accordés (50 000) + Débit 4431 (9 000) / Crédit 411 (59 000).</p>'
                    .'<h3>2. Liquidation mensuelle de la TVA (Bénin)</h3>'
                    .'<p>TVA facturée (443) = 1 440 000 F ; TVA récupérable sur achats (4452) = 920 000 F ; TVA sur immobilisations (4451) = 360 000 F ; Crédit de TVA antérieur (4449) = 210 000 F.</p>'
                    .'<p><strong>Calcul :</strong> 1 440 000 − (920 000 + 360 000 + 210 000) = <strong>− 50 000 F CFA → Nouveau Crédit de TVA à reporter (4449 Débit)</strong>.</p>',
            ],
            [
                'level' => 'l1',
                'slug' => 'fiche-l1-plan-comptes-indispensables',
                'title' => 'Fiche Synthèse L1 : Les 40 Comptes Indispensables du Plan SYSCOHADA',
                'summary' => 'Répertoire express des numéros de comptes SYSCOHADA révisé les plus fréquents aux examens de L1/BTS (Classes 1 à 8) avec leur sens normal et astuces de mémorisation.',
                'description' => 'À réviser la veille de l\'examen pour éviter toute erreur d\'imputation.',
                'position' => 12,
                'key_points' => [
                    'Terminaison 9 en 3e position = compte de sens opposé (4091 Fournisseurs avances, 4191 Clients avances, 6019 RRR obtenus).',
                    'Chiffre 8 en 2e position (Classe 2) = Amortissements (281, 283, 284).',
                    'Chiffre 9 en 2e position (Classes 2, 3, 4, 5) = Dépréciations (29, 39, 49, 59).',
                ],
                'content_html' => '<h3>Comptes clés par classe</h3>'
                    .'<ul><li><strong>Classe 1 :</strong> 101 Capital social · 111 Réserve légale · 121/129 Report à nouveau · 131/139 Résultat net · 162 Emprunts.</li>'
                    .'<li><strong>Classe 2 :</strong> 22 Terrains · 23 Bâtiments · 241 Matériel industriel · 244 Matériel de bureau/info · 245 Matériel de transport · 28x Amortissements.</li>'
                    .'<li><strong>Classe 3 :</strong> 31 Marchandises · 32 Matières premières · 36 Produits finis · 39x Dépréciations.</li>'
                    .'<li><strong>Classe 4 :</strong> 401 Fournisseurs · 411 Clients · 412 Effets à recevoir · 4162 Clients douteux · 422 Personnel · 431 CNSS · 4431 TVA facturée · 4452 TVA récupérable · 4441 TVA due.</li>'
                    .'<li><strong>Classe 5 :</strong> 521 Banques · 565 Escompte de crédits ordinaires · 571 Caisse · 585 Virements de fonds.</li>'
                    .'<li><strong>Classes 6 &amp; 7 :</strong> 601 Achats · 6031 Variation stocks · 61 Transports · 62/63 Services extérieurs · 66 Personnel · 673 Escomptes accordés · 681 Dotations · 701 Ventes · 7071 Ports facturés · 773 Escomptes obtenus.</li></ul>',
            ],

            // ── PACK COMPLÉMENTAIRE L2 (+3) ───────────────────────────
            [
                'level' => 'l2',
                'slug' => 'annale-l2-faseg-stocks-cmup-fifo',
                'title' => 'Annale FASEG / UAC (L2) : Évaluation des Stocks (CMUP, FIFO) & Dépréciations',
                'summary' => 'Cas pratique complet sur les fiches de stock (CMUP fin de période, CMUP après chaque entrée, PEPS/FIFO), écritures de variation de stocks (6031 / 73) et dépréciation (391).',
                'description' => 'Annale corrigée Licence 2 — Méthodes autorisées par le SYSCOHADA révisé.',
                'position' => 13,
                'key_points' => [
                    'Le SYSCOHADA révisé autorise uniquement le CMUP (périodique ou mobile) et le PEPS/FIFO ; le LIFO est strictement interdit.',
                    'En inventaire intermittent : annuler le Stock Initial (Débit 6031 / Crédit 31) puis constater le Stock Final (Débit 31 / Crédit 6031).',
                    'La variation de stock de marchandises (SI − SF) augmente les charges si le stock diminue (déstockage) et les réduit s\'il augmente (stockage).',
                ],
                'content_html' => '<h3>1. Calcul CMUP &amp; FIFO</h3>'
                    .'<p>Stock initial : 200 unités à 1 000 F (= 200 000 F). Entrée du 10/06 : 300 unités à 1 200 F (= 360 000 F). Sortie du 20/06 : 350 unités.</p>'
                    .'<ul><li><strong>CMUP :</strong> (200 000 + 360 000) / (200 + 300) = <strong>1 120 F/unité</strong> → Stock final (150 u) = <strong>168 000 F CFA</strong>.</li>'
                    .'<li><strong>FIFO (PEPS) :</strong> Sortie = 200 u à 1 000 F + 150 u à 1 200 F = 380 000 F → Stock final (150 u à 1 200 F) = <strong>180 000 F CFA</strong>.</li></ul>'
                    .'<h3>2. Écritures au 31/12/N (Inventaire intermittent)</h3>'
                    .'<p>1) Annulation SI : Débit 6031 (200 000) / Crédit 31 (200 000).<br>'
                    .'2) Constatation SF (FIFO) : Débit 31 (180 000) / Crédit 6031 (180 000).<br>'
                    .'3) Dépréciation si valeur de marché = 165 000 F : Débit 6593 (15 000) / Crédit 391 (15 000).</p>',
            ],
            [
                'level' => 'l2',
                'slug' => 'annale-l2-eneam-emprunts-provisions',
                'title' => 'Annale ENEAM (L2) : Tableau d\'Emprunt Indivis & Provisions pour Risques (19)',
                'summary' => 'Construction du tableau d\'amortissement d\'un emprunt bancaire (annuités constantes vs amortissements constants), intérêts courus non échus (1662) et provisions pour litiges (191).',
                'description' => 'Annale corrigée Licence 2 — Opérations de financement et passifs éventuels.',
                'position' => 14,
                'key_points' => [
                    'Intérêts courus au 31/12 : Débit 6712 Intérêts des emprunts / Crédit 1662 Intérêts courus sur emprunts (à contre-passer le 01/01/N+1).',
                    'Une provision pour risques et charges (> 1 an) s\'enregistre au compte 19x (dotation 6911 / reprise 7911) ; à court terme (< 1 an) au compte 499.',
                    'En amortissement constant : A = Capital / n ; en annuité constante : a = Capital × [i / (1 − (1 + i)^−n)].',
                ],
                'content_html' => '<h3>1. Emprunt de 12 000 000 F CFA sur 4 ans à 10 % (01/04/N)</h3>'
                    .'<p>Amortissement annuel constant = 12 000 000 / 4 = <strong>3 000 000 F</strong>. Intérêt de la 1re année = 1 200 000 F (soit 100 000 F/mois).</p>'
                    .'<p><strong>Au 31/12/N (9 mois courus d\'avril à décembre) :</strong> Intérêts courus = 1 200 000 × 9/12 = <strong>900 000 F CFA</strong> → Débit 6712 (900 000) / Crédit 1662 (900 000).</p>'
                    .'<h3>2. Provision pour litige prud\'homal</h3>'
                    .'<p>Litige probable estimé à 2 500 000 F (échéance > 1 an) : Débit 6911 Dotations aux provisions d\'exploitation (2 500 000) / Crédit 191 Provisions pour litiges (2 500 000).</p>',
            ],
            [
                'level' => 'l2',
                'slug' => 'annale-l2-bts-operations-devises-ecarts',
                'title' => 'Annale BTS / L2 : Créances & Dettes en Devises, Écarts de Conversion (478/479)',
                'summary' => 'Traitement complet des opérations en dollars ($) et livres sterling (£) au 31/12 : écart de conversion-Actif (478), écart de conversion-Passif (479) et provision pour perte de change (194).',
                'description' => 'Point technique très fréquent aux examens de BTS et Licence 2 SYSCOHADA.',
                'position' => 15,
                'key_points' => [
                    'Principe de prudence : une perte latente de change (478 Écart de conversion-Actif) entraîne obligatoirement une provision pour perte de change (6791 / 194).',
                    'Un gain latent de change (479 Écart de conversion-Passif) n\'est JAMAIS enregistré en produit dans le résultat.',
                    'Les comptes 478 et 479 sont contre-passés dès l\'ouverture de l\'exercice N+1.',
                ],
                'content_html' => '<h3>Cas pratique (Exportation en USD)</h3>'
                    .'<p>Créance sur un client américain de <strong>10 000 USD</strong> facturée le 15/11/N au cours de <strong>610 F CFA/$</strong> (= 6 100 000 F). Au 31/12/N, le dollar cote <strong>590 F CFA/$</strong> (= 5 900 000 F).</p>'
                    .'<ul><li><strong>Perte latente de change</strong> = 6 100 000 − 5 900 000 = <strong>200 000 F CFA</strong>.</li>'
                    .'<li>1) Constatation écart : Débit 4781 Diminution des créances d\'exploitation (200 000) / Crédit 411 Clients (200 000).</li>'
                    .'<li>2) Provision obligatoire : Débit 6791 Charges pour provisions financières (200 000) / Crédit 194 Provisions pour pertes de change (200 000).</li></ul>',
            ],

            // ── PACK COMPLÉMENTAIRE L3 (+3) ───────────────────────────
            [
                'level' => 'l3',
                'slug' => 'annale-l3-eneam-augmentation-capital-dps-da',
                'title' => 'Annale ENEAM / L3 : Augmentation de Capital (DPS, Prime 1051 & Actions Gratuites)',
                'summary' => 'Sujet complet de Comptabilité des Sociétés L3 : augmentation de capital en numéraire avec prime d\'émission (1051), calcul du DPS, incorporation de réserves et Droit d\'Attribution (DA).',
                'description' => 'Annale corrigée Licence 3 — Maîtrise absolue des formules DPS et DA.',
                'position' => 16,
                'key_points' => [
                    'Prime d\'émission (1051) = (Prix d\'émission E − Valeur nominale VN) × N\' ; elle est TOUJOURS libérée intégralement à la souscription.',
                    'Valeur réelle après opération : V\' = (N × V + N\' × E) / (N + N\').',
                    'DPS = V − V\' ; pour une attribution d\'actions gratuites (E = 0), DA = V − V\'.',
                ],
                'content_html' => '<h3>Énoncé (SA BENIN-INDUSTRIE)</h3>'
                    .'<p>Capital actuel : N = 10 000 actions de VN = 10 000 F, valeur réelle V = <strong>16 000 F</strong>. Émission de N\' = 2 500 actions nouvelles au prix d\'émission E = <strong>13 000 F</strong> (libérées de moitié pour le nominal).</p>'
                    .'<h3>Calculs corrigés</h3>'
                    .'<ul><li><strong>Valeur après émission (V\') :</strong> (10 000 × 16 000 + 2 500 × 13 000) / 12 500 = <strong>15 400 F CFA</strong>.</li>'
                    .'<li><strong>Valeur théorique du DPS :</strong> 16 000 − 15 400 = <strong>600 F CFA</strong>.</li>'
                    .'<li><strong>Somme versée à la souscription :</strong> 2 500 × [(10 000 / 2) + (13 000 − 10 000)] = 2 500 × 8 000 = <strong>20 000 000 F CFA</strong> (dont 7 500 000 F de prime d\'émission 1051 intégralement libérée).</li></ul>',
            ],
            [
                'level' => 'l3',
                'slug' => 'annale-l3-faseg-fusion-absorption',
                'title' => 'Annale FASEG / Master : Fusion-Absorption, Parité d\'Échange & Prime de Fusion',
                'summary' => 'Méthodologie complète des fusions (AUSCGIE / SYSCOHADA) : calcul de la parité d\'échange, nombre de titres à créer, prime de fusion (1053) et écritures chez l\'absorbante et l\'absorbée.',
                'description' => 'Sujet type Licence 3 / Master CCA — Opérations de restructuration.',
                'position' => 17,
                'key_points' => [
                    'Rapport d\'échange (parité) = Valeur globale unitaire de B (absorbée) / Valeur globale unitaire de A (absorbante).',
                    'Augmentation de capital chez A = Nombre d\'actions créées × Valeur nominale de A.',
                    'Prime de fusion (1053) = Valeur d\'apport net de B − Augmentation de capital de A.',
                ],
                'content_html' => '<h3>Cas de fusion simple (Société A absorbe Société B)</h3>'
                    .'<p><strong>Société A :</strong> 20 000 actions de VN 10 000 F, valeur réelle <strong>25 000 F</strong>.<br>'
                    .'<strong>Société B :</strong> 4 000 actions, actif net réel d\'apport = <strong>50 000 000 F</strong> (soit <strong>12 500 F/action</strong>).</p>'
                    .'<h3>Résolution étape par étape</h3>'
                    .'<ul><li><strong>Parité d\'échange :</strong> 12 500 / 25 000 = <strong>1 action A pour 2 actions B</strong>.</li>'
                    .'<li><strong>Actions A à créer :</strong> 4 000 / 2 = <strong>2 000 actions nouvelles</strong>.</li>'
                    .'<li><strong>Augmentation de capital (1013) :</strong> 2 000 × 10 000 = <strong>20 000 000 F CFA</strong>.</li>'
                    .'<li><strong>Prime de fusion (1053) :</strong> 50 000 000 − 20 000 000 = <strong>30 000 000 F CFA</strong>.</li></ul>',
            ],
            [
                'level' => 'l3',
                'slug' => 'annale-l3-evaluation-entreprise-ancc-goodwill',
                'title' => 'Annale Licence 3 : Évaluation d\'Entreprise (ANCC, Goodwill & Valeur de Rendement)',
                'summary' => 'Calculez la valeur patrimoniale (Actif Net Comptable Corrigé — ANCC), la survaleur (Goodwill) et les valeurs financières / de rendement pour évaluer une société OHADA.',
                'description' => 'Sujet corrigé Analyse Financière & Évaluation — L3 / Master.',
                'position' => 18,
                'key_points' => [
                    'ANCC = Capitaux propres − Actif fictif + Plus-values latentes − Moins-values latentes ± Fiscalité différée.',
                    'Valeur mathématique intrinsèque (VMI) = ANCC / Nombre d\'actions.',
                    'Goodwill = Somme actualisée des superbénéfices (Bénéfice courant − Rémunération de l\'actif économique au taux sans risque).',
                ],
                'content_html' => '<h3>Application chiffrée (SA COTONOU-LOGISTIQUE)</h3>'
                    .'<p>Capitaux propres = 150 000 000 F ; Plus-value sur terrain = + 35 000 000 F ; Moins-value sur stock = − 5 000 000 F ; Provision non justifiée = + 10 000 000 F (Impôt IS 30 % sur réintégration).</p>'
                    .'<ul><li><strong>ANCC :</strong> 150 000 000 + 35 000 000 − 5 000 000 + 7 000 000 (net d\'IS) = <strong>187 000 000 F CFA</strong>.</li>'
                    .'<li>Pour 10 000 actions : <strong>VMI = 18 700 F CFA/action</strong>.</li>'
                    .'<li>Si bénéfice net récurrent = 24 000 000 F et taux de capitalisation = 12 % → <strong>Valeur de rendement = 24 000 000 / 0,12 = 200 000 000 F CFA</strong> (20 000 F/action).</li></ul>',
            ],
        ];

        foreach ($items as $item) {
            $level = $levels->get($item['level']);
            if (! $level) {
                continue;
            }
            $course = $courses->get($level->id);

            Fiche::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'level_id' => $level->id,
                    'course_id' => $course?->id,
                    'category_id' => $defaultCategory?->id,
                    'title' => $item['title'],
                    'summary' => $item['summary'],
                    'description' => $item['description'],
                    'content_html' => $item['content_html'],
                    'key_points' => $item['key_points'],
                    'position' => $item['position'],
                    'status' => Fiche::STATUS_PUBLISHED,
                    'published_at' => now(),
                    'created_by' => $admin?->id,
                ]
            );
        }
    }
}
