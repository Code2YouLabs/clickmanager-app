# Evidências de execução — HEAD 7ef1c87

Data: 21/10/2026. Comandos usam scripts reais do package.json e configuração application-theme do angular.json. Nenhum teste/expectativa foi modificado. ChromeHeadless é o runner de testes, não navegação manual/visual.

## full-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless
```

```text
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1396 of 1960 SUCCESS (0 secs / 23.977 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) Toastr global responsivo apresenta o feedback real de Copiar do WhatsApp, sem alterar mensagem ou handler FAILED
	Error: <spyOnProperty> : Property clipboard does not have access type get
	Usage: spyOnProperty(<object>, <propName>, [accessType])
	    at <Jasmine>
	    at UserContext.apply (src/app/shared/notifications/responsive-toastr.service.spec.ts:156:5)
	    at UserContext.apply (node_modules/zone.js/fesm2015/zone-testing.js:1703:26)
	    at _ZoneDelegate.invoke (node_modules/zone.js/fesm2015/zone.js:369:28)
	    at ProxyZoneSpec.onInvoke (node_modules/zone.js/fesm2015/zone-testing.js:2082:39)
	    at _ZoneDelegate.invoke (node_modules/zone.js/fesm2015/zone.js:368:34)
	    at ZoneImpl.run (node_modules/zone.js/fesm2015/zone.js:111:43)
	    at runInTestZone (node_modules/zone.js/fesm2015/zone-testing.js:216:38)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1397 of 1960 (1 FAILED) (0 secs / 23.979 secs)
