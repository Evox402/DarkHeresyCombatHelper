# Modifier Rules — Dark Heresy (1st ed.) Core Rulebook

Source of truth for every number the app shows. Each row cites the printed page (`core:pNN`).
Extracted from the RulesetAnalyzer `dark-heresy` ruleset (verbatim rule text in
`../../RulesetAnalyzer/rulesets/dark-heresy/topics/`). If the app and this file disagree, this file
wins. If this file and the book disagree, the book wins: fix this file first.

Weapon profiles: `data/weapons.json` (62 core weapons, Tables 5-7..5-9).

---

## 1. Calculation model

```
total      = clamp( Σ active modifiers , -60 , +60 )        # core:p197 "Combining Difficulties"
target     = base characteristic (or skill) + total          # only if stats are entered
display    = total (always) · target number (if stats) · breakdown chips (one per non-zero source)
```

- **Sources** of modifiers:
  1. **Tiles**: the player toggles them.
  2. **Weapon auto-mods**: derived from the selected weapon, its upgrades, craftsmanship and qualities, combined with the selected tiles.
  3. **Talent adjustments**: change a tile's value or disable it. They are not separate chips: the tile shows the adjusted value, and its chip notes the talent, e.g. `Called Shot −10 (Deadeye)`.
- A tile whose adjusted value is 0 can still be selected. It shows `±0` and a chip naming the reason, e.g. `Long Range ±0 (Marksman)`.
- When the raw sum exceeds ±60, the bar shows the capped total plus a small `capped (raw +70)` note.
- **Untrained Basic Skill** (Dodge without the skill): base = ⌊Ag / 2⌋ (core:p96). Skill Mastery adds +10 / +20 to the base.

### Tile groups
| property | meaning |
|---|---|
| `exclusive` | radio behaviour: selecting one tile deselects the others in the group. Tapping the active tile clears it. Groups without a neutral tile treat "none selected" as neutral. |
| `multi` | independent toggles |
| `lifetime: action` | cleared by **Next attack** (in "smart" keep-mode) |
| `lifetime: scene` | kept by **Next attack**. Cleared only by **Reset** or in "clear all" keep-mode. |

Keep-modes (header toggle): **smart** (default; clears `action` groups) · **keep all** · **clear all**.
A pinned tile (long-press) survives Next attack in every mode, but not Reset.

### Disabled tiles
A tile that is illegal under the current selection is greyed out. Tapping it shows a one-line
reason and does not select it. If a selection change makes an already-active tile illegal, that
tile is deselected and a toast shows the reason.

---

## 2. Character profile inputs

| field | used for |
|---|---|
| WS, BS, Ag, S (optional ints) | target number; SB for thrown range (`SB×3`) |
| Dodge: untrained / trained / +10 / +20 | Dodge base |
| Weapon training groups (checkbox per class+group, e.g. Basic (Las), Melee (Chain)) | untrained −20 |
| Talents (curated, §6) | tile adjustments |
| Weapons (list, one marked default) | weapon selector |

---

## 3. Ranged Attack screen (test: BS)

### Weapon auto-mods (no tile; shown as chips when they apply)
| id | value | condition | ref |
|---|---|---|---|
| `w.untrained` | −20 | weapon's class+trainingGroup not in profile | core:p130, p191 |
| `w.reddot` | +10 | Red-Dot Laser Sight fitted **and** fire mode = Single | core:p142 |
| `w.accurate` | +10 | weapon has Accurate **and** Aim (half or full) selected | core:p128 |
| `w.basicOneHand` | −20 | Basic weapon, "one-handed" tile active, no Extra Grip | core:p127, p141 |
| `w.heavyUnbraced` | −30 | Heavy weapon and "Braced" tile **not** active | core:p127 |

### R1 Fire mode — `exclusive`, `action`
| id | label | value | enabled when | ref |
|---|---|---|---|---|
| `fire.single` | Single shot | 0 | `rof.single` | core:p191 |
| `fire.semi` | Semi-Auto | +10 | `rof.semi` and not (Heavy and unbraced) | core:p191 |
| `fire.full` | Full Auto | +20 | `rof.full` and not (Heavy and unbraced) | core:p190 |
| `fire.suppress` | Suppressing Fire | −20 | `rof.full` and not (Heavy and unbraced) | core:p191 |

Default: the first mode the weapon supports (Single if available).
Flame weapons (quality `Flame`) make no BS test: the screen shows `NO ROLL — targets test Agility`
instead of a total, and every other group is disabled.

### R2 Aim — `exclusive`, `action`
| id | label | value | ref |
|---|---|---|---|
| `aim.half` | Aim (Half) | +10 | core:p192 |
| `aim.full` | Aim (Full) | +20 | core:p192 |

