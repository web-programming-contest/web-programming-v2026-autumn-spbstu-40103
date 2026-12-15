import {createApp} from './app.js';
createApp()
  .listen(5180, '127.0.0.1')
  .on('error', (error) => {
    console.error('Не удалось запустить API на порту 5180', error.message);
    throw error;
  });
