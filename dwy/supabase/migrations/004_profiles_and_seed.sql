-- December, With You. — 004 profiles + starter content
-- Run ONCE (seed rows have no unique keys, running twice duplicates them).
-- Run AFTER creating the two Auth users (see README). Emails follow username@december-with-you.app
insert into public.profiles (id, username, display_name, role)
select id, 'debugk.id', 'Ian', 'ian' from auth.users where email = 'debugk.id@december-with-you.app'
on conflict (id) do nothing;
insert into public.profiles (id, username, display_name, role)
select id, 'gembrotl.id', 'Aza', 'aza' from auth.users where email = 'gembrotl.id@december-with-you.app'
on conflict (id) do nothing;

insert into public.reasons (title, detail, sort_order) values
('Kamu perhatian','Hal-hal kecil yang kamu notice itu sering bikin aku ngerasa disayang, tau nggak. Dan kamu mungkin nggak sadar kamu ngelakuinnya.',1),
('Kamu pengertian','Kamu selalu berusaha ngerti, bahkan pas aku sendiri belum tentu ngerti. Itu langka banget, sayang.',2),
('Kamu penyayang','Cara kamu nyayangin orang tuh lembut. Aku suka liatnya, dan aku seneng bisa ada di dalamnya.',3),
('Kamu lucu','Kadang kamu nggak sadar sendiri udah bikin aku ketawa. Itu bagian favoritku.',4),
('Kamu bikin gemes','Serius, gemesnya kebangetan. Aku sering kehabisan kata-kata, jadi cuma bisa senyum-senyum sendiri.',5),
('Kamu jadi diri sendiri','Aku suka kenal kamu apa adanya. Nggak perlu jadi siapa-siapa buat aku.',6),
('Cara kamu bercerita','Aku seneng dengerin hal-hal kecil dari kamu. Jadi sesuatu yang aku tunggu-tunggu.',7),
('Biru jadi punya arti','Kamu suka biru, jadi aku pilih biru. Sekarang tiap liat warna itu aku mikirin kamu.',8),
('Kamu bawa hal baik','Sejak kenal kamu, ada cerita baru yang rasanya pantas disyukuri.',9),
('Karena kamu adalah kamu','Nggak perlu alasan ribet buat nyayangin seseorang. Kamu, my honey bunny sweetie Aza, cukup.',10)
on conflict do nothing;

insert into public.surprises (body) values
('jangan lupa makan sama istirahat ya, Aza. aku nggak bisa jagain dari deket, jadi kamu yang jagain diri kamu buat aku. ♡'),
('kalau hari ini rasanya berat, semoga besok lebih lembut sama kamu. dan kalau perlu cerita, aku di sini.'),
('P.S. kamu lucu banget. iya, kamu. jangan pura-pura nggak tau.'),
('tadi aku mikirin kamu sebentar. terus sebentarnya jadi lama. ya gitu deh. hehe.'),
('kamu tau nggak sih, biru sekarang jadi warna favoritku juga. gara-gara siapa coba?')
on conflict do nothing;

insert into public.time_capsules (title, body, opens_at) values
('Until December Ends',
 E'hai Aza, my honey bunny sweetie.\n\nkalau kamu baca ini berarti Desember udah sampai di ujungnya. aku nulis ini lebih awal, jadi sekarang aku nggak tau bulan ini bakal kayak apa buat kita. tapi aku harap baik.\n\n— Ian',
 '2026-12-31 00:00:00+07')
on conflict do nothing;
