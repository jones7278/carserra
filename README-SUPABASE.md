# Integração Supabase — CarSerra

1. Execute a migration SQL em supabase/migrations no SQL Editor do projeto.
2. Preencha URL e Publishable Key em supabase-config.js. Nunca adicione Secret ou Service Role Key.
3. Crie o usuário administrador manualmente em Authentication > Users.
4. Promova-o no SQL Editor: insert into public.admin_users (user_id) values ('UUID_DO_USUARIO');
5. Acesse admin.html. Não há cadastro público.

Os buckets permitem leitura pública para o catálogo, mas escrita e exclusão são protegidas por RLS e pela função is_admin.
