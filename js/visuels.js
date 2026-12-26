/* Guide MonTirSportif : pictogrammes (dossiers, thèmes, profils) et schémas des dossiers, en SVG, 6 langues.
   MTS_V.p(nom) → pictogramme ; MTS_V.schema(id, langue) → schéma légendé en tête d'un dossier. */
(function () {
  'use strict';
  var P = {
    /* dossiers */
    annonce: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="16.6" cy="7.4" r="2.2" stroke-dasharray="1.6 1.4"/><path d="M14.9 9.1 13 11"/>',
    lacher: '<path d="M3 15h7.5a3.5 3.5 0 0 0 3.5-3.5V9"/><path d="M14 9c0 4 2 7.5 5 9"/><path d="M10.5 15c.5 2.5 2.2 4.4 4.5 5"/><path d="M3 19h6"/><path d="M17 6.5l2-2M19.5 9l2.5-.5"/>',
    visee: '<path d="M3 16h7v-6h4v6h7"/><rect x="10.9" y="8" width="2.2" height="8" rx=".4" fill="currentColor" stroke="none"/><circle cx="12" cy="5" r="2.2"/><path d="M3 19.5h18"/>',
    position: '<circle cx="9" cy="4.5" r="2"/><path d="M9 7v7l-2.5 7M9 14l2.5 7"/><path d="M9 8.5h9.5"/><path d="M18.5 7.5v2"/><path d="M5 21h9"/>',
    scatt: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M5.5 13.5c2-3.5 3.5 1 5-2s2.5-3 4-1 2 .5 3.5-1"/><circle cx="17.8" cy="9.6" r="1.1" fill="currentColor"/><path d="M8.5 20.5h7M12 17v3.5"/>',
    mental: '<path d="M9.5 20.5v-3a6.5 6.5 0 1 1 6-3.6l1.5 2.6-2 .7v2.3h-2.5"/><path d="M11 8.2a2.3 2.3 0 1 1 3 2.2c-.6.2-.9.7-.9 1.3"/><circle cx="13.1" cy="13.8" r=".4" fill="currentColor"/>',
    corps: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9.5l7 1.5 7-1.5M12 11v4.5l-3 5.5M12 15.5l3 5.5"/><path d="M19 13.5c1 .8 1.5 1.8 1.5 3M5 13.5c-1 .8-1.5 1.8-1.5 3"/>',
    sq: '<rect x="3" y="3.5" width="18" height="14" rx="2"/><circle cx="12" cy="10.5" r="4.5"/><circle cx="12" cy="10.5" r="1.5"/><circle cx="14.2" cy="8.6" r=".9" fill="currentColor"/><path d="M9 20.5h6M12 17.5v3"/>',
    competition: '<path d="M7.5 3.5h9v4a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5H4.5a3 3 0 0 0 3 3.5M16.5 5h3a3 3 0 0 1-3 3.5"/><path d="M12 12v4M8.5 20.5h7l-1-4.5h-5z"/>',
    /* sites */
    pistol: '<path d="M3 7.5h16.5v4H11l-1.5 2H8l-1.5 6.5h-4L5 11.5H3z"/><path d="M10.2 11.5c0 1.6.6 2.4 1.8 2.4"/>',
    edt: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4.5c3 2 8 2 11 0v-4.5M21.5 9.5v5"/>',
    rifle: '<path d="M2.5 13.5h11l2.5-2h5.5v3h-4l-2 2.5h-3.5l-1-1.5H2.5z"/><path d="M8 13.5V11h4v2.5M21.5 11.5v-2"/>',
    prep: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M5 12.5h3.2l1.5-2.5 2.3 5 1.6-2.5H19"/>',
    thot: '<path d="M4 5.5c3-1 5.5-.8 8 1 2.5-1.8 5-2 8-1V19c-3-1-5.5-.8-8 1-2.5-1.8-5-2-8-1z"/><path d="M12 6.5V20"/>',
    iau: '<path d="M3 12h15"/><path d="M7 4.5c3 2.5 3 12.5 0 15"/><path d="M7 4.5 16 12 7 19.5"/><path d="m18 12 3-1.6v3.2z"/>',
    handi: '<circle cx="11" cy="4.5" r="1.8"/><path d="M11 7.5V13h5l2 5.5"/><path d="M11 10h4"/><path d="M8.2 10.8a5.5 5.5 0 1 0 7.6 6.6"/>',
    tar: '<circle cx="12" cy="10" r="6.5"/><circle cx="12" cy="10" r="3"/><circle cx="12" cy="10" r=".8" fill="currentColor"/><path d="m8 21 2-4.8M16 21l-2-4.8"/>',
    mlaic: '<path d="M3 9.5h12.5l3-2v4.2l-3 1.3H10l-1 1.5H7l-1.5 5.5h-3L4.5 13H3z"/><path d="M15.5 9.5V7l2-1.2"/>',
    /* thèmes */
    decouvrir: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    technique: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
    timer: '<path d="M6.5 3h11M6.5 21h11M8 3v3.5c0 2.5 4 4 4 5.5s-4 3-4 5.5V21M16 3v3.5c0 2.5-4 4-4 5.5s4 3 4 5.5V21"/><path d="M10.3 18.3 12 16.6l1.7 1.7"/>',
    outils: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M10 2.5h4M12 2.5v3.5M18.5 6.5l1.5-1.5"/>',
    preparation: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/><path d="M5 12.5h3.2l1.5-2.5 2.3 5 1.6-2.5H19"/>',
    materiel: '<path d="M14.5 6.5a4 4 0 0 0-5.2 5.2L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.2-5.2l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    securite: '<path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    encadrer: '<circle cx="8" cy="7" r="2.6"/><circle cx="17" cy="9" r="2"/><path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h1A4.5 4.5 0 0 1 13 18.5V20M14.5 20v-1a3.5 3.5 0 0 1 3.5-3.5h.5A3 3 0 0 1 21.5 18.5V20"/>',
    parents: '<circle cx="7" cy="5.5" r="2.2"/><circle cx="17" cy="5.5" r="2.2"/><circle cx="12" cy="12" r="1.8"/><path d="M4 21v-8a3 3 0 0 1 6 0M20 21v-8a3 3 0 0 0-6 0M10 21v-3a2 2 0 0 1 4 0v3"/>',
    prov: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="3"/><circle cx="12" cy="15" r=".6"/>',
    club: '<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5h4v5"/><path d="M15.5 6V2.5h3l-1 1 1 1h-3"/>',
    actu: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="m12 11.8 1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>',
    culture: '<path d="M4 5.5c3-1 5.5-.8 8 1 2.5-1.8 5-2 8-1V19c-3-1-5.5-.8-8 1-2.5-1.8-5-2-8-1z"/><path d="M12 6.5V20"/>',
    sites: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    autres: '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',
    /* profils de « Par où commencer ? » */
    debuter: '<path d="M12 21v-9"/><path d="M12 12C12 7.5 9 5 4.5 5c0 4.5 3 7 7.5 7zM12 14c0-4 2.6-6.5 7-6.5 0 4-2.6 6.5-7 6.5z"/><path d="M7 21h10"/>',
    progresser: '<path d="M3.5 20.5h17"/><path d="m4.5 16 5-5 3.5 3.5 6.5-7"/><path d="M15 7.5h4.5V12"/>',
    competition: '<path d="M7.5 3.5h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5H4.5a3 3 0 0 0 3 4M16.5 5h3a3 3 0 0 1-3 4M12 13v3.5M8.5 20.5h7l-1-4h-5z"/>',
    carabine: '<path d="M2.5 13.5h11l2.5-2h5.5v3h-4l-2 2.5h-3.5l-1-1.5H2.5z"/><path d="M8 13.5V11h4v2.5M21.5 11.5v-2"/>',
    sq: '<rect x="3" y="3.5" width="18" height="13" rx="2"/><circle cx="12" cy="10" r="4"/><circle cx="12" cy="10" r="1.2" fill="currentColor"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    tar: '<path d="M4 16.5V9h12.5l2 2v3h-3v2.5z"/><path d="M8 16.5v4h3.5l1-4M16.5 9V6.5M4 12h12"/>',
    handi: '<circle cx="11" cy="4" r="1.9"/><path d="M11 6.5V13h6l2.5 5"/><path d="M11 9h5"/><path d="M8 10.5a6 6 0 1 0 8.3 7"/>'
  };
  P.encadrer2 = P.encadrer; P.ecole = P.edt;
  function p(nom, cls) {
    var d = P[nom] || P.autres;
    return '<svg class="' + (cls || 'pic') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  /* ---------- Schémas des dossiers ---------- */
  var L = function (a) { return a; };
  var TXT = {
    annonce: {
      t: ['Annoncer, puis comparer', 'Call, then compare', 'Ansagen, dann vergleichen', 'Anunciar y luego comparar', 'Chiamare, poi confrontare', 'Anunciar e depois comparar'],
      a: ['l’annonce : où je crois que le coup est parti', 'the call: where I think the shot went', 'die Ansage: wohin ich den Schuss vermute', 'el anuncio: donde creo que ha ido el disparo', 'la chiamata: dove penso sia andato il colpo', 'o anúncio: onde acho que o tiro foi'],
      b: ['l’impact réel, vu ensuite sur la cible', 'the real shot, seen afterwards on the target', 'der echte Treffer, danach auf der Scheibe gesehen', 'el impacto real, visto después en el blanco', 'il colpo reale, visto dopo sul bersaglio', 'o impacto real, visto depois no alvo'],
      c: ['l’écart : plus il est petit, plus l’annonce est juste', 'the gap: the smaller it is, the better the call', 'der Abstand: je kleiner, desto genauer die Ansage', 'la desviación: cuanto menor, más acertado el anuncio', 'lo scarto: più è piccolo, più la chiamata è giusta', 'o desvio: quanto menor, mais certo o anúncio']
    },
    lacher: {
      t: ['Les trois temps du lâcher', 'The three stages of the release', 'Die drei Phasen der Schussabgabe', 'Los tres tiempos del disparo', 'I tre tempi dello sgancio', 'Os três tempos do disparo'],
      a: ['Jusqu’au point dur (la bossette) : le doigt rattrape la course sans bouger l’arme', 'Up to the first-stage wall: the finger takes up the slack without moving the gun', 'Bis zum Druckpunkt: Der Finger nimmt den Vorweg, ohne die Waffe zu bewegen', 'Hasta el punto duro: el dedo recoge el recorrido sin mover el arma', 'Fino al punto duro: il dito recupera la corsa senza muovere l’arma', 'Até ao ponto duro: o dedo recolhe o curso sem mexer a arma'],
      b: ['Pression continue, droite vers l’arrière, l’œil sur le guidon', 'Steady pressure, straight back, eye on the front sight', 'Gleichmäßiger Druck, gerade nach hinten, Blick aufs Korn', 'Presión continua, recta hacia atrás, el ojo en el punto de mira', 'Pressione continua, dritta all’indietro, occhio sul mirino', 'Pressão contínua, a direito para trás, o olho no ponto de mira'],
      c: ['Le départ surprend… et l’on reste en position : la tenue', 'The shot breaks by surprise… and you stay in position: follow-through', 'Der Schuss bricht überraschend… und du bleibst im Anschlag: Nachhalten', 'El disparo sorprende… y uno se queda en posición: el mantenimiento', 'Il colpo parte a sorpresa… e si resta in posizione: la tenuta', 'O tiro sai de surpresa… e fica-se em posição: o acompanhamento']
    },
    visee: {
      t: ['L’image de visée', 'The sight picture', 'Das Visierbild', 'La imagen de puntería', 'L’immagine di mira', 'A imagem de pontaria'],
      a: ['Le guidon, bien net : c’est lui que l’œil regarde', 'The front sight, sharp: this is what the eye looks at', 'Das Korn, scharf: Darauf schaut das Auge', 'El punto de mira, bien nítido: es lo que mira el ojo', 'Il mirino, ben nitido: è lui che l’occhio guarda', 'O ponto de mira, bem nítido: é para ele que o olho olha'],
      b: ['Le cran de mire : guidon au centre, jours égaux à gauche et à droite', 'The rear sight: front sight centred, equal light left and right', 'Die Kimme: Korn mittig, gleiches Licht links und rechts', 'El alza: punto de mira centrado, luces iguales a izquierda y derecha', 'La tacca: mirino al centro, luci uguali a sinistra e a destra', 'A alça: ponto de mira ao centro, luzes iguais à esquerda e à direita'],
      c: ['La cible, floue, posée au-dessus : la zone de visée sous le noir', 'The target, blurred, sitting above: the aiming area below the black', 'Die Scheibe, unscharf, darüber: der Zielbereich unter dem Spiegel', 'El blanco, borroso, encima: la zona de puntería bajo el negro', 'Il bersaglio, sfocato, sopra: la zona di mira sotto il nero', 'O alvo, desfocado, por cima: a zona de pontaria por baixo do preto']
    },
    position: {
      t: ['Une position stable, naturelle, toujours la même', 'A stable, natural position, always the same', 'Ein stabiler, natürlicher, immer gleicher Anschlag', 'Una posición estable, natural, siempre igual', 'Una posizione stabile, naturale, sempre uguale', 'Uma posição estável, natural, sempre igual'],
      a: ['Les pieds écartés de la largeur des épaules, le poids réparti', 'Feet shoulder-width apart, weight spread evenly', 'Füße schulterbreit, Gewicht gleichmäßig verteilt', 'Los pies separados a la anchura de los hombros, el peso repartido', 'I piedi alla larghezza delle spalle, peso distribuito', 'Os pés afastados à largura dos ombros, o peso repartido'],
      b: ['Le bras tendu sans crispation, l’épaule basse', 'Arm extended without tension, shoulder down', 'Arm gestreckt ohne Verkrampfung, Schulter tief', 'El brazo extendido sin tensión, el hombro bajo', 'Il braccio teso senza rigidità, spalla bassa', 'O braço esticado sem tensão, o ombro baixo'],
      c: ['L’axe des pieds tourné vers la cible : l’arme y revient seule, yeux fermés', 'Foot line turned towards the target: the gun returns there on its own, eyes closed', 'Fußachse zur Scheibe gedreht: Die Waffe kehrt mit geschlossenen Augen von selbst dorthin zurück', 'El eje de los pies girado hacia el blanco: el arma vuelve sola, con los ojos cerrados', 'L’asse dei piedi rivolto al bersaglio: l’arma ci torna da sola, a occhi chiusi', 'O eixo dos pés virado para o alvo: a arma volta lá sozinha, de olhos fechados']
    }
  };
  TXT.scatt = {
    t: ['Les 4 couleurs du tracé SCATT', 'The 4 colours of the SCATT trace', 'Die 4 Farben der SCATT-Kurve', 'Los 4 colores del trazado SCATT', 'I 4 colori della traccia SCATT', 'As 4 cores do traçado SCATT'],
    a: ['Vert : de l’entrée dans la cible à 1 s avant le coup, la stabilisation', 'Green: from entering the target to 1 s before the shot, settling', 'Grün: vom Eintritt in die Scheibe bis 1 s vor dem Schuss, das Einpendeln', 'Verde: de la entrada en el blanco a 1 s antes del disparo, la estabilización', 'Verde: dall’ingresso nel bersaglio a 1 s prima del colpo, la stabilizzazione', 'Verde: da entrada no alvo até 1 s antes do tiro, a estabilização'],
    b: ['Jaune : de 1 s à 0,2 s avant le coup, la tenue qui juge la stabilité', 'Yellow: from 1 s to 0.2 s before the shot, the hold that shows stability', 'Gelb: von 1 s bis 0,2 s vor dem Schuss, das Halten, das die Stabilität zeigt', 'Amarillo: de 1 s a 0,2 s antes del disparo, el sostén que muestra la estabilidad', 'Giallo: da 1 s a 0,2 s prima del colpo, la tenuta che mostra la stabilità', 'Amarelo: de 1 s a 0,2 s antes do tiro, a sustentação que mostra a estabilidade'],
    c: ['Bleu : les 0,2 dernières secondes, le lâcher', 'Blue: the last 0.2 seconds, the release', 'Blau: die letzten 0,2 Sekunden, die Schussabgabe', 'Azul: los últimos 0,2 segundos, el disparo', 'Blu: gli ultimi 0,2 secondi, lo sgancio', 'Azul: os últimos 0,2 segundos, o disparo'],
    d: ['Rouge : après le coup, la continuation (ce que fait l’arme après le départ)', 'Red: after the shot, the continuation (what the gun does after the break)', 'Rot: nach dem Schuss, das Nachhalten (was die Waffe nach dem Schuss macht)', 'Rojo: después del disparo, la continuación (lo que hace el arma tras la salida)', 'Rosso: dopo il colpo, la continuazione (cosa fa l’arma dopo la partenza)', 'Vermelho: depois do tiro, a continuação (o que a arma faz após a saída)']
  };
  TXT.mental = {
    t: ['Le mental, avant, pendant et après le match', 'The mind, before, during and after the match', 'Das Mentale, vor, während und nach dem Wettkampf', 'La mente, antes, durante y después de la competición', 'La mente, prima, durante e dopo la gara', 'A mente, antes, durante e depois da prova'],
    a: ['Avant : un plan de match, une check-list, une routine connue par cœur', 'Before: a match plan, a checklist, a routine known by heart', 'Vorher: ein Wettkampfplan, eine Checkliste, eine auswendig gelernte Routine', 'Antes: un plan de competición, una lista de control, una rutina sabida de memoria', 'Prima: un piano di gara, una checklist, una routine conosciuta a memoria', 'Antes: um plano de prova, uma lista de verificação, uma rotina sabida de cor'],
    b: ['Pendant : penser au geste, pas au score ; respirer, rester dans le présent', 'During: think of the technique, not the score; breathe, stay in the present', 'Währenddessen: an die Technik denken, nicht ans Ergebnis; atmen, im Moment bleiben', 'Durante: pensar en el gesto, no en la puntuación; respirar, quedarse en el presente', 'Durante: pensare al gesto, non al punteggio; respirare, restare nel presente', 'Durante: pensar no gesto, não na pontuação; respirar, ficar no presente'],
    c: ['Après : analyser à froid ce qui a marché, pour le prochain match', 'After: calmly analyse what worked, for the next match', 'Danach: in Ruhe auswerten, was funktioniert hat, für den nächsten Wettkampf', 'Después: analizar en frío lo que ha funcionado, para la próxima competición', 'Dopo: analizzare a mente fredda ciò che ha funzionato, per la prossima gara', 'Depois: analisar a frio o que resultou, para a próxima prova']
  };
  TXT.materiel = {
    t: ['Régler son pistolet, dans l’ordre', 'Adjusting your pistol, in order', 'Die Pistole einstellen, der Reihe nach', 'Ajustar la pistola, por orden', 'Regolare la pistola, in ordine', 'Ajustar a pistola, por ordem'],
    a: ['La crosse : adaptée à la main, pour une prise toujours identique', 'The grip: fitted to the hand, for an identical hold every time', 'Der Griff: an die Hand angepasst, für einen immer gleichen Griff', 'La empuñadura: adaptada a la mano, para un agarre siempre idéntico', 'L’impugnatura: adattata alla mano, per una presa sempre identica', 'A coronha: adaptada à mão, para uma pega sempre idêntica'],
    b: ['La détente : sa position sous le doigt, sa course et son poids', 'The trigger: its position under the finger, its travel and weight', 'Der Abzug: seine Lage unter dem Finger, sein Weg und sein Gewicht', 'El gatillo: su posición bajo el dedo, su recorrido y su peso', 'Il grilletto: la posizione sotto il dito, la corsa e il peso', 'O gatilho: a posição sob o dedo, o curso e o peso'],
    c: ['La hausse : un clic ≈ 1,2 mm à 10 m, dans le sens où l’on veut voir partir les impacts', 'The rear sight: one click ≈ 1.2 mm at 10 m, in the direction you want the shots to go', 'Die Kimme: ein Klick ≈ 1,2 mm auf 10 m, in die Richtung, in die die Treffer wandern sollen', 'El alza: un clic ≈ 1,2 mm a 10 m, en el sentido en que se quiere que vayan los impactos', 'La tacca: un clic ≈ 1,2 mm a 10 m, nella direzione in cui si vogliono spostare i colpi', 'A alça: um clique ≈ 1,2 mm a 10 m, no sentido para onde se quer que os impactos vão']
  };
  TXT.securite = {
    t: ['Les règles d’or', 'The golden rules', 'Die goldenen Regeln', 'Las reglas de oro', 'Le regole d’oro', 'As regras de ouro'],
    a: ['Toujours considérer une arme comme chargée, et la diriger vers les cibles', 'Always treat a gun as loaded, and point it at the targets', 'Eine Waffe immer als geladen betrachten und auf die Scheiben richten', 'Considerar siempre un arma como cargada y dirigirla hacia los blancos', 'Considerare sempre un’arma come carica e puntarla verso i bersagli', 'Considerar sempre uma arma como carregada e apontá-la para os alvos'],
    b: ['Le doigt hors de la détente tant qu’on n’est pas prêt à tirer', 'Finger off the trigger until you are ready to shoot', 'Finger weg vom Abzug, solange man nicht schussbereit ist', 'El dedo fuera del gatillo mientras no se esté listo para disparar', 'Il dito fuori dal grilletto finché non si è pronti a sparare', 'O dedo fora do gatilho enquanto não se está pronto para atirar'],
    c: ['Arme posée en sécurité : mécanisme ouvert, drapeau de sécurité ; protéger yeux et oreilles', 'Gun put down safe: action open, safety flag; protect eyes and ears', 'Waffe sicher abgelegt: Verschluss offen, Sicherheitsfahne; Augen und Ohren schützen', 'Arma dejada en seguridad: mecanismo abierto, bandera de seguridad; proteger ojos y oídos', 'Arma posata in sicurezza: otturatore aperto, bandierina di sicurezza; proteggere occhi e orecchie', 'Arma pousada em segurança: mecanismo aberto, bandeira de segurança; proteger olhos e ouvidos']
  };
  TXT.ecole = {
    t: ['Les cibles couleur, comme les ceintures au judo', 'The colour targets, like belts in judo', 'Die Farbscheiben, wie die Gürtel im Judo', 'Los blancos de color, como los cinturones en judo', 'I bersagli colorati, come le cinture nel judo', 'Os alvos de cor, como os cintos no judo'],
    a: ['Découverte : blanche et jaune, le tir en sécurité et les bases', 'Discovery: white and yellow, safe shooting and the basics', 'Entdecken: Weiß und Gelb, sicheres Schießen und die Grundlagen', 'Descubrimiento: blanca y amarilla, el tiro seguro y las bases', 'Scoperta: bianca e gialla, il tiro in sicurezza e le basi', 'Descoberta: branca e amarela, o tiro em segurança e as bases'],
    b: ['Initiation : orange et verte, la position, la séquence, les premiers matchs', 'Initiation: orange and green, position, sequence, first matches', 'Einführung: Orange und Grün, Anschlag, Ablauf, erste Wettkämpfe', 'Iniciación: naranja y verde, la posición, la secuencia, las primeras competiciones', 'Iniziazione: arancione e verde, la posizione, la sequenza, le prime gare', 'Iniciação: laranja e verde, a posição, a sequência, as primeiras provas'],
    c: ['Perfectionnement : bleue, marron et arc-en-ciel, vers l’autonomie', 'Improvement: blue, brown and rainbow, towards autonomy', 'Vervollkommnung: Blau, Braun und Regenbogen, hin zur Selbstständigkeit', 'Perfeccionamiento: azul, marrón y arcoíris, hacia la autonomía', 'Perfezionamento: blu, marrone e arcobaleno, verso l’autonomia', 'Aperfeiçoamento: azul, castanha e arco-íris, rumo à autonomia']
  };
  var A = '#e0601f', B = '#2c6fb7', N = '#1b2430', G = '#8a94a3';
  function puce(n, x, y, col) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + col + '"/><text x="' + x + '" y="' + (y + 4.5) + '" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="Inter,Arial,sans-serif">' + n + '</text>'; }
  var DESSIN = {
    annonce: function () {
      var s = '<rect x="20" y="10" width="200" height="200" rx="6" fill="#fff" stroke="#d3d9e1"/>';
      [92, 76, 60, 44].forEach(function (r, i) { s += '<circle cx="120" cy="110" r="' + r + '" fill="' + (i >= 1 ? N : 'none') + '" stroke="' + (i >= 1 ? '#fff' : N) + '" stroke-width="1.2"/>'; });
      [28, 14].forEach(function (r) { s += '<circle cx="120" cy="110" r="' + r + '" fill="none" stroke="#fff" stroke-width="1.2"/>'; });
      s += '<line x1="146" y1="80" x2="160" y2="138" stroke="' + A + '" stroke-width="2.5" stroke-dasharray="5 4"/>';
      s += '<circle cx="146" cy="80" r="9" fill="none" stroke="' + A + '" stroke-width="3"/><circle cx="160" cy="138" r="7" fill="#fff" stroke="' + A + '" stroke-width="2"/>';
      return s + puce(1, 146, 56, A) + puce(2, 186, 150, B) + puce(3, 176, 104, G);
    },
    lacher: function () {
      var s = '<line x1="20" y1="170" x2="220" y2="170" stroke="#d3d9e1" stroke-width="2"/>';
      s += '<path d="M30 160 C 60 160, 70 150, 90 140 S 130 120, 150 90 L 165 40" fill="none" stroke="' + A + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<line x1="165" y1="30" x2="165" y2="175" stroke="' + N + '" stroke-dasharray="4 4"/><path d="M165 22 l-6 -9 h12 z" fill="' + N + '"/>';
      s += '<rect x="165" y="40" width="50" height="130" fill="rgba(44,111,183,.10)"/>';
      s += '<text x="200" y="185" font-size="11" text-anchor="middle" fill="' + G + '" font-family="Inter,Arial,sans-serif">t →</text><text x="26" y="30" font-size="11" fill="' + G + '" font-family="Inter,Arial,sans-serif">↑ F</text>';
      return s + puce(1, 50, 140, A) + puce(2, 112, 105, A) + puce(3, 190, 110, B);
    },
    visee: function () {
      var s = '<rect x="20" y="10" width="200" height="200" rx="6" fill="#f4f6f8"/>';
      s += '<circle cx="120" cy="62" r="34" fill="#3a4350" opacity=".55" filter="url(#flou)"/>';
      s += '<rect x="30" y="122" width="70" height="78" fill="' + N + '"/><rect x="140" y="122" width="70" height="78" fill="' + N + '"/><rect x="100" y="150" width="40" height="50" fill="' + N + '"/>';
      s += '<rect x="111" y="122" width="18" height="78" fill="' + N + '" stroke="#f4f6f8" stroke-width="1.2"/>';
      s += '<line x1="100" y1="121.5" x2="140" y2="121.5" stroke="' + A + '" stroke-width="1.5"/>';
      return '<defs><filter id="flou"><feGaussianBlur stdDeviation="4"/></filter></defs>' + s + puce(1, 120, 165, A) + puce(2, 65, 160, B) + puce(3, 168, 50, G);
    },
    position: function () {
      var s = '<line x1="20" y1="196" x2="220" y2="196" stroke="#d3d9e1" stroke-width="2"/>';
      s += '<circle cx="80" cy="44" r="14" fill="none" stroke="' + N + '" stroke-width="3"/>';
      s += '<path d="M80 58 L80 125 M80 125 L60 194 M80 125 L100 194" fill="none" stroke="' + N + '" stroke-width="4" stroke-linecap="round"/>';
      s += '<path d="M80 72 L180 72" stroke="' + N + '" stroke-width="4" stroke-linecap="round"/><path d="M180 66 h22 v10 h-14 v8 h-8 z" fill="' + N + '"/>';
      s += '<path d="M48 196 h24 M88 196 h24" stroke="' + A + '" stroke-width="5" stroke-linecap="round"/>';
      s += '<path d="M60 206 L100 206" stroke="' + B + '" stroke-width="2" stroke-dasharray="4 3"/><path d="M104 206 l-6 -4 v8 z" fill="' + B + '"/>';
      return s + puce(1, 140, 180, A) + puce(2, 130, 52, A) + puce(3, 130, 214, B);
    }
  };
  DESSIN.scatt = function () {
    var s = '<rect x="20" y="10" width="200" height="200" rx="6" fill="#fff" stroke="#d3d9e1"/>';
    [80, 60, 40].forEach(function (r, i) { s += '<circle cx="120" cy="110" r="' + r + '" fill="' + (i ? N : 'none') + '" stroke="' + (i ? '#fff' : N) + '" stroke-width="1.2"/>'; });
    s += '<circle cx="120" cy="110" r="20" fill="none" stroke="#fff" stroke-width="1.2"/>';
    s += '<path d="M40 196 C 60 170, 70 160, 85 150 S 110 150, 105 135" fill="none" stroke="#2e9e4f" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M105 135 C 100 122, 128 126, 122 116 S 112 104, 124 106" fill="none" stroke="#f2b705" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M124 106 C 128 107, 129 110, 126 112" fill="none" stroke="#2c6fb7" stroke-width="3.2" stroke-linecap="round"/>';
    s += '<path d="M126 112 C 122 118, 116 112, 120 104 S 132 98, 128 92" fill="none" stroke="#c41e3a" stroke-width="2.6" stroke-linecap="round"/>';
    s += '<circle cx="124" cy="109" r="5" fill="#fff" stroke="' + A + '" stroke-width="2"/>';
    return s + puce(1, 50, 160, '#2e9e4f') + puce(2, 88, 118, '#d49a00') + puce(3, 150, 122, '#2c6fb7') + puce(4, 150, 86, '#c41e3a');
  };
  DESSIN.mental = function () {
    var s = '<line x1="30" y1="118" x2="210" y2="118" stroke="#d3d9e1" stroke-width="3" stroke-linecap="round"/>';
    [[50, A, 'M41 108 h18 M41 116 h18 M41 124 h12'], [120, B, 'M112 118 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M120 112 v6 l4 3'], [190, G, 'M182 124 l5 -6 4 3 7 -9']].forEach(function (x, i) {
      s += '<circle cx="' + x[0] + '" cy="118" r="26" fill="#fff" stroke="' + x[1] + '" stroke-width="3"/><path d="' + x[2] + '" fill="none" stroke="' + x[1] + '" stroke-width="2.4" stroke-linecap="round"/>';
    });
    s += '<path d="M78 118 h14 M148 118 h14" stroke="' + N + '" stroke-width="2"/><path d="M92 113 l6 5 -6 5 M162 113 l6 5 -6 5" fill="none" stroke="' + N + '" stroke-width="2"/>';
    return s + puce(1, 50, 72, A) + puce(2, 120, 72, B) + puce(3, 190, 72, G);
  };
  DESSIN.materiel = function () {
    var s = '<path d="M30 70 h170 v30 h-90 l-12 16 h-14 l-14 66 h-40 l24 -82 h-24 z" fill="#eef1f4" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M104 116 c0 12 4 18 14 18" fill="none" stroke="' + N + '" stroke-width="3"/><rect x="186" y="58" width="12" height="12" fill="' + N + '"/><rect x="40" y="58" width="8" height="12" fill="' + N + '"/>';
    return s + puce(1, 58, 150, A) + puce(2, 120, 150, A) + puce(3, 192, 38, A);
  };
  DESSIN.securite = function () {
    var s = '<rect x="20" y="40" width="200" height="140" rx="10" fill="#fff" stroke="#d3d9e1"/>';
    s += '<circle cx="190" cy="110" r="22" fill="' + N + '"/><circle cx="190" cy="110" r="12" fill="none" stroke="#fff" stroke-width="1.5"/>';
    s += '<path d="M40 100 h70 v14 h-36 l-6 8 h-6 l-6 30 h-16 l10 -38 h-10 z" fill="' + N + '"/>';
    s += '<path d="M118 107 h44" stroke="#2e9e4f" stroke-width="3" stroke-dasharray="6 4"/><path d="M162 101 l9 6 -9 6 z" fill="#2e9e4f"/>';
    s += '<path d="M62 92 l8 -22 h26 l-4 10 4 10 h-26" fill="#ffd400" stroke="' + N + '" stroke-width="1.5"/>';
    return s + puce(1, 140, 88, A) + puce(2, 80, 150, B) + puce(3, 106, 62, G);
  };
  DESSIN.ecole = function () {
    var cols = ['#ffffff', '#ffd400', '#f28c28', '#2e9e4f', '#2c6fb7', '#7b4a2a', 'arc'], s = '<defs><linearGradient id="arc" x1="0" x2="1"><stop offset="0" stop-color="#e5473d"/><stop offset=".33" stop-color="#ffd400"/><stop offset=".66" stop-color="#2e9e4f"/><stop offset="1" stop-color="#2c6fb7"/></linearGradient></defs>';
    cols.forEach(function (c, i) { var x = 34 + i * 29, y = 150 - i * 14;
      s += '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (c === 'arc' ? 'url(#arc)' : c) + '" stroke="' + N + '" stroke-width="1.6"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="none" stroke="' + (c === '#ffffff' || c === '#ffd400' ? N : '#fff') + '" stroke-width="1.3"/>'; });
    s += '<path d="M28 178 h184" stroke="#d3d9e1" stroke-width="2"/>';
    return s + puce(1, 48, 186, A) + puce(2, 106, 186, B) + puce(3, 178, 186, G);
  };
  function schema(id, lang) {
    var T = TXT[id]; if (!T) return '';
    var li = Math.max(0, ['fr', 'en', 'de', 'es', 'it', 'pt'].indexOf(lang));
    return '<figure class="schema"><svg viewBox="' + ({ mental: '10 50 220 100', materiel: '10 20 220 180', securite: '10 30 220 160', ecole: '10 50 220 150' }[id] || '0 0 240 225') + '" role="img" aria-label="' + T.t[li] + '">' + DESSIN[id]() + '</svg><figcaption><b>' + T.t[li] + '</b><ol>' + ['a', 'b', 'c', 'd'].filter(function (k) { return T[k]; }).map(function (k) { return '<li>' + T[k][li] + '</li>'; }).join('') + '</ol></figcaption></figure>';
  }
  void L;
  /* « Mis à jour le 26 décembre 2026 », dans la langue de la page */
  function maj(iso, lang) {
    if (!iso) return '';
    var T = { fr: ['Mis à jour le', 'fr-FR'], en: ['Updated on', 'en-GB'], de: ['Aktualisiert am', 'de-DE'], es: ['Actualizado el', 'es-ES'], it: ['Aggiornato il', 'it-IT'], pt: ['Atualizado em', 'pt-PT'] }, t = T[lang] || T.fr;
    return t[0] + ' ' + new Date(iso + 'T12:00:00').toLocaleDateString(t[1], { day: 'numeric', month: 'long', year: 'numeric' });
  }
  window.MTS_V = { p: p, schema: schema, maj: maj };
})();
