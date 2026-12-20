const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);

function createProfile({saved = null, storageAvailable = true} = {}) {
  const store = new Map(saved ? [['yv-theme', saved]] : []);
  class Element {
    constructor(dataset = {}) {
      this.dataset = dataset; this.attributes = {}; this.listeners = {};
      this.textContent = ''; this.properties = {};
      this.style = {
        setProperty: (key, value) => { this.properties[key] = value; },
        removeProperty: key => { delete this.properties[key]; }
      };
    }
    setAttribute(key, value) { this.attributes[key] = value; }
    addEventListener(key, fn) { this.listeners[key] = fn; }
    click() { this.listeners.click?.(); }
    replaceChildren(...children) { this.children = children; }
    getBoundingClientRect() { return {left:0,top:0,width:100,height:100}; }
  }
  const ids = ['theme-toggle','theme-label','skill-detail','project-type','project-name','project-desc','project-tech','position','previous','next'];
  const elements = Object.fromEntries(ids.map(id => [id, new Element()]));
  const skills = [0,1,2].map(i => new Element({skill:String(i)}));
  const art = new Element();
  const document = {
    documentElement:{dataset:{theme:'dark'}},
    getElementById: id => elements[id],
    querySelector: () => art,
    querySelectorAll: () => skills,
    createElement: () => new Element()
  };
  const localStorage = {
    getItem(key) { if (!storageAvailable) throw Error(); return store.get(key) ?? null; },
    setItem(key,value) { if (!storageAvailable) throw Error(); store.set(key,value); }
  };
  const context = vm.createContext({document,localStorage,matchMedia:() => ({matches:false})});
  scripts.forEach(script => vm.runInContext(script, context));
  return {document,elements,skills,store,art};
}
test('saved theme loads and toggle persists', () => {
  const p = createProfile({saved:'light'});
  assert.equal(p.document.documentElement.dataset.theme,'light');
  p.elements['theme-toggle'].click();
  assert.equal(p.document.documentElement.dataset.theme,'dark');
  assert.equal(p.store.get('yv-theme'),'dark');
  assert.equal(p.elements['theme-toggle'].attributes['aria-pressed'],'false');
});
test('toggle works without storage', () => {
  const p = createProfile({storageAvailable:false});
  p.elements['theme-toggle'].click();
  assert.equal(p.document.documentElement.dataset.theme,'light');
});
test('all three skills update selection and description', () => {
  const p = createProfile();
  ['Python','React','language models'].forEach((word,i) => {
    p.skills[i].click();
    assert.ok(p.elements['skill-detail'].textContent.includes(word));
    p.skills.forEach((s,j) => assert.equal(s.attributes['aria-pressed'],String(i===j)));
  });
});
test('pointer effect resets and ignores touch', () => {
  const p = createProfile();
  p.art.listeners.pointermove({pointerType:'touch',clientX:100,clientY:100});
  assert.equal(p.art.properties['--shift-x'],undefined);
  p.art.listeners.pointermove({pointerType:'mouse',clientX:100,clientY:50});
  assert.equal(p.art.properties['--shift-x'],'7.0px');
  p.art.listeners.pointerleave();
  assert.equal(p.art.properties['--shift-x'],undefined);
});
test('self-contained responsive page has required content', () => {
  assert.equal(scripts.length,2);
  assert.doesNotMatch(html, /Project spotlight|Selected work|Parametric study|Engineering portfolio|Profile \/ 01/i);
  assert.match(html,/name="viewport"/);
  assert.match(html,/@media \(max-width:760px\)/);
  assert.match(html,/prefers-reduced-motion/);
  assert.match(html,/Yajushi <span>Vudatha<\/span>/);
  assert.equal([...html.matchAll(/data-skill="[0-2]"/g)].length,3);
});
