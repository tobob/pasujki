import type { Guide } from '../types';

export const guide: Guide = {
  title: "Comment jouer",
  intro: "Pasujki est un jeu d'association calme pour les enfants de 2 à 5 ans. Une image, une couleur, un motif ou une forme apparaît au milieu de l'écran. L'enfant le fait glisser vers le coin correspondant, ou tape simplement sur ce coin. Il n'y a pas de chronomètre, pas de pénalité et aucune précipitation.",
  basics: [
    { title: "Glisser ou taper", body: "Les plus petits peuvent simplement taper sur un coin. N'importe quel endroit à l'intérieur du coin compte, il n'est donc pas nécessaire de viser précisément." },
    { title: "En cas d'erreur", body: "Rien de grave ne se passe : l'image revient doucement au centre. Après la deuxième erreur, le bon coin s'illumine doucement. S'il vous plaît, ne corrigez pas, encouragez simplement : \"Essayons encore !\"." },
    { title: "Jouer ensemble", body: "Dites à voix haute ce que vous voyez (\"C'est rouge !\") et laissez l'enfant pointer le coin. De courtes sessions suffisent. Chaque niveau se termine par un doux \"bravo\" et un autocollant." },
  ],
  worldsTitle: "Les mondes",
  worlds: [
    { what: "Une image se trouve au milieu et différents objets sont dans les coins. L'enfant trouve celui qui est identique. Au début, seuls 2 coins sont actifs, puis 3 et 4. C'est le monde le plus facile, dès l'âge de 2 ans.", tip: "Pointez et demandez : \"Où est l'autre chaton ?\"" },
    { what: "Une couleur apparaît au milieu et l'enfant choisit le coin avec un objet de cette couleur, par exemple le rouge va avec une fraise rouge.", tip: "Nommez les couleurs à voix haute. Le rouge et le rose sont souvent confondus, ce qui est tout à fait normal." },
    { what: "Une forme (cercle, carré, étoile, cœur) est au milieu et elle correspond à l'objet ayant cette forme.", tip: "Cherchez des formes à la maison : une assiette est un cercle, une fenêtre est un carré." },
    { what: "Une silhouette sombre (une ombre) est au milieu et l'enfant cherche l'image à laquelle elle appartient.", tip: "Demandez : \"À qui appartient cette ombre ?\" Cela entraîne l'attention et l'imagination." },
    { what: "Un motif (rayures, points, carreaux, écailles) est au milieu et il correspond à l'animal ou à l'objet qui le porte, par exemple les rayures vont avec le zèbre.", tip: "Après un niveau, cherchez des motifs dans la pièce : les vêtements, le tapis." },
    { what: "Nous associons des choses qui vont ensemble : maman et bébé, qui mange quoi, qui vit où.", tip: "Posez des questions : \"Qui aime le miel ?\", \"Où vit l'abeille ?\" Expliquez pourquoi." },
    { what: "La météo choisit les objets dont elle a besoin (soleil et lunettes de soleil, pluie et parapluie, neige et écharpe). Les paires sont des objets qui vont habituellement ensemble, comme une chaussette et une chaussure, ou une cuillère et une tasse. Ce monde est pour les enfants plus grands, 4-5 ans.", tip: "Regardez par la fenêtre : \"Quel temps fait-il aujourd'hui ? Que devons-nous prendre pour notre promenade ?\"" },
    { what: "C'est notre terre imaginaire : rien ne correspond vraiment, il n'y a donc pas de mauvaises réponses. Chaque choix de l'enfant est célébré. Les questions sont un jeu pour l'imagination : \"Qui aime le violet ?\", \"Que mangerait un dinosaure ?\", \"Qui reçoit le cadeau ?\"", tip: "C'est une invitation à discuter. Demandez \"Pourquoi la vache aime le bleu ?\" et écoutez. Ne corrigez pas : chaque réponse est une bonne réponse." },
  ],
  tipLabel: "Pour les parents",
};
