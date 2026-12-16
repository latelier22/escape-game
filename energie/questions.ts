export type Question = {
  text: string;
  hint: string;
  options?: string[];
  unit?: string;
  rule?: string;
};
function q(text: string, hint: string, ...options: string[]): Question {
  return { text, hint, options: options.length ? options : undefined };
}
function calc(
  text: string,
  unit: string,
  rule: string,
  hint: string,
): Question {
  return { text, unit, rule, hint };
}
export type Station = {
  id: string;
  position: [number, number, number];
  label: string;
  title: string;
  goal: string;
  questions: Question[];
};
export const stations: Station[] = [
  {
    id: "solar",
    position: [-4.8, 0, 4],
    label: "Toit solaire",
    title: "Le toit solaire",
    goal: "Identifier une ressource renouvelable et sa conversion.",
    questions: [
      q(
        "Quelle ressource est renouvelable à l’échelle humaine ?",
        "Cette ressource se renouvelle naturellement grâce aux phénomènes atmosphériques.",
        "Le charbon.",
        "Le vent.",
        "Le pétrole.",
        "Le gaz naturel fossile.",
      ),
      q(
        "Quelle conversion utile réalise un panneau photovoltaïque ?",
        "Repérez ce que le panneau reçoit et ce qu’il fournit.",
        "Énergie électrique vers énergie mécanique.",
        "Énergie thermique vers énergie chimique.",
        "Énergie chimique vers énergie électrique.",
        "Énergie du rayonnement solaire vers énergie électrique.",
      ),
      q(
        "Pourquoi une batterie peut-elle être utile pour alimenter un éclairage la nuit à partir de panneaux photovoltaïques ?",
        "La production et l’utilisation peuvent avoir lieu à des moments différents.",
      ),
      calc(
        "Pendant une période donnée, les panneaux délivrent une puissance électrique constante de 200 W durant 5 h. Quelle énergie électrique produisent-ils en kWh ? On néglige les pertes après les panneaux.",
        "kWh",
        "Prenez le nombre entier de kWh obtenu.",
        "Calculez d’abord l’énergie en Wh, puis convertissez en kWh.",
      ),
    ],
  },
  {
    id: "storage",
    position: [-5, 0, 0],
    label: "Stockage",
    title: "L’armoire de stockage",
    goal: "Distinguer énergie, puissance et capacité en Ah.",
    questions: [
      q(
        "Quelle unité permet d’exprimer directement une énergie stockée ?",
        "Une puissance et une énergie sont deux grandeurs différentes.",
        "Le kW.",
        "Le V.",
        "Le kWh.",
        "Le A.",
      ),
      q(
        "Dans une batterie rechargeable, l’énergie est principalement stockée sous quelle forme ?",
        "La recharge modifie l’état chimique des constituants.",
        "Électrochimique.",
        "Cinétique, grâce à une pièce tournante.",
        "Potentielle de pesanteur, grâce à une masse élevée.",
        "Sonore.",
      ),
      q(
        "Un élève affirme « Une batterie de 50 Ah contient forcément plus d’énergie qu’une batterie de 30 Ah. » Quelle donnée manque pour pouvoir comparer ?",
        "Utilisez la relation E ≈ U × Q.",
      ),
      calc(
        "Une batterie a une tension nominale de 12 V et une capacité de 50 Ah. Estimez l’énergie nominale stockée en Wh.",
        "Wh",
        "Prenez le chiffre des centaines en Wh.",
        "Multipliez la tension nominale par la capacité en Ah.",
      ),
    ],
  },
  {
    id: "pack",
    position: [-3.7, 0, -4.8],
    label: "Pack batterie",
    title: "Le pack batterie",
    goal: "Comprendre les associations série et parallèle.",
    questions: [
      q(
        "Deux batteries identiques de 12 V et 20 Ah sont montées en série. Quelles sont les caractéristiques nominales de l’ensemble idéal ?",
        "En série, le même courant traverse les deux batteries.",
        "12 V et 40 Ah.",
        "24 V et 40 Ah.",
        "12 V et 20 Ah.",
        "24 V et 20 Ah.",
      ),
      q(
        "Trois batteries identiques de 12 V et 5 Ah sont montées en parallèle. Quelles sont les caractéristiques nominales de l’ensemble idéal ?",
        "En parallèle, la tension est commune aux différentes branches.",
        "36 V et 5 Ah.",
        "12 V et 15 Ah.",
        "36 V et 15 Ah.",
        "12 V et 5 Ah.",
      ),
      q(
        "Deux modules identiques stockent chacun 1 kWh. On les monte en série. L’ensemble stocke-t-il nominalement 1 kWh ou 2 kWh ? Justifiez brièvement.",
        "Ne confondez pas la capacité en Ah et l’énergie en kWh.",
      ),
      calc(
        "Huit modules de 48 V sont montés en série. Calculez la tension nominale totale en V.",
        "V",
        "Prenez le chiffre des unités en V.",
        "Additionnez huit fois la tension d’un module.",
      ),
    ],
  },
  {
    id: "car",
    position: [3.7, 0, -4.8],
    label: "Véhicule",
    title: "Le véhicule à remettre en route",
    goal: "Estimer une autonomie et comprendre les conversions.",
    questions: [
      q(
        "Une consommation de 20 kWh/100 km signifie que le véhicule…",
        "L’unité associe une quantité d’énergie et une distance.",
        "Consomme en moyenne 20 kWh pour parcourir 100 km dans les conditions considérées.",
        "Possède forcément une batterie de 20 kWh.",
        "Fournit constamment une puissance de 20 kW.",
        "Peut parcourir au maximum 100 km avec n’importe quelle batterie.",
      ),
      q(
        "En traction, lorsque la batterie alimente le moteur pour faire avancer le véhicule, quelle est la conversion utile du moteur ?",
        "Distinguez le rôle de la batterie de celui du moteur.",
        "Énergie mécanique vers énergie électrique.",
        "Énergie chimique vers énergie lumineuse.",
        "Énergie électrique vers énergie mécanique.",
        "Énergie thermique vers énergie nucléaire.",
      ),
      q(
        "Citez deux facteurs qui peuvent réduire l’autonomie réelle par rapport à une estimation faite dans des conditions favorables.",
        "Pensez à la conduite, à la température et aux équipements utilisés.",
      ),
      calc(
        "Le véhicule dispose de 60 kWh utilisables. Sa consommation moyenne vaut 20 kWh/100 km. Calculez son autonomie théorique, sans réserve supplémentaire.",
        "km",
        "Prenez le chiffre des centaines en km.",
        "Combien de trajets de 100 km peut-on alimenter avec 60 kWh ?",
      ),
    ],
  },
  {
    id: "brake",
    position: [5, 0, 0],
    label: "Freinage",
    title: "Le freinage régénératif",
    goal: "Identifier l’énergie récupérée et le rôle de la machine.",
    questions: [
      q(
        "Pendant un freinage régénératif, la machine électrique fonctionne comme…",
        "Les roues entraînent la machine et de l’électricité est produite.",
        "Un réservoir de carburant.",
        "Un générateur entraîné par les roues.",
        "Une batterie supplémentaire.",
        "Un dispositif qui crée de l’énergie à partir de rien.",
      ),
      q(
        "Quel trajet décrit correctement le transfert utile pendant un freinage régénératif vers une batterie capable d’accepter la recharge ?",
        "Commencez par l’organe qui transmet l’énergie mécanique.",
        "Batterie → convertisseur → machine → roues.",
        "Freins à disque → réservoir de carburant.",
        "Batterie → panneau photovoltaïque → roues.",
        "Roues → machine génératrice → convertisseur → batterie.",
      ),
      q(
        "Le freinage régénératif permet-il de récupérer toute l’énergie cinétique initiale d’une voiture réelle ? Justifiez.",
        "Pensez aux frottements et aux échauffements.",
      ),
      calc(
        "Un véhicule de masse 1 000 kg roule à 10 m/s. Calculez son énergie cinétique en J avant le freinage.",
        "J",
        "Prenez le chiffre des dizaines de milliers en J.",
        "La vitesse doit être élevée au carré dans Ec = 0,5 × m × v².",
      ),
    ],
  },
  {
    id: "balance",
    position: [4.8, 0, 4],
    label: "Bilan",
    title: "Le bilan énergétique final",
    goal: "Tenir compte des pertes et des limites de récupération.",
    questions: [
      q(
        "La batterie du véhicule est complètement chargée. Que peut faire son système de gestion pendant une demande de freinage régénératif ?",
        "La batterie possède une limite de charge.",
        "Augmenter sans limite la charge de la batterie.",
        "Supprimer tous les frottements.",
        "Limiter ou empêcher la recharge pour protéger la batterie.",
        "Transformer automatiquement le véhicule en panneau solaire.",
      ),
      q(
        "Une voiture descend à vitesse constante grâce à un couple de retenue régénératif. Quelle énergie peut alors alimenter la récupération ?",
        "À vitesse constante, l’énergie cinétique reste constante, mais l’altitude diminue.",
        "L’énergie potentielle de pesanteur qui diminue pendant la descente.",
        "Une énergie cinétique qui augmente nécessairement.",
        "Une énergie créée par la batterie déjà pleine.",
        "L’énergie nucléaire des roues.",
      ),
      q(
        "Sur une descente idéale, une voiture roule en roue libre, sans couple générateur. La seule présence de la descente garantit-elle une recharge ? Justifiez en une phrase.",
        "Pour produire de l’électricité, la machine doit prélever de l’énergie mécanique.",
      ),
      calc(
        "Lors d’un autre freinage, 200 kJ sont disponibles à l’entrée de la chaîne de récupération. Son rendement global, jusqu’au stockage dans la batterie, est de 80 %. Calculez l’énergie effectivement stockée en kJ.",
        "kJ",
        "Prenez le chiffre des dizaines en kJ.",
        "Multipliez l’énergie disponible par 0,80.",
      ),
    ],
  },
];
