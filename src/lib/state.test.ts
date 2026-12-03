import { describe, expect, it } from 'vitest';
import { demoData, nextAttack, pinTile, setSel, sessOf, toggleTile, type AppData } from './state';

function ranged(): AppData {
  const d = demoData();
  const s = sessOf(d);
  s.weapon.ranged = 'w-lasgun'; // single-capable, non-heavy
  s.sel.ranged = { 'fire.single': true, 'aim.full': true, 'range.short': true, 'tgt.inMelee': true, 'opt.called': true };
  return d;
}
const keys = (d: AppData) => Object.keys(sessOf(d).sel.ranged).filter((k) => sessOf(d).sel.ranged[k]).sort();

describe('nextAttack', () => {
  it('smart: action tiles clear, scene tiles stay, default fire mode returns', () => {
    const d = ranged(); nextAttack(d, 'ranged');
    const k = keys(d);
    expect(k).toContain('range.short'); expect(k).toContain('tgt.inMelee');
    expect(k).not.toContain('aim.full'); expect(k).not.toContain('opt.called');
    expect(k).toContain('fire.single');
  });
  it('smart: pinned action tile survives', () => {
    const d = ranged(); pinTile(d, 'ranged', 'aim.full'); nextAttack(d, 'ranged');
    expect(keys(d)).toContain('aim.full');
  });
  it('keep: everything stays', () => {
    const d = ranged(); d.settings.keepMode = 'keep'; nextAttack(d, 'ranged');
    expect(keys(d)).toEqual(expect.arrayContaining(['aim.full', 'opt.called', 'range.short', 'tgt.inMelee']));
  });
  it('clear: only pins stay', () => {
    const d = ranged(); d.settings.keepMode = 'clear'; pinTile(d, 'ranged', 'tgt.inMelee'); nextAttack(d, 'ranged');
    const k = keys(d);
    expect(k).toContain('tgt.inMelee'); expect(k).not.toContain('range.short'); expect(k).not.toContain('aim.full');
  });
  it('unpin makes a tile clearable again', () => {
    const d = ranged(); pinTile(d, 'ranged', 'aim.full'); pinTile(d, 'ranged', 'aim.full'); nextAttack(d, 'ranged');
    expect(keys(d)).not.toContain('aim.full');
  });
});

describe('selection ops', () => {
  it('exclusive group: selecting another tile replaces the first', () => {
    const d = ranged(); toggleTile(d, 'ranged', 'aim.half');
    expect(keys(d)).toContain('aim.half'); expect(keys(d)).not.toContain('aim.full');
  });
  it('applying a template keeps pins, replaces the rest', () => {
    const d = ranged(); pinTile(d, 'ranged', 'tgt.inMelee');
    setSel(d, 'ranged', ['fire.single', 'range.long']);
    expect(keys(d)).toEqual(['fire.single', 'range.long', 'tgt.inMelee']);
  });
});
