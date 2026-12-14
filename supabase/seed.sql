-- Catálogo inicial, com valores demonstrativos. Os mesmos de src/data/seed.ts e src/config/business.ts.

insert into public.shop_settings default values;

insert into public.business_hours (weekday, open_min, close_min) values
  (0, null, null), (1, null, null),
  (2, 540, 1200), (3, 540, 1200), (4, 540, 1200), (5, 540, 1200),
  (6, 480, 1080);

-- created_at crescente mantém a ordem da lista no site.
insert into public.services (id, name, description, price_cents, duration_min, created_at) values
  ('corte-masculino', 'Corte masculino', 'Qualquer corte do catálogo, com lavagem e finalização.', 5000, 45, now()),
  ('corte-infantil', 'Corte infantil', 'Até 12 anos, com um responsável ao lado.', 4000, 30, now() + interval '1 second'),
  ('barba', 'Barba', 'Toalha quente, desenho na navalha e óleo.', 3500, 30, now() + interval '2 seconds'),
  ('corte-barba', 'Corte + barba', 'Os dois serviços na mesma cadeira, sem esperar.', 7500, 75, now() + interval '3 seconds'),
  ('pigmentacao', 'Pigmentação', 'Preenche falhas da barba ou do contorno. Dura em média uma semana.', 3000, 30, now() + interval '4 seconds'),
  ('sobrancelha', 'Sobrancelha', 'Limpeza e alinhamento na navalha ou na pinça.', 1500, 15, now() + interval '5 seconds'),
  ('platinado', 'Platinado', 'Descoloração, matização e hidratação. Inclui teste de mecha.', 15000, 150, now() + interval '6 seconds'),
  ('trancas', 'Tranças', 'Nagô, box braids, twist e outras. Preço a partir de: o valor final depende do tamanho e da espessura.', 12000, 120, now() + interval '7 seconds');

insert into public.barbers (id, name, specialty, bio, work_days, created_at) values
  ('davi', 'Davi', 'Degradês e freestyle', 'Degradê milimétrico e desenhos na navalha. Pede a referência em foto e explica cada passo da máquina.', '{2,3,4,5,6}', now()),
  ('renan', 'Renan', 'Tesoura e barba', 'Tesoura, textura e barba com toalha quente. O corte clássico, feito sem pressa.', '{2,3,4,5,6}', now() + interval '1 second'),
  ('caio', 'Caio', 'Química e platinado', 'Descoloração, matização e cuidado com o fio. Faz o teste de mecha antes de qualquer química.', '{3,4,5,6}', now() + interval '2 seconds');
