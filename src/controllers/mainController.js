// src/controllers/mainController.js
const { exec } = require('child_process');

const SECRET = process.env.DEPLOY_SECRET || 'cambia_este_token_super_secreto';

exports.deploy = (req, res) => {
  const auth = req.headers['authorization'] || '';
  const token = auth.replace(/^Bearer\s*/i, '').trim();

  console.log('🔐 Auth recibido:', auth);
  console.log('🧼 Token limpio:', `"${token}"`);
  console.log('🔑 SECRET desde .env:', `"${SECRET}"`);
  console.log('📏 token length:', token.length, 'secret length:', SECRET.length);

  if (token !== SECRET) {
    return res.status(403).send('Acceso no autorizado');
  }

  const REPO_PATH = '/home/onesto/AstroCloudWeb';
  const DEST_PATH = '/var/www/astrocloud';
  const USE_PM2 = false;

  const commands = [
    `cd ${REPO_PATH}`,
    'git pull origin main',
    'npm install',
    'npm run build',
    `rm -rf ${DEST_PATH}/*`,
    `cp -a dist/. ${DEST_PATH}/`,
    'sudo systemctl reload apache2',
    USE_PM2 ? 'pm2 restart astrocloud' : 'echo "Sin PM2, solo frontend estático"'
  ];

  const fullCommand = commands.join(' && ');
  console.log('🧾 Ejecutando comando:\n', fullCommand);

  exec(fullCommand, (error, stdout, stderr) => {
    if (error) {
      console.error('❌ ERROR:', error.message);
      return res.status(500).send(`Error en deploy:\n${error.message}`);
    }

    console.log('✅ STDOUT:\n', stdout);
    if (stderr) console.warn('⚠️ STDERR:\n', stderr);

    return res.send('Deploy completado correctamente 🚀');
  });
};
