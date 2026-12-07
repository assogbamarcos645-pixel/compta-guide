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
