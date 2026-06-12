-- Insértion des données

INSERT INTO categorie (id, nom, description) VALUES
(1, 'Cardio', 'Exercices cardiovasculaires'),
(2, 'Musculation', 'Exercices de renforcement musculaire'),
(3, 'Souplesse', 'Exercices d''etirement et de mobilite');

INSERT INTO exercice
(id, nom, description, niveau_difficulte, duree_estimee, type, video, categorie_id)
VALUES

(2, 'Squat',
'Exercice fondamental pour renforcer les jambes et les fessiers.',
'Avance', 19, 'Musculation',
'videos/musculation/squat.mp4', 2),

(3, 'Etirement des Epaules',
'Exercice d''assouplissement des epaules',
'Debutant', 12, 'Souplesse',
'videos/souplesse/etirement_epaules.mp4', 3),

(4, 'Corde a sauter',
'Exercice cardio ameliorant l''endurance et la coordination.',
'Intermediaire', 23, 'Cardio',
'videos/cardio/corde.mp4', 1),

(5, 'Fentes sautees',
'Exercice cardio intense pour les jambes et le cardio.',
'Debutant', 8, 'Cardio',
'videos/cardio/fentes_sautees.mp4', 1),

(6, 'High Knees',
'Montees de genoux rapides pour travailler le cardio.',
'Avance', 21, 'Cardio',
'videos/cardio/highknees.mp4', 1),

(7, 'Jumping Jacks',
'Exercice classique d''echauffement cardiovasculaire.',
'Intermediaire', 23, 'Cardio',
'videos/cardio/jumpingjacks.mp4', 1),

(8, 'Mountain Climbers',
'Travail du cardio et du gainage simultanement.',
'Debutant', 13, 'Cardio',
'videos/cardio/mountainclimbers.mp4', 1),

(10, 'Curl Biceps',
'Exercice ciblant les biceps avec halteres.',
'Intermediaire', 19, 'Musculation',
'videos/musculation/curl_biceps.mp4', 2),

(11, 'Developpe Couche',
'Exercice de musculation pour les pectoraux.',
'Avance', 11, 'Musculation',
'videos/musculation/developpe_couche.mp4', 2),

(12, 'Kettlebell',
'Travail complet du corps avec kettlebell.',
'Debutant', 24, 'Musculation',
'videos/musculation/kettlebell.mp4', 2),

(13, 'Pompes',
'Exercice classique de renforcement du haut du corps.',
'Avance', 26, 'Musculation',
'videos/musculation/pompes.mp4', 2),

(14, 'Squat Barre',
'Exercice de renforcement des jambes avec barre.',
'Debutant', 9, 'Musculation',
'videos/musculation/squat_barre.mp4', 2),

(15, 'Etirement du Dos',
'Etirement permettant de soulager les tensions du dos.',
'Avance', 38, 'Souplesse',
'videos/souplesse/etirement_dos.mp4', 3),

(16, 'Etirement des Jambes',
'Etirement ameliorant la flexibilite des jambes.',
'Debutant', 23, 'Souplesse',
'videos/souplesse/etirement_jambes.mp4', 3),

(17, 'Yoga Avance',
'Seance avancee de yoga pour la mobilite complete.',
'Avance', 23, 'Souplesse',
'videos/souplesse/yoga_avance.mp4', 3),

(18, 'Yoga Debutant',
'Introduction aux mouvements de yoga.',
'Debutant', 27, 'Souplesse',
'videos/souplesse/yoga_debutant.mp4', 3),

(19, 'Yoga Intermediaire',
'Seance de yoga niveau intermediaire.',
'Avance', 5, 'Souplesse',
'videos/souplesse/yoga_intermediaire.mp4', 3),

(20, 'Exercice avec Ballon',
'Exercice de gainage avec ballon de gym.',
'Debutant', 32, 'Musculation',
'videos/musculation/exercice_ball.mp4', 2),

(22, 'Medicine Ball Slam',
'Lancer du medicine ball pour le cardio.',
'Avance', 4, 'Cardio',
'videos/cardio/medicine_ball.mp4', 1),

(23, 'Traction',
'Exercice de traction a la barre fixe.',
'Debutant', 5, 'Musculation',
'videos/musculation/pull_up.mp4', 2),

(25, 'Course Tapis',
'Course sur tapis de course cardio intensif.',
'Avance', 10, 'Cardio',
'videos/cardio/treadmill.mp4', 1),

(26, 'Shoulder press',
'Developer epaules, travail des deltoides',
'Intermediaire', 10, 'Musculation',
'videos/musculation/shoulder_press.mp4', 2),

(27, 'Resistance Band Row',
'Exercice de tirage avec bande de resistance pour renforcer le dos et les bras.',
'Intermediaire', 24, 'Cardio',
'videos/cardio/resistance_band.mp4', 1);

INSERT INTO equipement (id, nom, label_yolo) VALUES
(1, 'Haltere', 'dumbbell'),
(2, 'Tapis de sport', 'mat'),
(3, 'Ballon de gym', 'exercice_ball'),
(4, 'Corde a sauter', 'jump_rope'),
(5, 'Bande elastique', 'resistance_band'),
(6, 'Medicine Ball', 'medicine_ball'),
(7, 'Velo de salle', 'gym_bike'),
(8, 'Barre de traction', 'pull_up_bar'),
(9, 'Tapis de course', 'treadmill');

INSERT INTO exercice_equipement
(id, equipement_id, exercice_id)
VALUES
(1, 1, 10),
(2, 4, 4),
(3, 2, 18),
(5, 3, 20),
(7, 6, 22),
(8, 8, 23),
(10, 9, 25),
(11, 1, 26),
(12, 5, 27),
(15, 8, 11);