- Weapon has **Inaccurate**: both tiles disabled, "Inaccurate — no Aim bonus" (core:p128).
- Weapon has **Accurate**: adds `w.accurate` +10 on top.

### R3 Range — `exclusive`, `scene`
Each tile shows its distance band, computed from the weapon's effective range `R`.
`R` = profile range, halved by Compact or Extra Grip (applied once, even if both are fitted).
For thrown weapons `R = 3 × SB` (needs S; without it the tile shows "SB×3").

| id | label | band shown | value | ref |
|---|---|---|---|---|
| `range.pointBlank` | Point Blank | ≤ 3 m | +30 | core:p198 |
| `range.short` | Short | < R/2 | +10 | core:p199 |
| `range.normal` | Standard | R/2 – 2R | 0 | core:p127 |
| `range.long` | Long | > 2R | −10 | core:p198 |
| `range.extreme` | Extreme | ≥ 3R (max 4R) | −30 | core:p198 |

- **Marksman**: Long and Extreme → 0 (core:p119).
- **Telescopic Sight** and `aim.full` active: Long and Extreme → 0 (core:p142).
- **Pistol fired in melee** (`opt.pistolInMelee` active): the whole Range group and `w.reddot` are disabled, "Pistol in close combat: no range/sight bonus" (core:p127).
- Point Blank does not apply to a target in close combat with the shooter (core:p198). This is covered by the pistol-in-melee rule above.

### R4 Shot options — `multi`, `action`
| id | label | value | enabled / adjusted | ref |
|---|---|---|---|---|
| `opt.called` | Called Shot | −20 | Deadeye Shot −10 · Sharpshooter 0 · **disabled** if fire ≠ Single | core:p198, p114 |
| `opt.offHand` | Off-hand | −20 | Ambidextrous 0 | core:p199, p113 |
| `opt.twoWeapons` | Both weapons (Full) | −20 | needs Two-Weapon Wielder (Ballistic). Ambidextrous −10. Gunslinger (two pistols) −10; Gunslinger + Ambidextrous 0. Disabled without the talent | core:p197 |
| `opt.oneHanded` | One-handed (Basic) | → `w.basicOneHand` | only for Basic class | core:p127 |
| `opt.braced` | Braced | removes `w.heavyUnbraced` | only for Heavy class. **Default on**, lifetime `scene` | core:p127 |
| `opt.pistolInMelee` | Pistol in melee | 0 | only for Pistol class | core:p127 |

### R5 Target — `scene`
| id | label | value | group | ref |
|---|---|---|---|---|
| `tgt.inMelee` | Target in melee | −20 | multi | core:p196 |
| `tgt.stunned` | Stunned | +20 | multi | core:p199 |
| `tgt.unaware` | Unaware / Surprised | +30 | multi | core:p199 |
| `size.minuscule` | Minuscule | −30 | exclusive `size` | core:p199 |
| `size.puny` | Puny | −20 | 〃 | |
| `size.scrawny` | Scrawny | −10 | 〃 | |
| (none) | Average | 0 | 〃 (neutral = nothing selected) | |
| `size.hulking` | Hulking | +10 | 〃 | |
| `size.enormous` | Enormous | +20 | 〃 | |
| `size.massive` | Massive | +30 | 〃 | |

A prone target gives no BS bonus (the +10 is WS only, core:p199), so the Ranged screen has no prone-target tile.

### R6 Vision & environment — `scene`
| id | label | value | group | ref |
|---|---|---|---|---|
| `vis.shadow` | Fog / Mist / Shadow | −20 | exclusive `vision` | core:p198 |
| `vis.dark` | Darkness | −30 | 〃 | core:p198 |
| `vis.concealed` | Fully concealed | −30 | 〃 | core:p199 |
| `env.weather` | Harsh weather | −20 | multi | core:p199 |

**Blind Fighting** halves the `vision` group's penalties: −20 → −10, −30 → −15 (core:p114).

### R7 Me — `scene`
| id | label | value | ref |
|---|---|---|---|
| `me.fatigued` | Fatigued | −10 | core:p198, p200 |
| `me.prone` | I'm prone | −10 | core:p199 |
| `me.pinned` | Pinned | −20 | core:p196 |

---

## 4. Melee Attack screen (test: WS)

### Weapon auto-mods
| id | value | condition | ref |
|---|---|---|---|
| `w.untrained` | −20 | no Melee Weapon Training for the weapon's group (Primitive is the universal default) | core:p130 |
| `w.craftPoor` | −10 | craftsmanship Poor | core:p128 |
| `w.craftGood` | +5 | craftsmanship Good | core:p128 |
| `w.craftBest` | +10 | craftsmanship Best | core:p128 |
| `w.defensive` | −10 | weapon has Defensive (shield) | core:p128 |

