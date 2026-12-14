-- ============================================================
-- SINDHARI CLASSES — Seed Data (PostgreSQL / Supabase)
-- Run after schema.sql
-- ============================================================

INSERT INTO notes (id, title, subject, exam, type, author, description, source) VALUES
('N1','Ray Optics — Complete Notes','Physics','Class 12','HTML','Er. R. Sindhari','Refraction, lenses, mirrors and optical instruments explained with solved examples.','seed'),
('N2','Indian Polity — Fundamental Rights','Polity','SSC/Railway','PDF','Sindhari Faculty','Articles 12–35 summarised with previous-year angle for competitive exams.','seed'),
('N3','Quadratic Equations — Shortcut Notes','Maths','Class 10','HTML','Sindhari Faculty','Formula sheet with step-by-step solved problems and speed tricks.','seed'),
('N4','Cell — The Unit of Life','Biology','Class 11','HTML','Dr. N. Sindhari','Diagram-based notes covering cell theory, organelles and their functions.','seed'),
('N5','Static GK — Rivers of India','GK','Bank/SSC','PDF','Sindhari Faculty','Origin, tributaries and dams — a favourite among exam setters.','seed'),
('N6','Chemical Bonding — Concept Map','Chemistry','Class 11','HTML','Sindhari Faculty','Ionic, covalent and metallic bonding with VSEPR theory shortcuts.','seed');

INSERT INTO books (id, title, author, subject, exam, language, pages, description, source) VALUES
('B1','Lucent''s General Knowledge','Lucent Publication','GK','SSC/Railway/Bank','English/Hindi',920,'The most trusted GK reference for every competitive exam in India.','seed'),
('B2','NCERT Physics — Class 12','NCERT','Physics','Class 12/JEE/NEET','English',340,'The foundation text every serious science student must master.','seed'),
('B3','Quantitative Aptitude','R.S. Aggarwal','Maths','SSC/Bank/Railway','English',960,'Chapter-wise practice with thousands of solved and unsolved problems.','seed'),
('B4','A Mirror of Common Errors','Dr. Ashok Kumar Singh','English','SSC/Bank','English',210,'Sharpen grammar accuracy for the English section of every exam.','seed'),
('B5','NCERT History — Class 10','NCERT','History','Class 10','Hindi/English',180,'Nationalism, industrialisation and print culture — board-exam ready.','seed'),
('B6','Objective General English','S.P. Bakshi','English','SSC/Railway','English',640,'Topic-wise objective practice with previous year questions.','seed');

INSERT INTO quizzes (id, title, subject, exam, duration, negative_marking, source) VALUES
('Q1','Physics — Ray Optics Quiz','Physics','Class 12',600,0.25,'seed'),
('Q2','Indian Polity Speed Quiz','Polity','SSC/Railway',480,0.25,'seed'),
('Q3','Basic Maths Booster','Maths','Class 10',420,0.00,'seed');

INSERT INTO quiz_questions (quiz_id, question, options, correct_index, explanation) VALUES
('Q1','What is the SI unit of power of a lens?','["Watt","Dioptre","Joule","Candela"]',1,'Power of a lens is measured in Dioptre (D), the reciprocal of focal length in metres.'),
('Q1','A convex lens always forms a virtual image when the object is placed:','["At focus","Beyond 2F","Between focus and lens","At 2F"]',2,'Object between F and the lens gives a virtual, magnified image on the same side.'),
('Q1','The refractive index of a medium depends on:','["Colour of light","Size of object","Mass of medium","Weight of observer"]',0,'Refractive index varies with wavelength/colour of light (dispersion).'),
('Q1','Which mirror is used as a rear-view mirror in vehicles?','["Concave","Convex","Plane","Cylindrical"]',1,'Convex mirrors give a wider field of view, ideal for rear-view mirrors.'),
('Q1','The power of a concave lens is always:','["Positive","Negative","Zero","Infinite"]',1,'Concave (diverging) lenses have negative focal length, hence negative power.'),
('Q2','Fundamental Rights are enshrined in which part of the Constitution?','["Part II","Part III","Part IV","Part V"]',1,'Part III (Articles 12-35) contains the Fundamental Rights.'),
('Q2','The Right to Property was removed from Fundamental Rights by which amendment?','["42nd","44th","52nd","61st"]',1,'The 44th Amendment (1978) made Right to Property a legal right, not fundamental.'),
('Q2','Which Article abolishes untouchability?','["Article 15","Article 17","Article 19","Article 21"]',1,'Article 17 abolishes untouchability in any form.'),
('Q3','Solve: x^2 - 5x + 6 = 0','["x=2,3","x=1,6","x=-2,-3","x=2,-3"]',0,'Factoring gives (x-2)(x-3)=0, so x=2 or x=3.'),
('Q3','The discriminant of ax^2+bx+c=0 is:','["b^2-4ac","b^2+4ac","2b-4ac","a^2-4bc"]',0,'Discriminant D = b^2 - 4ac determines the nature of roots.');

INSERT INTO mock_tests (id, title, exam, q_count, duration, subjects, source) VALUES
('M1','SSC CGL Tier-1 Full Mock #14','SSC CGL',25,1800,'GK, Maths, Reasoning, English','seed'),
('M2','Class 10 Science — Term Model Test','Class 10',20,1500,'Physics, Chemistry, Biology','seed');

INSERT INTO pyq (id, title, exam, year, q_count, source) VALUES
('P1','SSC CGL 2025 — GK Section (Full Paper)','SSC CGL',2025,25,'seed'),
('P2','Class 12 Physics Board Paper 2025','Class 12 Board',2025,33,'seed'),
('P3','Railway NTPC 2024 — Reasoning Set','Railway NTPC',2024,30,'seed');

INSERT INTO current_affairs (id, title, tag, post_date, source) VALUES
('C1','Union Budget 2026-27 — Key Highlights for Exams','Economy','2026-07-18','seed'),
('C2','India''s New Space Policy — What Aspirants Must Know','Science & Tech','2026-07-15','seed'),
('C3','Important Government Schemes Launched This Month','Polity','2026-07-10','seed');

INSERT INTO videos (id, title, subject, exam, duration, source) VALUES
('V1','Ray Optics in 30 Minutes — Full Chapter','Physics','Class 12','32:10','seed'),
('V2','Percentage Tricks for SSC & Bank Exams','Maths','SSC/Bank','18:45','seed'),
('V3','Fundamental Rights — Polity Marathon','Polity','SSC/Railway','41:02','seed');

INSERT INTO articles (id, title, author, read_time, source) VALUES
('A1','How to Prepare a 6-Month Study Plan for SSC CGL','Sindhari Faculty','6 min','seed'),
('A2','Board Exam vs Competitive Exam — Balancing Both','Sindhari Faculty','4 min','seed'),
('A3','Top 10 Mistakes Students Make While Revising','Sindhari Faculty','5 min','seed');

INSERT INTO downloads (id, title, file_type, file_size, source) VALUES
('D1','2026 Exam Calendar (All Major Exams)','PDF','1.2 MB','seed'),
('D2','Class 10 & 12 Syllabus PDF','PDF','860 KB','seed'),
('D3','Monthly Current Affairs — June 2026','PDF','2.4 MB','seed');