WARN: 'WARNING: sanitizing HTML stripped some content, see https://angular.dev/best-practices/security#preventing-cross-site-scripting-xss'
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1547 of 1960 (1 FAILED) (0 secs / 29.58 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) Compartilhar Pedido mobile copia a mensagem completa gerada e o texto editado com quebras, emojis e formatação FAILED
	    at UserContext.apply (src/app/pages/grafica/comercial/pedido-comercial-whatsapp-mobile.spec.ts:68:69)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1548 of 1960 (2 FAILED) (0 secs / 29.59 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1549 of 1960 (2 FAILED) (0 secs / 29.595 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) Compartilhar Pedido mobile preserva feedback de erro do clipboard e permite tentar de novo FAILED
	    at UserContext.apply (src/app/pages/grafica/comercial/pedido-comercial-whatsapp-mobile.spec.ts:76:80)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1550 of 1960 (3 FAILED) (0 secs / 29.6 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1551 of 1960 (3 FAILED) (0 secs / 29.605 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1552 of 1960 (3 FAILED) (0 secs / 29.615 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) ERROR
  An error was thrown in afterAll
  Error: NG0205: Injector has already been destroyed.
  error properties: Object({ code: 205 })
      at assertNotDestroyed (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:2402:15)
      at R3Injector.get (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:2105:9)
      at Object.getStandaloneInjector (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:19763:43)
      at createRootViewInjector (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:17876:26)
      at ComponentFactory.create (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:17952:38)
      at createComponent (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/core/fesm2022/core.mjs:40446:20)
      at _CdkPrivateStyleLoader.load (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/cdk/fesm2022/style-loader-Cu9AvjH9.mjs:35:43)
      at Overlay.create (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/cdk/fesm2022/overlay-module-BUj0D19H.mjs:2516:27)
      at MatAutocompleteTrigger._attachOverlay (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/material/fesm2022/autocomplete.mjs:887:40)
      at MatAutocompleteTrigger._openPanelInternal (http://localhost:9876/_karma_webpack_/webpack:/node_modules/@angular/material/fesm2022/autocomplete.mjs:870:14)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1685 of 1960 (3 FAILED) ERROR (0 secs / 32.791 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1685 of 1960 (3 FAILED) ERROR (37.357 secs / 32.791 secs)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 1685 of 1960 (3 FAILED) DISCONNECTED (1 min 7.398 secs / 32.791 secs)
```
Log bruto: `/tmp/mobile135-audit/full-tests.log`; SHA-256 `412f1dfa4d76f698b2c9c1fbf4522e3c5193eb907912f3929a2fdb649fa0d130`.

## foundation-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless --include='src/app/components/**/*.spec.ts' --include='src/app/layouts/**/*.spec.ts' --include='src/app/shared/**/*.spec.ts'
```

```text
TOTAL: 393 SUCCESS
```
Log bruto: `/tmp/mobile135-audit/foundation-tests.log`; SHA-256 `05cf055b40f21e6ce01922ecd40afcadb3d26e474a5cffc5ccf227803130c2af`.

## isolation-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless --include='src/app/shared/notifications/responsive-toastr.service.spec.ts' --include='src/app/pages/grafica/comercial/pedido-comercial-whatsapp-mobile.spec.ts'
```

```text
TOTAL: 23 SUCCESS
```
Log bruto: `/tmp/mobile135-audit/isolation-tests.log`; SHA-256 `73f1a0cb0d0c4be7530900a675680597e693f30618e79103620c9ddf75ab6377`.

## operational-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless --include='src/app/pages/grafica/**/*.spec.ts' --include='src/app/pages/pedido/**/*.spec.ts' --include='src/app/pages/onboarding/**/*.spec.ts' --include='src/app/pages/onboarding-v2/**/*.spec.ts' --include='src/app/pages/apps/smart-calc/**/*.spec.ts' --include='src/app/pages/dashboards/**/*.spec.ts'
```

```text
WARN: 'NG0406: This instance of the `ApplicationRef` has already been destroyed.'
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) cores — cadastro e edição mobile mantém cadastro e edição na área útil em 430px FAILED
	Error: NG0205: Injector has already been destroyed.
	error properties: Object({ code: 205 })
	    at assertNotDestroyed (node_modules/@angular/core/fesm2022/core.mjs:2402:15)
	    at R3Injector.get (node_modules/@angular/core/fesm2022/core.mjs:2105:9)
	    at Object.getStandaloneInjector (node_modules/@angular/core/fesm2022/core.mjs:19763:43)
	    at createRootViewInjector (node_modules/@angular/core/fesm2022/core.mjs:17876:26)
	    at ComponentFactory.create (node_modules/@angular/core/fesm2022/core.mjs:17952:38)
	    at createComponent (node_modules/@angular/core/fesm2022/core.mjs:40446:20)
	    at _CdkPrivateStyleLoader.load (node_modules/@angular/cdk/fesm2022/style-loader-Cu9AvjH9.mjs:35:43)
	    at Overlay.create (node_modules/@angular/cdk/fesm2022/overlay-module-BUj0D19H.mjs:2516:27)
	    at MatAutocompleteTrigger._attachOverlay (node_modules/@angular/material/fesm2022/autocomplete.mjs:887:40)
	    at MatAutocompleteTrigger._openPanelInternal (node_modules/@angular/material/fesm2022/autocomplete.mjs:870:14)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 575 of 739 (1 FAILED) (0 secs / 12.812 secs)
WARN: 'Tree is using conflicting node types which can cause unexpected behavior. Please use tree nodes of the same type (e.g. only flat or only nested). Current node type: "nested", new node type "flat".'
Chrome Headless 155.0.0.0 (Mac OS 10.15.7) Narrativa do onboarding acomoda stepper, árvore e ações em 360px sem rolagem horizontal FAILED
	Expected 306 to be less than or equal 294.
	    at <Jasmine>
	    at UserContext.<anonymous> (src/app/pages/onboarding-v2/onboarding-flow.spec.ts:333:33)
	    at next (<anonymous>)
	    at asyncGeneratorStep (node_modules/@babel/runtime/helpers/esm/asyncToGenerator.js:3:1)
	    at _next (node_modules/@babel/runtime/helpers/esm/asyncToGenerator.js:17:1)
Chrome Headless 155.0.0.0 (Mac OS 10.15.7): Executed 685 of 739 (2 FAILED) (0 secs / 15.596 secs)
TOTAL: 2 FAILED, 737 SUCCESS
```
Log bruto: `/tmp/mobile135-audit/operational-tests.log`; SHA-256 `80f10b1d98397d032c27d1b9256355faee673fd85fdad327285f98c75059f5b6`.

## transversal-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless --include='src/app/pages/cliente/**/*.spec.ts' --include='src/app/pages/usuarios/**/*.spec.ts' --include='src/app/pages/perfil/**/*.spec.ts' --include='src/app/pages/site/**/*.spec.ts' --include='src/app/pages/clicktv/**/*.spec.ts' --include='src/app/pages/links/**/*.spec.ts' --include='src/app/pages/config/**/*.spec.ts' --include='src/app/pages/billing/**/*.spec.ts' --include='src/app/pages/empresa/**/*.spec.ts' --include='src/app/pages/suporte/**/*.spec.ts' --include='src/app/pages/ajuda/**/*.spec.ts' --include='src/app/pages/theme-pages/account-setting/**/*.spec.ts'
```

```text
TOTAL: 676 SUCCESS
```
Log bruto: `/tmp/mobile135-audit/transversal-tests.log`; SHA-256 `6f5bc8d6e6ff3ee4a120bbcd739109a5c8fb01a8e5a51b52ba26ccade098d40c`.

## remaining-tests.log

```sh
npm test -- --configuration=application-theme --watch=false --browsers=ChromeHeadless --include=src/app/app.component.spec.ts --include=src/app/interceptors/loading.interceptor.spec.ts --include=src/app/services/auth.service.spec.ts --include=src/app/services/orcamento.service.spec.ts --include=src/app/pages/smart-calc-config/calculadora-config.service.spec.ts --include=src/app/pages/orcamentos/orcamentos.routes.spec.ts --include=src/app/pages/calculadora-materiais/calculadora-materiais.component.spec.ts --include=src/app/pages/calculadora-materiais/shared/calculadora-material.service.spec.ts --include=src/app/pages/authentication/boxed-login/boxed-login.component.spec.ts --include=src/app/pages/authentication/boxed-register/boxed-register.component.spec.ts --include=src/app/pages/apps/task/task.component.spec.ts --include=src/app/pages/apps/calculadoras/pisos/calculadora-pisos.component.spec.ts --include=src/app/pages/apps/calculadoras/pisos/calculadora-pisos.service.spec.ts --include=src/app/pages/orcamentos/form-orcamento/form-orcamento.component.spec.ts --include=src/app/pages/orcamentos/shared/orcamento-whatsapp.util.spec.ts --include=src/app/pages/orcamentos/detalhe-orcamento/detalhe-orcamento.component.spec.ts --include=src/app/pages/orcamentos/listar-orcamentos/listar-orcamentos.component.spec.ts --include=src/app/pages/catalogo/produtos/catalogo-produto-form-calculadora-materiais.spec.ts --include=src/app/pages/deposito/services/deposito-imagem.service.spec.ts --include=src/app/pages/storage/utils/storage-media-url.util.spec.ts --include=src/app/pages/storage/services/storage.service.spec.ts --include=src/app/pages/smart-calc-config/smart-calc-config/smart-calc-config.component.spec.ts --include=src/app/pages/cadastro-tecnico/produtos/form-produto/form-produto-calculadora-materiais.spec.ts --include=src/app/pages/cadastro-tecnico/produtos/form-produto/calculadora-materiais/produto-calculadora-materiais-tab.component.spec.ts --include=src/app/models/config/configuracao-aplicativos.model.spec.ts
```

```text
TOTAL: 152 SUCCESS
```
Log bruto: `/tmp/mobile135-audit/remaining-tests.log`; SHA-256 `ce94df81011920b7ca24a9fa03b8abd4aff05d9c6ce26ad0e748566fdd482a6c`.

## build.log

```sh
npm run build:prod
```

```text
                      | Initial total              |   4.48 MB |               707.97 kB
Application bundle generation complete. [43.320 seconds]
Output location: /Users/leonardo.barros/dev/ClickManager/clickmanager-app/dist/clickmanager-app
Avisos [WARNING]: 38
```
Log bruto: `/tmp/mobile135-audit/build.log`; SHA-256 `2b3632e450fb2743c3cde8b5a046d9d0b628041d14285fd70af64a78c985172c`.

## tsc.log

```sh
npx tsc -p tsconfig.app.json --noEmit
```

```text
Sem saída; exit 0.
```
Log bruto: `/tmp/mobile135-audit/tsc.log`; SHA-256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.

## Limites de contagem

A rodada monolítica descobriu 1.960 testes, executou 1.685 (1.682 aprovados, 3 falhas) e abortou por NG0205/timeout; 275 não foram executados, não são testes ignorados. As quatro rodadas por grupos cobrem arquivos disjuntos: 393 + 739 + 676 + 152 = 1.960; resultado agregado particionado 1.958 aprovações e 2 falhas. Os 23 testes de isolamento são subconjunto dessas rodadas e não devem ser somados como cobertura adicional. Nenhum teste foi excluído para declarar a suíte verde; ela permanece não aprovada.
