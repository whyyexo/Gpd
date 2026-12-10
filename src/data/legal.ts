import { CONTACT_EMAIL } from "@/lib/contact";

export type LegalLocale = "fr" | "en";

export type LegalSection = {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalDoc = {
  slug: "privacy" | "terms" | "cookies";
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
};

const B = {
  name: "Passiondynamik",
  address: "8007 Avenue Émilien-Letarte, Saint-Hyacinthe (Québec)",
  phone: "514-799-7175",
  email: CONTACT_EMAIL,
  brandsFr:
    "Passiondynamik, Passion Detailing, Fireball Canada et Dynamik Esthétique",
  brandsEn:
    "Passiondynamik, Passion Detailing, Fireball Canada and Dynamik Esthétique",
};

const UPDATED_FR = "8 novembre 2026";
const UPDATED_EN = "November 8, 2026";

const privacyFr: LegalDoc = {
  slug: "privacy",
  title: "Politique de confidentialité",
  updated: UPDATED_FR,
  intro: `Cette politique décrit comment ${B.name} recueille, utilise, communique et conserve des renseignements personnels dans le cadre de ses activités au Québec (site web, comptes, soumissions, formations et événements), y compris pour les marques et activités associées ${B.brandsFr}, conformément à la Loi sur la protection des renseignements personnels dans le secteur privé et aux règles canadiennes applicables.`,
  sections: [
    {
      title: "1. Responsable",
      paragraphs: [
        `${B.name} est responsable des renseignements personnels qu’elle détient dans le cadre de ce site et des activités liées à ${B.brandsFr}.`,
        `Adresse : ${B.address}. Téléphone : ${B.phone}. Courriel : ${B.email}.`,
        "Les demandes d’accès, de rectification, de retrait de consentement ou toute question relative à la protection des renseignements personnels doivent être envoyées à ces coordonnées. Nous accusons réception et répondons dans les délais légaux.",
      ],
    },
    {
      title: "2. Renseignements recueillis",
      paragraphs: ["Selon les services utilisés, nous pouvons recueillir :"],
      bullets: [
        "Identité et contact : nom, courriel, téléphone, préférence de contact.",
        "Compte : courriel, authentification (Firebase, y compris Google), jeton de session, historique d’inscriptions et d’activité liée au compte.",
        "Soumission : année, marque et modèle du véhicule, services demandés, message, photos transmises.",
        "Formations et événements : inscription, référence de demande, statut, montants indiqués pour paiement Interac.",
        "Données techniques : adresse IP approximative, appareil, navigateur, pages consultées, langue, journaux serveur, témoins de fonctionnement.",
        "Mesure d’audience : données via Firebase Analytics lorsque le service est actif.",
      ],
    },
    {
      title: "3. Sources",
      paragraphs: [
        "Les renseignements proviennent surtout de vous (formulaires, compte, photos, inscriptions). Des données techniques sont générées automatiquement. Une connexion Google nous transmet les éléments d’identité nécessaires selon les permissions accordées.",
      ],
    },
    {
      title: "4. Finalités",
      paragraphs: ["Ces renseignements servent uniquement à :"],
      bullets: [
        "traiter les soumissions, préparer des devis et assurer le suivi ;",
        "exécuter les services d’esthétique, de protection et de personnalisation automobile ;",
        "gérer les comptes, formations, événements et le suivi des paiements Interac ;",
        "vous joindre au sujet d’une demande, d’un rendez-vous ou d’un service ;",
        "sécuriser le site et prévenir les usages abusifs ;",
        "produire des statistiques d’utilisation ;",
        "respecter la loi et répondre aux autorités compétentes lorsque requis.",
      ],
    },
    {
      title: "5. Consentement",
      paragraphs: [
        "L’envoi d’une soumission, la création d’un compte ou une inscription vaut consentement à la collecte et à l’utilisation nécessaires à ces fins.",
        "Vous pouvez retirer votre consentement, sauf lorsque le traitement est requis pour exécuter un contrat, respecter une obligation légale ou assurer la sécurité. Ce retrait peut limiter certains services.",
      ],
    },
    {
      title: "6. Communication à des tiers",
      paragraphs: [
        "Nous ne vendons pas vos renseignements personnels.",
        "Ils peuvent être communiqués, dans la mesure nécessaire, à des fournisseurs technologiques (hébergement, Firebase / Google, déploiement), à des prestataires liés à un service que vous avez demandé, ou à des autorités lorsque la loi l’exige ou pour faire valoir nos droits.",
        "Si des renseignements sont traités hors Québec, nous prenons des mesures raisonnables pour en assurer une protection équivalente.",
      ],
    },
    {
      title: "7. Conservation",
      paragraphs: [
        "Les renseignements sont conservés le temps nécessaire aux finalités ci-dessus, puis aux délais de prescription, de garantie, de comptabilité ou d’obligations légales.",
        "Les dossiers et photos de soumission sont gardés le temps du traitement et, le cas échéant, du dossier client. Les comptes inactifs peuvent être fermés après un délai raisonnable. Les journaux techniques ont une durée limitée liée à la sécurité.",
        "À l’échéance, les renseignements sont détruits, anonymisés ou archivés de façon sécurisée.",
      ],
    },
    {
      title: "8. Sécurité",
      paragraphs: [
        "Mesures raisonnables en place : sessions signées, accès administrateur restreint, HTTPS, contrôle des téléversements et limitation des accès.",
        "En cas d’incident présentant un risque de préjudice sérieux, nous appliquons les avis prévus par la loi, notamment auprès des personnes concernées et, le cas échéant, de la Commission d’accès à l’information du Québec.",
      ],
    },
    {
      title: "9. Vos droits",
      paragraphs: [
        "Sous réserve des exceptions légales, vous pouvez demander l’accès à vos renseignements, leur rectification, le retrait de consentement lorsque applicable, et la fermeture de votre compte (sous réserve des données que nous devons conserver).",
        `Pour exercer ces droits : ${B.email} ou ${B.phone}.`,
      ],
    },
    {
      title: "10. Mineurs",
      paragraphs: [
        "Le site et les services s’adressent à des personnes majeures ou à des entreprises. Nous ne recueillons pas sciemment de renseignements auprès de mineurs sans le consentement d’un titulaire de l’autorité parentale.",
      ],
    },
    {
      title: "11. Services tiers",
      paragraphs: [
        "Les liens vers des services tiers (cartes, Google, réseaux sociaux) sont régis par leurs propres politiques. Passiondynamik n’en assume pas la responsabilité.",
      ],
    },
    {
      title: "12. Modifications",
      paragraphs: [
        "Cette politique peut être mise à jour. La date en tête de page fait foi. L’utilisation continue du site après publication vaut prise de connaissance de la version en vigueur.",
      ],
    },
    {
      title: "13. Plainte",
      paragraphs: [
        "Si notre réponse ne vous satisfait pas, vous pouvez vous adresser à la Commission d’accès à l’information du Québec.",
      ],
    },
  ],
};

const privacyEn: LegalDoc = {
  slug: "privacy",
  title: "Privacy policy",
  updated: UPDATED_EN,
  intro: `This policy explains how ${B.name} collects, uses, discloses and retains personal information in connection with its activities in Québec (website, accounts, quote requests, training and events), including for the associated brands and activities ${B.brandsEn}, under Québec’s Act respecting the protection of personal information in the private sector and applicable Canadian rules.`,
  sections: [
    {
      title: "1. Controller",
      paragraphs: [
        `${B.name} is responsible for the personal information it holds in connection with this site and activities linked to ${B.brandsEn}.`,
        `Address: ${B.address}. Phone: ${B.phone}. Email: ${B.email}.`,
        "Access, correction, withdrawal of consent and other privacy requests must be sent to those coordinates. We acknowledge receipt and respond within the timelines required by law.",
      ],
    },
    {
      title: "2. Information we collect",
      paragraphs: ["Depending on the services used, we may collect:"],
      bullets: [
        "Identity and contact details: name, email, phone, preferred contact method.",
        "Account data: email, authentication (Firebase, including Google), session token, signup and account activity history.",
        "Quote requests: vehicle year, make and model, requested services, message, uploaded photos.",
        "Training and events: registration, request reference, status, amounts shown for Interac payment.",
        "Technical data: approximate IP address, device, browser, pages viewed, language, server logs, functional cookies.",
        "Audience measurement: data via Firebase Analytics when enabled.",
      ],
    },
    {
      title: "3. Sources",
      paragraphs: [
        "Information comes mainly from you (forms, account, photos, registrations). Technical data is generated automatically. A Google sign-in provides the identity elements needed for the session according to the permissions you grant.",
      ],
    },
    {
      title: "4. Purposes",
      paragraphs: ["We use this information only to:"],
      bullets: [
        "process quote requests, prepare estimates and follow up;",
        "perform detailing, protection and customization services;",
        "manage accounts, training, events and Interac payment follow-up;",
        "contact you about a request, appointment or service;",
        "secure the site and prevent abuse;",
        "produce usage statistics;",
        "comply with the law and respond to competent authorities when required.",
      ],
    },
    {
      title: "5. Consent",
      paragraphs: [
        "Submitting a quote request, creating an account or registering constitutes consent to the collection and use needed for those purposes.",
        "You may withdraw consent except where processing is required to perform a contract, meet a legal obligation or maintain security. Withdrawal may limit certain services.",
      ],
    },
    {
      title: "6. Disclosure to third parties",
      paragraphs: [
        "We do not sell your personal information.",
        "It may be disclosed, only as needed, to technology providers (hosting, Firebase / Google, deployment), to service providers tied to a service you requested, or to authorities when required by law or to assert our rights.",
        "If information is processed outside Québec, we take reasonable steps to ensure equivalent protection.",
      ],
    },
    {
      title: "7. Retention",
      paragraphs: [
        "Information is kept for as long as needed for the purposes above, then for limitation, warranty, accounting or legal retention periods.",
        "Quote files and photos are kept while the request is processed and, where applicable, as part of the client file. Inactive accounts may be closed after a reasonable period. Technical logs are kept for a limited security-related period.",
        "When no longer required, information is destroyed, anonymized or securely archived.",
      ],
    },
    {
      title: "8. Security",
      paragraphs: [
        "Reasonable measures include signed sessions, restricted admin access, HTTPS, upload controls and access limits.",
        "If an incident presents a risk of serious injury, we apply the notices required by law, including to affected persons and, where required, the Commission d’accès à l’information du Québec.",
      ],
    },
    {
      title: "9. Your rights",
      paragraphs: [
        "Subject to legal exceptions, you may request access to your information, correction, withdrawal of consent where applicable, and account closure (subject to information we must retain).",
        `To exercise these rights: ${B.email} or ${B.phone}.`,
      ],
    },
    {
      title: "10. Minors",
      paragraphs: [
        "The site and services are intended for adults or businesses. We do not knowingly collect information from minors without the consent of a person having parental authority.",
      ],
    },
    {
      title: "11. Third-party services",
      paragraphs: [
        "Links to third-party services (maps, Google, social networks) are governed by their own policies. Passiondynamik is not responsible for them.",
      ],
    },
    {
      title: "12. Changes",
      paragraphs: [
        "This policy may be updated. The date at the top of the page controls. Continued use of the site after publication means you have notice of the version then in force.",
      ],
    },
    {
      title: "13. Complaint",
      paragraphs: [
        "If you are not satisfied with our response, you may contact the Commission d’accès à l’information du Québec.",
      ],
    },
  ],
};

const termsFr: LegalDoc = {
  slug: "terms",
  title: "Conditions d’utilisation et de service",
  updated: UPDATED_FR,
  intro: `Les présentes conditions régissent l’accès et l’utilisation du site web de ${B.name}, ainsi que les demandes de soumission, comptes, formations, événements et services d’esthétique automobile offerts depuis Saint-Hyacinthe (Québec). En utilisant le site ou en passant commande d’un service, vous acceptez ces conditions.`,
  sections: [
    {
      title: "1. Entreprise",
      paragraphs: [
        `${B.name} exploite un atelier d’esthétique, de protection et de personnalisation automobile et présente également les activités et marques associées ${B.brandsFr}.`,
        `Adresse : ${B.address}. Téléphone : ${B.phone}. Courriel : ${B.email}.`,
        "Le droit applicable est celui du Québec et du Canada. Tout litige est soumis aux tribunaux compétents du district judiciaire de Saint-Hyacinthe, sauf disposition d’ordre public contraire.",
      ],
    },
    {
      title: "2. Site web",
      paragraphs: [
        "Le site est fourni « tel quel ». Les contenus (textes, photos, vidéos, marques, logos) appartiennent à Passiondynamik, aux marques associées listées ci-dessous, ou à leurs titulaires respectifs. Toute reproduction non autorisée est interdite.",
        "Les prix, délais, disponibilités et descriptions affichés en ligne sont indicatifs tant qu’ils n’ont pas été confirmés par écrit (courriel, devis ou contrat). Les photos de réalisations illustrent des travaux antérieurs et ne garantissent pas un résultat identique.",
        "Nous pouvons modifier, suspendre ou interrompre le site, en tout ou en partie, sans préavis.",
      ],
    },
    {
      title: "2.1 Propriété intellectuelle et droits d’image",
      paragraphs: [
        `Les noms, logos, enseignes, identités visuelles et signes distinctifs de ${B.brandsFr} sont protégés. Leur utilisation, reproduction, modification ou imitation sans autorisation écrite préalable est interdite.`,
        "Les photographies, vidéos, illustrations, captations d’atelier, clichés de véhicules, contenus de formations ou d’événements et tout autre média publié sur ce site ou diffusé dans nos communications appartiennent à Passiondynamik ou aux marques associées susmentionnées, ou sont utilisés sous licence. Les droits d’auteur et droits d’image y afférents sont réservés.",
        "Sauf autorisation écrite, il est interdit de télécharger, copier, republier, diffuser, commercialiser ou exploiter ces images et médias, y compris sur les réseaux sociaux, pour un usage promotionnel tiers ou dans un contexte qui pourrait prêter à confusion avec Passiondynamik, Passion Detailing, Fireball Canada ou Dynamik Esthétique.",
        "Les marques, logos ou produits de fabricants tiers (véhicules, films, produits chimiques, etc.) éventuellement montrés restent la propriété de leurs titulaires ; leur présence n’implique pas d’endossement sauf mention contraire.",
        `Pour toute demande d’autorisation d’usage d’image ou de marque : ${B.email}.`,
      ],
    },
    {
      title: "3. Compte utilisateur",
      paragraphs: [
        "La création d’un compte exige des renseignements exacts. Vous êtes responsable de la confidentialité de vos identifiants et de toute activité effectuée via votre compte.",
        "Nous pouvons suspendre ou fermer un compte en cas d’usage abusif, de fraude, de non-paiement, de fausse information ou de manquement aux présentes conditions.",
      ],
    },
    {
      title: "4. Soumissions et devis",
      paragraphs: [
        "Une demande de soumission n’est pas une commande. Elle nous permet d’évaluer le véhicule et les travaux demandés.",
        "Tout devis communiqué est valable pour la durée indiquée, à défaut pour trente (30) jours, et peut être révisé après inspection réelle du véhicule (état de la peinture, démontage requis, correction supplémentaire, etc.).",
        "Les photos que vous transmettez doivent vous appartenir ou être librement utilisables pour l’évaluation. Vous nous autorisez à les conserver au dossier.",
      ],
    },
    {
      title: "5. Exécution des services",
      paragraphs: [
        "Les services (polissage, céramique, vitres teintées, pellicule pare-pierre et travaux connexes) sont exécutés selon les règles de l’art et les produits convenus.",
        "Le client doit fournir un véhicule accessible, en état de rouler sauf entente contraire, et retirer tout bien de valeur. Passiondynamik n’est pas responsable des objets laissés dans le véhicule.",
        "Des délais peuvent varier selon la charge de l’atelier, les pièces, le séchage ou la cure des produits. Nous vous informons en cas de retard important.",
        "Sauf entente écrite, le paiement est exigible selon les modalités convenues avant la remise du véhicule. Tout solde impayé peut entraîner des frais de garde raisonnables et la rétention du véhicule dans les limites permises par la loi.",
      ],
    },
    {
      title: "6. Formations et événements",
      paragraphs: [
        "L’inscription en ligne constitue une demande. La place est confirmée lorsque Passiondynamik accepte la demande et, le cas échéant, après réception et acceptation du paiement Interac selon les instructions fournies (référence obligatoire dans le message du virement).",
        "Les montants, dates, horaires et contenus affichés peuvent être modifiés. En cas d’annulation par Passiondynamik, les sommes reçues pour l’activité annulée sont remboursées ou reportées, au choix de Passiondynamik, sauf frais déjà engagés clairement identifiés.",
        "Les annulations ou absences du participant sont régies par la politique communiquée au moment de la confirmation. À défaut, les sommes peuvent être non remboursables si l’annulation survient à moins de sept (7) jours de l’activité, sous réserve de la Loi sur la protection du consommateur lorsque applicable.",
      ],
    },
    {
      title: "7. Garanties et limites",
      paragraphs: [
        "Les garanties sur produits ou films, le cas échéant, sont celles du fabricant et les conditions écrites remises au client. Elles peuvent être exclues en cas de collision, vandalisme, mauvais entretien, modification, négligence ou usage non conforme.",
        "Dans les limites permises par la loi, Passiondynamik n’est pas responsable des dommages indirects, perte d’usage, perte de revenus ou préjudice moral. Sa responsabilité totale pour un service donné est limitée au montant payé pour ce service, sauf faute lourde ou intentionnelle, ou disposition d’ordre public.",
        "Rien dans les présentes n’exclut les droits que la Loi sur la protection du consommateur confère au consommateur québécois lorsque celle-ci s’applique.",
      ],
    },
    {
      title: "8. Contenu utilisateur",
      paragraphs: [
        "En téléversant des photos ou textes, vous garantissez disposer des droits nécessaires et nous accordez une licence non exclusive pour les utiliser aux fins d’évaluation, de dossier client et, avec votre accord distinct le cas échéant, de portfolio marketing.",
        "Il est interdit d’utiliser le site pour diffuser du contenu illégal, diffamatoire, trompeur ou portant atteinte aux droits de tiers.",
      ],
    },
    {
      title: "9. Liens et outils tiers",
      paragraphs: [
        "Le site peut rediriger vers des services tiers (authentification Google, cartes, paiements Interac hors site). Ces services ont leurs propres conditions. Passiondynamik n’est pas partie à ces contrats tiers.",
      ],
    },
    {
      title: "10. Force majeure",
      paragraphs: [
        "Passiondynamik n’est pas responsable d’un manquement résultant d’un événement hors de son contrôle raisonnable (panne, sinistre, grève, pandémie, rupture d’approvisionnement, etc.).",
      ],
    },
    {
      title: "11. Modifications",
      paragraphs: [
        "Nous pouvons modifier ces conditions. La version publiée sur le site, avec sa date de mise à jour, prévaut. Pour un service déjà confirmé par écrit, les conditions acceptées au moment de la confirmation demeurent applicables à ce service, sauf entente contraire.",
      ],
    },
    {
      title: "12. Contact",
      paragraphs: [
        `Pour toute question : ${B.email} · ${B.phone} · ${B.address}.`,
      ],
    },
  ],
};

const termsEn: LegalDoc = {
  slug: "terms",
  title: "Terms of use and service",
  updated: UPDATED_EN,
  intro: `These terms govern access to and use of the ${B.name} website, as well as quote requests, accounts, training, events and automotive detailing services offered from Saint-Hyacinthe, Québec. By using the site or ordering a service, you accept these terms.`,
  sections: [
    {
      title: "1. Business",
      paragraphs: [
        `${B.name} operates an automotive detailing, protection and customization shop and also presents the associated activities and brands ${B.brandsEn}.`,
        `Address: ${B.address}. Phone: ${B.phone}. Email: ${B.email}.`,
        "These terms are governed by the laws of Québec and Canada. Disputes are submitted to the courts of the judicial district of Saint-Hyacinthe, subject to any mandatory rules to the contrary.",
      ],
    },
    {
      title: "2. Website",
      paragraphs: [
        "The site is provided “as is”. Content (text, photos, videos, marks, logos) belongs to Passiondynamik, the associated brands listed below, or their respective owners. Unauthorized reproduction is prohibited.",
        "Prices, timelines, availability and descriptions online are indicative until confirmed in writing (email, quote or contract). Project photos show prior work and do not guarantee an identical result.",
        "We may change, suspend or discontinue the site, in whole or in part, without notice.",
      ],
    },
    {
      title: "2.1 Intellectual property and image rights",
      paragraphs: [
        `The names, logos, trade dress, visual identities and distinctive signs of ${B.brandsEn} are protected. Use, reproduction, modification or imitation without prior written authorization is prohibited.`,
        "Photographs, videos, illustrations, shop footage, vehicle images, training or event media and any other media published on this site or in our communications belong to Passiondynamik or the associated brands named above, or are used under licence. Related copyright and image rights are reserved.",
        "Except with written authorization, you may not download, copy, republish, distribute, commercialize or exploit those images and media, including on social networks, for third-party promotional use or in any context that could create confusion with Passiondynamik, Passion Detailing, Fireball Canada or Dynamik Esthétique.",
        "Third-party manufacturer marks, logos or products (vehicles, films, chemicals, etc.) that may appear remain the property of their owners; their presence does not imply endorsement unless stated otherwise.",
        `For authorization to use images or marks: ${B.email}.`,
      ],
    },
    {
      title: "3. User account",
      paragraphs: [
        "Creating an account requires accurate information. You are responsible for keeping your credentials confidential and for activity under your account.",
        "We may suspend or close an account for abuse, fraud, non-payment, false information or breach of these terms.",
      ],
    },
    {
      title: "4. Quotes",
      paragraphs: [
        "A quote request is not an order. It allows us to assess the vehicle and the work requested.",
        "Any quote is valid for the stated period, or failing that for thirty (30) days, and may be revised after physical inspection (paint condition, required disassembly, extra correction, etc.).",
        "Photos you submit must be yours or freely usable for assessment. You authorize us to keep them on file.",
      ],
    },
    {
      title: "5. Performance of services",
      paragraphs: [
        "Services (paint correction, ceramic, window tint, paint protection film and related work) are performed according to trade practice and the products agreed.",
        "You must provide an accessible vehicle, roadworthy unless otherwise agreed, and remove valuables. Passiondynamik is not responsible for items left in the vehicle.",
        "Timelines may vary with shop load, parts, drying or product cure. We will notify you of material delays.",
        "Unless otherwise agreed in writing, payment is due as agreed before vehicle release. Unpaid balances may lead to reasonable storage charges and retention of the vehicle within the limits allowed by law.",
      ],
    },
    {
      title: "6. Training and events",
      paragraphs: [
        "Online registration is a request. A seat is confirmed when Passiondynamik accepts the request and, where applicable, after receipt and acceptance of the Interac payment per the instructions provided (reference required in the transfer message).",
        "Displayed amounts, dates, hours and content may change. If Passiondynamik cancels, amounts received for the cancelled activity are refunded or deferred, at Passiondynamik’s option, except clearly identified costs already incurred.",
        "Participant cancellations or no-shows follow the policy given at confirmation. Failing that, amounts may be non-refundable if cancellation occurs less than seven (7) days before the activity, subject to the Consumer Protection Act where it applies.",
      ],
    },
    {
      title: "7. Warranties and limits",
      paragraphs: [
        "Product or film warranties, if any, are the manufacturer’s and the written conditions given to the client. They may be excluded for collision, vandalism, poor maintenance, modification, negligence or improper use.",
        "To the extent permitted by law, Passiondynamik is not liable for indirect damages, loss of use, loss of income or moral injury. Total liability for a given service is limited to the amount paid for that service, except for intentional or gross fault, or mandatory rules.",
        "Nothing here excludes rights that Québec’s Consumer Protection Act grants to a consumer when that Act applies.",
      ],
    },
    {
      title: "8. User content",
      paragraphs: [
        "By uploading photos or text, you warrant that you hold the necessary rights and grant us a non-exclusive licence to use them for assessment, the client file and, with separate consent where required, marketing portfolio use.",
        "You may not use the site to post illegal, defamatory, misleading content or content that infringes third-party rights.",
      ],
    },
    {
      title: "9. Third-party tools",
      paragraphs: [
        "The site may redirect to third-party services (Google authentication, maps, Interac payments off-site). Those services have their own terms. Passiondynamik is not a party to those third-party contracts.",
      ],
    },
    {
      title: "10. Force majeure",
      paragraphs: [
        "Passiondynamik is not liable for failure resulting from an event beyond its reasonable control (outage, casualty, strike, pandemic, supply failure, etc.).",
      ],
    },
    {
      title: "11. Changes",
      paragraphs: [
        "We may amend these terms. The version published on the site, with its update date, prevails. For a service already confirmed in writing, the terms accepted at confirmation continue to apply to that service unless otherwise agreed.",
      ],
    },
    {
      title: "12. Contact",
      paragraphs: [
        `Questions: ${B.email} · ${B.phone} · ${B.address}.`,
      ],
    },
  ],
};

const cookiesFr: LegalDoc = {
  slug: "cookies",
  title: "Politique relative aux témoins (cookies)",
  updated: UPDATED_FR,
  intro: `Cette page décrit les témoins et technologies similaires utilisés sur le site de ${B.name}, et comment les gérer.`,
  sections: [
    {
      title: "1. Qu’est-ce qu’un témoin ?",
      paragraphs: [
        "Un témoin est un petit fichier déposé sur votre appareil lors de la visite d’un site. Il permet de mémoriser des informations entre les pages ou les sessions.",
      ],
    },
    {
      title: "2. Témoins que nous utilisons",
      paragraphs: ["Sur ce site, les catégories suivantes peuvent être utilisées :"],
      bullets: [
        "Essentiels — session compte (pd_client) : maintien de votre connexion de façon sécurisée (signature cryptographique, durée limitée).",
        "Essentiels — session admin (pd_admin) : accès au panel d’administration pour le personnel autorisé.",
        "Préférences — langue (locale) : mémorisation du français ou de l’anglais.",
        "Mesure — Firebase Analytics (lorsque actif) : statistiques d’usage, pages vues, appareil. Ces témoins ou identifiants sont gérés par Google selon sa configuration.",
      ],
    },
    {
      title: "3. Finalités",
      paragraphs: [
        "Les témoins essentiels sont nécessaires au fonctionnement du compte, de la sécurité et de la langue. Sans eux, certaines fonctions ne marchent pas.",
        "Les témoins de mesure servent à comprendre l’utilisation du site et à l’améliorer. Ils ne sont pas utilisés pour vous vendre des publicités de tiers via ce site.",
      ],
    },
    {
      title: "4. Durée",
      paragraphs: [
        "Les témoins de session compte sont prévus pour une durée d’environ trente (30) jours, renouvelable à la connexion. La session admin est plus courte (environ quatorze (14) jours). La préférence de langue est conservée tant que le témoin n’est pas effacé. Les durées des outils Google dépendent de leurs paramètres.",
      ],
    },
    {
      title: "5. Gestion",
      paragraphs: [
        "Vous pouvez supprimer ou bloquer les témoins dans les réglages de votre navigateur. Le blocage des témoins essentiels peut empêcher la connexion ou certaines fonctions.",
        "Pour les outils Google / Firebase, vous pouvez aussi utiliser les contrôles offerts par Google et les paramètres de confidentialité de votre appareil.",
        `Pour toute question : ${B.email}. Voir aussi notre Politique de confidentialité.`,
      ],
    },
    {
      title: "6. Modifications",
      paragraphs: [
        "Cette politique peut être mise à jour. La date en tête de page fait foi.",
      ],
    },
  ],
};

const cookiesEn: LegalDoc = {
  slug: "cookies",
  title: "Cookie policy",
  updated: UPDATED_EN,
  intro: `This page describes the cookies and similar technologies used on the ${B.name} website, and how to manage them.`,
  sections: [
    {
      title: "1. What is a cookie?",
      paragraphs: [
        "A cookie is a small file stored on your device when you visit a site. It stores information across pages or sessions.",
      ],
    },
    {
      title: "2. Cookies we use",
      paragraphs: ["On this site, the following categories may be used:"],
      bullets: [
        "Essential — account session (pd_client): keeps you signed in securely (cryptographic signature, limited lifetime).",
        "Essential — admin session (pd_admin): access to the admin panel for authorized staff.",
        "Preferences — language (locale): remembers French or English.",
        "Measurement — Firebase Analytics (when enabled): usage statistics, page views, device. Those cookies or identifiers are managed by Google under its configuration.",
      ],
    },
    {
      title: "3. Purposes",
      paragraphs: [
        "Essential cookies are required for account access, security and language. Without them, some features will not work.",
        "Measurement cookies help us understand and improve site use. They are not used to sell you third-party ads through this site.",
      ],
    },
    {
      title: "4. Duration",
      paragraphs: [
        "Account session cookies are set for about thirty (30) days, renewed on sign-in. The admin session is shorter (about fourteen (14) days). Language preference lasts until the cookie is cleared. Google tool durations depend on their settings.",
      ],
    },
    {
      title: "5. Management",
      paragraphs: [
        "You can delete or block cookies in your browser settings. Blocking essential cookies may prevent sign-in or other features.",
        "For Google / Firebase tools, you may also use Google’s controls and your device privacy settings.",
        `Questions: ${B.email}. See also our Privacy policy.`,
      ],
    },
    {
      title: "6. Changes",
      paragraphs: [
        "This policy may be updated. The date at the top of the page controls.",
      ],
    },
  ],
};

const DOCS: Record<LegalLocale, Record<LegalDoc["slug"], LegalDoc>> = {
  fr: { privacy: privacyFr, terms: termsFr, cookies: cookiesFr },
  en: { privacy: privacyEn, terms: termsEn, cookies: cookiesEn },
};

export function getLegalDoc(slug: LegalDoc["slug"], locale: LegalLocale) {
  return DOCS[locale][slug];
}

export const LEGAL_NAV: { slug: LegalDoc["slug"]; href: string }[] = [
  { slug: "privacy", href: "/legal/privacy" },
  { slug: "terms", href: "/legal/terms" },
  { slug: "cookies", href: "/legal/cookies" },
];
