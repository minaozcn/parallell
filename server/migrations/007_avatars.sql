-- Profil fotoğrafı (uploads klasöründeki dosyanın adı). NULL = baş harf gösterilir.
ALTER TABLE users ADD COLUMN avatar_path VARCHAR(255) NULL;
