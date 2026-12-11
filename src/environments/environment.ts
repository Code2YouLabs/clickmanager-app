import { identidadeErpIsolada } from './identidade-erp';

export const environment = {
  production: false,
  identidadeErpIsolada,
  apiUrl: identidadeErpIsolada ? '' : 'http://localhost:8080',
  publicSiteBaseUrl: 'http://localhost:4500',
  publicBaseDomain: 'clickmanager.com.br',
  googleClientId: '202002250475-4s7mnujqe61k0rheqt7d8l5fh5ghjqc1.apps.googleusercontent.com'
};
