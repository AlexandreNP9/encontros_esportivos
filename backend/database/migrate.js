const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
});

(async () => {
  try {
    await pool.query(
      'ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS foto_perfil TEXT DEFAULT NULL;'
    );
    console.log('✓ Coluna foto_perfil adicionada com sucesso (ou já existia).');

    const res = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'usuarios' AND column_name = 'foto_perfil'"
    );
    if (res.rows.length > 0) {
      console.log('✓ Verificado: coluna foto_perfil está presente na tabela usuarios.');
    } else {
      console.error('✗ ERRO: coluna foto_perfil NÃO encontrada após migração.');
    }
  } catch (err) {
    console.error('✗ Erro na migração:', err.message);
  } finally {
    await pool.end();
  }
})();