Ranged weapons with a Melee Attachment count as a Spear in melee (core:p142). Pistols may be
used in melee through the Ranged screen ("Pistol in melee").

### M1 Attack action — `exclusive`, `action`
| id | label | value | adjusted / disabled | ref |
|---|---|---|---|---|
| `act.standard` | Standard (Half) | 0 | default | core:p191 |
| `act.charge` | Charge | +10 | Berserk Charge +20 | core:p190, p113 |
| `act.allOut` | All-Out Attack | +20 | (no Parry/Dodge until next turn) | core:p190 |
| `act.guarded` | Guarded Attack | −10 | (+10 Dodge/Parry; carries over to Defense, §5) | core:p190 |
| `act.stun` | Strike to Stun | −20 | Takedown 0 | core:p191 |
| `act.swift` | Swift / Lightning | 0 | needs Swift Attack or Lightning Attack, else disabled | core:p190 |
| `act.twoWeapons` | Both weapons (Full) | −20 | needs Two-Weapon Wielder (Melee); Ambidextrous −10 | core:p197 |

### M2 Aim — `exclusive`, `action`
`aim.half` +10 · `aim.full` +20 (core:p192). Accurate has no effect in melee.

### M3 Options — `multi`, `action`
| id | label | value | adjusted | ref |
|---|---|---|---|---|
| `opt.called` | Called Shot | −20 | Precise Blow 0 | core:p198 |
| `opt.offHand` | Off-hand | −20 | Ambidextrous 0 | core:p199 |
| `opt.unarmedVsArmed` | Unarmed vs armed | −20 | only if weapon = Unarmed | core:p199 |

### M4 Position — `scene`
| id | label | value | group | ref |
|---|---|---|---|---|
| `pos.gang2` | Outnumber 2:1 | +10 | exclusive `gang` | core:p199 |
| `pos.gang3` | Outnumber 3:1+ | +20 | 〃 | core:p199 |
| `pos.higher` | Higher ground | +10 | multi | core:p199 |
| `ter.difficult` | Difficult terrain (mud) | −10 | exclusive `terrain` | core:p198 |
| `ter.arduous` | Arduous (snow, ice) | −30 | 〃 | core:p198 |

The "Ganging up" tiles show a hint: "No bonus if the target has Combat Master" (core:p114).

### M5 Target — `scene`
| id | label | value | ref |
|---|---|---|---|
| `tgt.prone` | Target prone | +10 | core:p199 |
| `tgt.stunned` | Stunned | +20 | core:p199 |
| `tgt.unaware` | Unaware / Surprised | +30 | core:p199 |
| `tgt.grappled` | Target grappling (someone else) | +20 | core:p197 |
| `tgt.helpless` | Helpless | **AUTO-HIT** | core:p199 |

`tgt.helpless` replaces the total with `AUTO HIT — roll 2 dice for damage`.

### M6 Vision & environment — `scene`
| id | label | value | ref |
|---|---|---|---|
| `vis.dark` | Darkness | −20 (Blind Fighting −10) | core:p198 |
| `env.weather` | Harsh weather | −20 | core:p199 |

### M7 Me — `scene`
| id | label | value | ref |
|---|---|---|---|
| `me.fatigued` | Fatigued | −10 | core:p200 |
| `me.prone` | I'm prone | −10 | core:p199 |
| `me.frenzied` | Frenzied | −10 | Frenzy talent only. While active, `act.allOut` is auto-selected | core:p116 |

---

## 5. Defense screen (test: Dodge (Ag) or Parry (WS))

### D1 Reaction — `exclusive`, `action`
| id | label | base | disabled when | ref |
|---|---|---|---|---|
| `def.dodge` | Dodge | Ag (untrained ⌊Ag/2⌋) + mastery | — | core:p193, p96 |
| `def.parry` | Parry | WS | no melee weapon equipped · weapon Unwieldy · `in.ranged` · `in.flexible` · `me.frenzied` | core:p193, p128-130 |

Default reaction: Dodge.

### D2 Incoming attack — `multi`, `action`
| id | label | effect | ref |
|---|---|---|---|
| `in.ranged` | Ranged attack | disables Parry | core:p193 |
| `in.flexible` | Flexible weapon | disables Parry | core:p128 |
| `in.feinted` | Feinted | disables both: `CAN'T DEFEND` | core:p190 |

