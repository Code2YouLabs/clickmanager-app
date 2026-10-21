// Derivado da coleta estática de 4dce341 (#136); inclui openMobileSidePanel. Não atribui maturidade.
/** Inventário de fontes, sem executar código Angular ou atribuir maturidade. */
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
const rel = p => path.relative(root, p).replaceAll('\\', '/');
const read = p => fs.readFileSync(p, 'utf8');
const walk = p => fs.readdirSync(p, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(p,e.name)) : [path.join(p,e.name)]);
const sources = walk(path.join(root,'src/app')).filter(p => p.endsWith('.ts') && !p.endsWith('.spec.ts'));
const cache = new Map();
function source(p) {
  if (!cache.has(p)) cache.set(p, ts.createSourceFile(p,read(p),ts.ScriptTarget.Latest,true));
  return cache.get(p);
}
const prop = (n,k) => n?.properties?.find(p=>p.name?.getText().replaceAll(/['"]/g,'')===k)?.initializer;
const literal = n => n && (ts.isStringLiteralLike(n) ? n.text : n.getText());
function resolve(from, spec) {
  const p = spec.startsWith('src/') ? path.join(root,spec) : path.resolve(path.dirname(from),spec);
  return [p,p+'.ts',path.join(p,'index.ts')].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());
}
function imports(p) {
  const result = new Map();
  for (const n of source(p).statements) if (ts.isImportDeclaration(n) && n.importClause?.namedBindings && ts.isNamedImports(n.importClause.namedBindings)) {
    const target = resolve(p,n.moduleSpecifier.text);
    for (const e of n.importClause.namedBindings.elements) result.set(e.name.text,{file:target,name:(e.propertyName||e.name).text});
  }
  return result;
}
function followExports(target, seen = []) {
  if(!target?.file || seen.includes(target.file)) return target;
  for(const n of source(target.file).statements) {
    if(ts.isExportDeclaration(n)&&n.moduleSpecifier&&!n.exportClause) {
      const f=resolve(target.file,n.moduleSpecifier.text);
      if(f&&read(f).includes('class '+target.name)) return {file:f,name:target.name};
    }
    if(ts.isExportDeclaration(n)&&n.moduleSpecifier&&n.exportClause&&ts.isNamedExports(n.exportClause)) {
      const e=n.exportClause.elements.find(e=>e.name.text===target.name);
      if(e) return followExports({file:resolve(target.file,n.moduleSpecifier.text),name:(e.propertyName||e.name).text},[...seen,target.file]);
    }
  }
  return target;
}
function imported(n,p) {
  if (!n) return null;
  if(ts.isIdentifier(n)) return followExports(imports(p).get(n.text)||{file:p,name:n.text});
  let spec, name;
  function visit(x) {
    if(ts.isCallExpression(x)&&x.expression.kind===ts.SyntaxKind.ImportKeyword) spec=literal(x.arguments[0]);
    if(ts.isPropertyAccessExpression(x)) name=x.name.text;
    ts.forEachChild(x,visit);
  }
  visit(n);
  return spec ? {file:resolve(p,spec),name} : null;
}
const components=[];
for (const p of sources) {
  function visit(n) {
    if(ts.isClassDeclaration(n)&&n.name) for(const d of ts.getDecorators(n)||[]) {
      if(!ts.isCallExpression(d.expression)||d.expression.expression.getText()!=='Component') continue;
      const m=d.expression.arguments[0];
      const templateUrl=literal(prop(m,'templateUrl'));
      const styleUrls=prop(m,'styleUrls');
      const styleUrl=literal(prop(m,'styleUrl'));
      const templates=templateUrl ? [resolve(p,templateUrl)] : [];
      const styles=styleUrls&&ts.isArrayLiteralExpression(styleUrls) ? styleUrls.elements.map(e=>resolve(p,literal(e))) : styleUrl ? [resolve(p,styleUrl)] : [];
      const html=templates.filter(Boolean).map(read).join('\n')+'\n'+(literal(prop(m,'template'))||'');
      const css=styles.filter(Boolean).map(read).join('\n')+'\n'+(literal(prop(m,'styles'))||'');
      const importArray=prop(m,'imports');
      const componentImports=importArray&&ts.isArrayLiteralExpression(importArray)?importArray.elements.map(e=>imported(e,p)).filter(i=>i?.file).map(i=>rel(i.file)+'#'+i.name):[];
      components.push({key:rel(p)+'#'+n.name.text,name:n.name.text,file:rel(p),line:source(p).getLineAndCharacterOfPosition(n.getStart()).line+1,selector:literal(prop(m,'selector')),imports:componentImports,templates:templates.filter(Boolean).map(rel),styles:styles.filter(Boolean).map(rel),inlineTemplate:!!prop(m,'template'),inlineStyles:!!prop(m,'styles'),html,css});
    }
    ts.forEachChild(n,visit);
  }
  visit(source(p));
}
const routes=[], routeFiles=new Set(), unresolved=[];
function arrayFor(p,name) {
  let found;
  function visit(n) { if(ts.isVariableDeclaration(n)&&n.name.getText()===name) found=n.initializer; ts.forEachChild(n,visit); }
  visit(source(p));
  if(found&&ts.isArrayLiteralExpression(found)) return found;
  unresolved.push({file:rel(p),name});
}
function visitRoutes(p,name,prefix='',inherited={},stack=[]) {
  if(!p) {unresolved.push({name,prefix});return;}
  if(stack.includes(p+'#'+name)) throw new Error('Ciclo de rotas');
  routeFiles.add(rel(p));
  const array=arrayFor(p,name); if(!array)return;
  visitArray(array,p,prefix,inherited,[...stack,p+'#'+name]);
}
function visitArray(array,p,prefix,inherited,stack) {
  for(const n of array.elements) {
    if(!ts.isObjectLiteralExpression(n)) {unresolved.push({file:rel(p),expression:n.getText()});continue;}
    const routePath=literal(prop(n,'path'));
    if(routePath===undefined){unresolved.push({file:rel(p),expression:n.getText()});continue;}
    const route=('/'+prefix+'/'+routePath).replaceAll(/\/+/g,'/');
    const data=prop(n,'data');
    const context={...inherited};
    if(data) {
      context.segment = data.getText().match(/(GRAFICA|DEPOSITO|SHARED)_ROUTE_DATA/)?.[1]||context.segment;
      for(const k of ['title','requiredPermission','featureKey','allowedEmpresaTipos']) if(prop(data,k)) context[k]=literal(prop(data,k));
    }
    context.guards=[inherited.guards||'',literal(prop(n,'canActivate'))||'',literal(prop(n,'canActivateChild'))||''].filter(Boolean).join('; ');
    const c=imported(prop(n,'component')||prop(n,'loadComponent'),p);
    const children=prop(n,'children'); const lazy=imported(prop(n,'loadChildren'),p);
    routes.push({route:route.replace(/\/$/,'')||'/',source:rel(p),line:source(p).getLineAndCharacterOfPosition(n.getStart()).line+1,component:c?rel(c.file)+'#'+c.name:null,redirect:literal(prop(n,'redirectTo'))||null,container:!!children||!!lazy,...context});
    if(children&&ts.isArrayLiteralExpression(children)) visitArray(children,p,route,context,stack);
    if(lazy) visitRoutes(lazy.file,lazy.name,route,context,stack);
  }
}
visitRoutes(path.join(root,'src/app/app.routes.ts'),'routes');
const opens=[];
for(const p of sources) {
  function visit(n) {
    if(ts.isCallExpression(n)&&((ts.isPropertyAccessExpression(n.expression)&&n.expression.name.text==='open')||(ts.isIdentifier(n.expression)&&n.expression.text==='openMobileSidePanel'))&&n.arguments.length) {
      const target=imported(n.arguments[ts.isIdentifier(n.expression)&&n.expression.text==='openMobileSidePanel'?1:0],p);
      if(target&&target.file&&components.some(c=>c.key===rel(target.file)+'#'+target.name)) opens.push({source:rel(p),line:source(p).getLineAndCharacterOfPosition(n.getStart()).line+1,target:rel(target.file)+'#'+target.name,options:n.arguments[1]?.getText()||'defaults Material'});
    }
    ts.forEachChild(n,visit);
  }
  visit(source(p));
}
const result={routeFiles:[...routeFiles].sort(),unresolved,routes,opens,components};
const out=process.argv[2];
if(out) fs.writeFileSync(out,JSON.stringify(result,null,2)+'\n');
else process.stdout.write(JSON.stringify(result,null,2)+'\n');
