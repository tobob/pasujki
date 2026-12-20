#!/usr/bin/env python3
"""Structure check of tools/i18n/data/<code>.json against source.json: python3 tools/i18n/validate.py cs [more codes]"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
S = json.load(open(os.path.join(H, 'source.json')))
slots = lambda s: sorted(set(re.findall(r'\{[a-z]+\}', s)))
def strs(x, path=''):
    if isinstance(x, str): yield path, x
    elif isinstance(x, list):
        for i, v in enumerate(x): yield from strs(v, f'{path}[{i}]')
    elif isinstance(x, dict):
        for k, v in x.items(): yield from strs(v, f'{path}.{k}')
def main(code):
    d = json.load(open(os.path.join(H, 'data', code + '.json')))
    errs = []
    for k in ('code', 'name', 'titles', 'ui', 'numbers', 'fixed', 'templates', 'colors', 'shapes', 'items', 'privacy', 'guide'):
        if k not in d: errs.append('missing stage ' + k)
    if errs: return errs
    ref_titles = {**{f'world-{k}': 1 for k in S['worlds']}, **{k: 1 for k in S['levels']}}
    if set(d['titles']) != set(ref_titles): errs.append(f"titles keys differ: {sorted(set(ref_titles) ^ set(d['titles']))[:6]}")
    if set(d['ui']) != set(S['ui']): errs.append(f"ui keys differ: {sorted(set(S['ui']) ^ set(d['ui']))[:6]}")
    for k, v in S['ui'].items():
        if k in d['ui'] and slots(v) != slots(d['ui'][k]): errs.append(f'ui.{k} placeholders {slots(v)} vs {slots(d["ui"][k])}')
    if len(d['numbers']) != 10 or any(re.fullmatch(r'\d+', n) for n in d['numbers']): errs.append('numbers: need 10 words')
    flat = {}
    F = S['fixed']
    for k in ('texture', 'weather', 'baby', 'freeTexture', 'kind', 'place'):
        for kk in F[k]: flat[f'{k}.{kk}'] = 1
    for k in ('shadow', 'live', 'wear', 'play'):
        for i in range(len(F[k])): flat[f'{k}.{i}'] = 1
    flat['suits'] = flat['give'] = 1
    if set(d['fixed']) != set(flat): errs.append(f"fixed keys differ: {sorted(set(flat) ^ set(d['fixed']))[:6]}")
    if set(d['templates']) != set(S['templates']): errs.append('templates keys differ')
    for k, v in S['templates'].items():
        if k in d['templates'] and slots(v) != slots(d['templates'][k]): errs.append(f'templates.{k} must contain exactly {slots(v)}')
    if set(d['colors']) != set(S['colors']) or any(set(v) != {'c', 'cn'} for v in d['colors'].values()): errs.append('colors: need every colour with c and cn')
    if set(d['shapes']) != set(S['shapes']) or any(set(v) != {'s', 'sa'} for v in d['shapes'].values()): errs.append('shapes: need every shape with s and sa')
    if set(d['items']) != set(S['items']) or any(set(v) != set('natw') or not all(v.values()) for v in d['items'].values()): errs.append(f"items: need all {len(S['items'])} ids with n,a,t,w")
    P = S['privacy']['sections']
    if len(d['privacy']['sections']) != len(P): errs.append('privacy sections count')
    else:
        for i, (a, b) in enumerate(zip(P, d['privacy']['sections'])):
            if slots(a['body']) != slots(b['body']): errs.append(f'privacy s{i} placeholders')
            if ('heading' in a) != ('heading' in b): errs.append(f'privacy s{i} heading presence')
    G, g = S['guide'], d['guide']
    if len(g.get('basics', [])) != len(G['basics']) or len(g.get('worlds', [])) != len(G['worlds']): errs.append('guide basics/worlds count')
    for k in ('title', 'intro', 'worldsTitle', 'tipLabel'):
        if not g.get(k): errs.append('guide.' + k)
    for p, s in strs(d):
        if not s.strip(): errs.append(f'empty {p}')
        if '—' in s or '$' in s or '\\' in s: errs.append(f'{p}: forbidden character (em dash / LaTeX)')
    return errs
bad = 0
for c in sys.argv[1:]:
    e = main(c)
    print(c, 'OK' if not e else 'PROBLEMS'); [print('  ', x) for x in e[:25]]
    bad += bool(e)
sys.exit(1 if bad else 0)