### D3 Modifiers — `scene` unless noted
| id | label | value | applies to | ref |
|---|---|---|---|---|
| `dmod.guarded` | Used Guarded Attack | +10 | both. Lifetime `action`; auto-set when the last Melee attack used `act.guarded` | core:p190 |
| `w.balanced` | (auto) Balanced weapon | +10 | Parry | core:p128 |
| `w.defensive` | (auto) Defensive weapon | +15 | Parry | core:p128 |
| `w.unbalanced` | (auto) Unbalanced weapon | −10 | Parry | core:p130 |
| `me.prone` | I'm prone | −20 | Dodge | core:p199 |
| `ter.difficult` | Difficult terrain | −10 | both (WS/Dodge) | core:p198 |
| `ter.arduous` | Arduous terrain | −30 | both | core:p198 |
| `me.fatigued` | Fatigued | −10 | both | core:p200 |

`me.allOut`: if the last Melee attack used `act.allOut`, the Defense screen shows
`CAN'T DEFEND — All-Out Attack` until Next attack.

---

## 6. Curated talents (profile toggles)

| talent | effect in app | ref |
|---|---|---|
| Marksman | Range Long/Extreme → 0 | core:p119 |
| Deadeye Shot | Ranged Called Shot → −10 | core:p114 |
| Sharpshooter | Ranged Called Shot → 0 (replaces Deadeye) | core:p121 |
| Precise Blow | Melee Called Shot → 0 | core:p120 |
| Ambidextrous | Off-hand → 0. Both-weapons −20 → −10 | core:p113 |
| Two-Weapon Wielder (Ballistic / Melee) | enables "Both weapons" tile | core:p122 |
| Gunslinger | Both pistols: −10 less. With Ambidextrous → 0 | core:p116 |
| Blind Fighting | vision penalties halved | core:p114 |
| Berserk Charge | Charge → +20 | core:p113 |
| Takedown | Strike to Stun → 0 | core:p122 |
| Swift Attack / Lightning Attack | enables multi-attack tile | core:p121, p118 |
| Frenzy | enables "Frenzied" tile | core:p116 |
| Weapon Training (Pistol/Basic/Heavy/Melee/Thrown × group) | removes `w.untrained` | core:p113-122 |

Combat Master affects opponents, not the player, so it is shown as a hint only.

---

## 7. Ambiguities (decided)

| issue | decision |
|---|---|
| Table 7-8 says mud/heavy rain −10. The "Weather" text says heavy rain −20 | Terrain tiles use −10/−30 ("difficult/arduous" text). Weather tile uses −20 ("harsh weather" text) |
| Long range "more than double", Extreme "three times" | Long: > 2R up to < 3R. Extreme: ≥ 3R up to 4R (beyond 4R: can't fire) |
| Fog vs darkness stacking | one exclusive `vision` group (the worst applies) |
| Unarmed attacker | weapon selector has a permanent "Unarmed" entry (1d5−3+SB, Primitive) |

---

## 8. Acceptance scenarios (test table)

| # | setup | expected total |
|---|---|---|
| 1 | Long Las (Accurate), Single, Aim Full, Short range, target in melee | +20 +10 +10 −20 = **+20** |
| 2 | Lasgun + Red-Dot, Single, Point Blank, Called Shot | +10 +30 −20 = **+20** |
| 3 | Lasgun + Red-Dot, Semi-Auto, Short | +10 +10 = **+20** (red-dot off, Called Shot disabled) |
| 4 | Autogun, Full Auto, Long, Darkness, Fatigued | +20 −10 −30 −10 = **−30** |
| 5 | #4 with Marksman + Blind Fighting | +20 0 −15 −10 = **−5** |
| 6 | Hunting Rifle + Telescopic, Aim Full, Extreme | +20 +10 0 = **+30** (Accurate +10, scope cancels Extreme) |
| 7 | Heavy Stubber unbraced | Semi/Full/Suppress disabled, Single unavailable (RoF −/−/10) → "Brace to fire" |
| 8 | Chainsword (Good), Charge, outnumber 3:1, target stunned, Aim Half | +5 +10 +20 +20 +10 = **+65 → capped +60** |
| 9 | Sword, All-Out, Darkness, Higher ground | +20 −20 +10 = **+10**; Defense then shows CAN'T DEFEND |
| 10 | Dodge untrained (Ag 34), prone, Fatigued | base 17, −20 −10 = **−30**, target **−13 → shows "0 — auto-fail"** |
| 11 | Parry with Power Sword (Balanced) after Guarded Attack | +10 +10 = **+20** |
| 12 | Parry vs ranged attack | Parry disabled ("Can't parry ranged") |
| 13 | Shotgun, Pistol-in-melee N/A (Basic) | tile hidden for Basic class |
| 14 | Laspistol + Red-Dot, Pistol in melee, Single | Range group + red-dot disabled → **0** |
