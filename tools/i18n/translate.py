#!/usr/bin/env python3
"""
Translates tools/i18n/source.json into one new language with Jacek (Ollama, JACEK FIRST), stage by stage, into
tools/i18n/data/<code>.json (resumable: finished stages are kept). Claude reviews the result afterwards.

  python3 tools/i18n/translate.py sv tr ja ...      # languages
  OLLAMA=http://192.168.0.47:11434 MODEL=gemma4:12b (defaults)
"""
import json, os, re, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OLLAMA = os.environ.get('OLLAMA', 'http://192.168.0.47:11434')
MODEL = os.environ.get('MODEL', 'gemma4:12b')
SRC = json.load(open(os.path.join(HERE, 'source.json')))

LANGS = {
 'sv': ('Swedish', 'Svenska', 'Use the DEFINITE singular form of nouns in noun phrases ("katten"). Plural items stay plural definite.'),
 'tr': ('Turkish', 'Türkçe', 'Noun phrases must carry the case suffix the frame needs (accusative -i, ablative -den, instrumental -le) with correct vowel harmony.'),
 'ja': ('Japanese', '日本語', 'Natural, friendly Japanese for parents of 2-5 year olds. Use hiragana/kanji naturally (kanji for common words). No spaces between words. Use です/ます style in explanations and simple direct questions in hint lines.'),
 'zh': ('Simplified Chinese', '中文', 'Simplified Chinese (zh-Hans), Mainland usage, friendly tone for parents.'),
 'uk': ('Ukrainian', 'Українська', 'Noun phrases must be in the grammatical case the frame requires (e.g. accusative after "за"/as object, genitive after "до").'),
 'cs': ('Czech', 'Čeština', 'Noun phrases must be in the grammatical case the frame requires (accusative as object, dative after "ke/k").'),
 'sk': ('Slovak', 'Slovenčina', 'Noun phrases must be in the grammatical case the frame requires (accusative as object, dative after "k/ku").'),
 'ro': ('Romanian', 'Română', 'Use the DEFINITE form with the suffixed article ("pisica", "câinele") in noun phrases.'),
 'hu': ('Hungarian', 'Magyar', 'Noun phrases include the definite article (a/az) and the case suffix the frame needs (accusative -t, allative -hoz/-hez/-höz), with correct vowel harmony.'),
}
GLOSSARY = 'Keep unchanged: Pasujki, Pastelki, pastelki.club, App Store, Google Play, Safari, YouTube, iPhone.'
log = lambda *a: print(time.strftime('%H:%M:%S'), *a, flush=True)

def ask(prompt, validate, tries=4):
    err = ''
    for t in range(tries):
        body = json.dumps({'model': MODEL, 'prompt': prompt + (f"\n\nYour previous answer was rejected: {err}\nFix exactly that and answer again." if err else ''),
                           'stream': False, 'think': False, 'format': 'json', 'options': {'temperature': 0.2 + 0.1 * t, 'num_ctx': 16384}}).encode()
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request(OLLAMA + '/api/generate', body, {'Content-Type': 'application/json'}), timeout=1500))
            d = json.loads(r['response'])
            err = validate(d) or ''
            if not err: return d
        except Exception as e:
            err = f'invalid JSON or request error: {e}'
        log('  retry', t + 1, err[:160])
    raise SystemExit('stage failed: ' + err)

def slots(s): return sorted(set(re.findall(r'\{[a-z]+\}', s)))
def clean(s): return s.replace('—', '-').replace('–', '-') if isinstance(s, str) and False else s
def script_ok(code, s):
    if code == 'ja': return bool(re.search(r'[\u3040-\u30ff\u4e00-\u9fff]', s))
    if code == 'zh': return bool(re.search(r'[\u4e00-\u9fff]', s)) and not re.search(r'[\u3040-\u30ff]', s)
    if code == 'uk': return bool(re.search(r'[\u0400-\u04ff]', s))
    return True

def check_map(code, source, d, keep_slots=True, allow_same=(), emdash=True):
    if not isinstance(d, dict): return 'not an object'
    miss = [k for k in source if k not in d]
    if miss: return f'missing keys: {miss[:8]}'
    for k, v in source.items():
        x = d[k]
        if not isinstance(x, str) or not x.strip(): return f'empty value for {k}'
        if '$' in x or '\\' in x: return f'{k}: no LaTeX or backslashes; write arrows as the plain character →'
        if emdash and '—' in x: return f'{k} contains an em dash; use a plain hyphen or rewrite'
        if keep_slots and slots(v) != slots(x): return f'{k}: placeholders must be exactly {slots(v)} (got {slots(x)})'
        if not script_ok(code, x): return f'{k}: not written in the {code} script'
        if len(v) > 14 and x.strip() == v.strip() and k not in allow_same: return f'{k}: left untranslated'
    return ''

def run(code):
    name, native, note = LANGS[code]
    path = os.path.join(HERE, 'data', code + '.json')
    out = json.load(open(path)) if os.path.exists(path) else {'code': code, 'name': native}
    save = lambda: json.dump(out, open(path, 'w'), ensure_ascii=False, indent=1)
    base = f"You are a professional translator into {name} for a calm matching game for toddlers (ages 2-5). Parents read the text. Tone: warm, simple, natural, never childish-silly, no pressure. {note} {GLOSSARY} Write arrows as the plain character → (never LaTeX). Never use the em dash character (use a comma, a colon or a plain hyphen). Return ONLY a JSON object."

    if 'titles' not in out:
        log(code, 'titles')
        srcT = {**{f'world-{k}': v for k, v in SRC['worlds'].items()}, **SRC['levels']}
        res = {}
        ids = list(srcT)
        for i in range(0, len(ids), 50):
            chunk = {k: srcT[k] for k in ids[i:i + 50]}
            r = ask(base + "\nTranslate these short titles (world and level names of the game; keep question marks; keep them short, 1-5 words, natural for a children's game):\n" + json.dumps(chunk, ensure_ascii=False, indent=0)
                    + "\nReturn a JSON object with the same keys and the translated titles as values.", lambda d, c=chunk: check_map(code, c, d, keep_slots=False))
            res.update({k: r[k] for k in chunk})
        out['titles'] = res; save()
    wnames = ', '.join(f'"{out["titles"][f"world-{k}"]}"' for k in SRC['worlds'])

    if 'ui' not in out:
        log(code, 'ui')
        res = {}
        keys = list(SRC['ui'])
        for i in range(0, len(keys), 20):
            chunk = {k: SRC['ui'][k] for k in keys[i:i + 20]}
            r = ask(base + f"\nThe world names in {name} are: {wnames}. Use exactly these when a world is mentioned. Placeholders like {{a}} {{b}} {{store}} {{url}} must stay exactly as they are (same names, all of them). Translate each value of this UI text object (keys stay in English):\n" + json.dumps(chunk, ensure_ascii=False, indent=0),
                    lambda d, c=chunk: check_map(code, c, d, allow_same=('version',)))
            res.update({k: r[k] for k in chunk})
        out['ui'] = res; save()

    if 'numbers' not in out:
        log(code, 'numbers')
        r = ask(base + "\nGive the number words zero..nine as they would be written in a sentence like 'What is seven times four?' (lowercase words, not digits). Return {\"numbers\": [10 strings]}.",
                lambda d: '' if isinstance(d.get('numbers'), list) and len(d['numbers']) == 10 and all(isinstance(x, str) and x.strip() and not re.fullmatch(r'\d+', x.strip()) for x in d['numbers']) else 'need 10 number words, not digits')
        out['numbers'] = r['numbers']; save()

    if 'fixed' not in out:
        log(code, 'fixed hints')
        flat = {}
        F = SRC['fixed']
        for k in ('texture', 'weather', 'baby', 'freeTexture', 'kind', 'place'):
            for kk, v in F[k].items(): flat[f'{k}.{kk}'] = v
        for k in ('shadow', 'live', 'wear', 'play'):
            for i, v in enumerate(F[k]): flat[f'{k}.{i}'] = v
        flat['suits'] = F['suits']; flat['give'] = F['give']
        res = {}
        ks = list(flat)
        for i in range(0, len(ks), 30):
            chunk = {k: flat[k] for k in ks[i:i + 30]}
            r = ask(base + "\nThese are short spoken question lines a parent reads to a toddler during the game (e.g. 'Who has stripes?'). Translate each naturally; keep them short questions or exclamations. Keep the keys.\n" + json.dumps(chunk, ensure_ascii=False, indent=0),
                    lambda d, c=chunk: check_map(code, c, d, keep_slots=False))
            res.update({k: r[k] for k in chunk})
        out['fixed'] = res; save()

    if 'templates' not in out:
        log(code, 'templates')
        T = SRC['templates']
        r = ask(base + "\nThese are sentence frames of spoken hint lines read to a toddler. The slots in curly braces get filled later with noun phrases (the noun phrase brings its own article, case ending or preposition, so write the frame so that this works in " + name + ": put the slot where the noun phrase belongs and keep the words around it grammatical, WITHOUT making the frame depend on the noun's gender or number: prefer an imperative or a form without agreement, e.g. 'Find the same one: {n}' style, when agreement would otherwise be needed). Every slot of the original must appear exactly once. Keep the keys.\n" + json.dumps(T, ensure_ascii=False, indent=0),
                lambda d: check_map(code, T, d, allow_same=()))
        out['templates'] = r; save()
    T = out['templates']

    if 'colors' not in out:
        log(code, 'colors/shapes')
        cs = {c: v['c'] for c, v in SRC['colors'].items()}
        r = ask(base + f"\nFrames: isColor = \"{T['isColor']}\" (slot {{c}}), likesColor = \"{T['likesColor']}\" (slot {{cn}}). For each of these 11 colours give two phrases: c = the colour word exactly as it must appear in the slot of isColor (e.g. predicate adjective in the neuter/neutral form that is grammatical there), cn = the colour phrase exactly as it must appear in the slot of likesColor (e.g. 'the colour red' as a noun phrase in the needed case, or the colour adjective if that is how the language says it). Colours: {json.dumps(list(cs))}.\nReturn {{colourId: {{\"c\": ..., \"cn\": ...}}}}.",
                lambda d: '' if all(isinstance(d.get(k), dict) and all(isinstance(d[k].get(f), str) and d[k][f].strip() and '—' not in d[k][f] and script_ok(code, d[k][f]) for f in ('c', 'cn')) for k in cs) else 'every colour needs non-empty c and cn')
        out['colors'] = {k: r[k] for k in cs}
        shp = SRC['shapes']
        r = ask(base + f"\nFrames: looksLike = \"{T['looksLike']}\" (slot {{s}}), getsShape = \"{T['getsShape']}\" (slot {{sa}}). For each of these 8 shapes give two phrases: s = the shape noun phrase exactly as it must appear in the slot of looksLike, sa = the noun phrase exactly as it must appear in the slot of getsShape (the shape names: circle, square, triangle, star, heart, oval (egg-like), rectangle, crescent). English forms: {json.dumps(shp)}. Return {{shapeId: {{\"s\": ..., \"sa\": ...}}}}.",
                lambda d: '' if all(isinstance(d.get(k), dict) and all(isinstance(d[k].get(f), str) and d[k][f].strip() and '—' not in d[k][f] and script_ok(code, d[k][f]) for f in ('s', 'sa')) for k in shp) else 'every shape needs non-empty s and sa')
        out['shapes'] = {k: r[k] for k in shp}; save()

    if 'items' not in out:
        log(code, 'items')
        ids = list(SRC['items'])
        res = {}
        frames = (f"n slot (frames: \"{T['same']}\", \"{T['home']}\", \"{T['eat']}\"), a slot (frames: \"{T['food']}\", \"{T['wants']}\"), "
                  f"t slot (frames: \"{T['bigger']}\", \"{T['smaller']}\"), w slot (frame: \"{T['pair']}\")")
        for i in range(0, len(ids), 14):
            chunk = {k: f"{SRC['items'][k]['en']} (pl: {SRC['items'][k]['pl']})" for k in ids[i:i + 14]}
            r = ask(base + f"\nEach picture below is a thing a child sees (an animal, food, toy, object). For each, give four noun phrases in {name} to fill the slots: {frames}. Write exactly what must stand in the curly-braced slot so the whole sentence is grammatical (articles, case endings, prepositions included when the language requires them there). Use the simple, child-friendly everyday word (diminutive only if natural). 'grapes', 'blueberries', 'peas', 'sunglasses' are plural. Pictures: {json.dumps(chunk, ensure_ascii=False)}\nReturn {{id: {{\"n\": ..., \"a\": ..., \"t\": ..., \"w\": ...}}}}.",
                    lambda d, c=chunk: '' if all(isinstance(d.get(k), dict) and all(isinstance(d[k].get(f), str) and d[k][f].strip() and '—' not in d[k][f] and script_ok(code, d[k][f]) for f in 'natw') for k in c) else 'every id needs non-empty n, a, t, w in the target script')
            res.update({k: {f: r[k][f] for f in 'natw'} for k in chunk})
            log('   items', len(res), '/', len(ids))
        out['items'] = res; save()

    if 'privacy' not in out:
        log(code, 'privacy')
        P = SRC['privacy']
        pt = {'title': P['title'], **{f's{i}.body': s['body'] for i, s in enumerate(P['sections'])}, **{f's{i}.heading': s['heading'] for i, s in enumerate(P['sections']) if 'heading' in s}}
        res = {}
        ks = list(pt)
        for i in range(0, len(ks), 6):
            chunk = {k: pt[k] for k in ks[i:i + 6]}
            r = ask(base + "\nThis is the in-app privacy policy of the app. Translate faithfully and precisely (legal meaning must not change; it says the app collects nothing). Keep placeholders {developer} {contact} {updated} unchanged. Keep keys.\n" + json.dumps(chunk, ensure_ascii=False, indent=0),
                    lambda d, c=chunk: check_map(code, c, d, allow_same=()))
            res.update({k: r[k] for k in chunk})
        out['privacy'] = {'title': res['title'], 'sections': [{**({'heading': res[f's{i}.heading']} if f's{i}.heading' in res else {}), 'body': res[f's{i}.body']} for i in range(len(P['sections']))]}
        save()

    if 'guide' not in out:
        log(code, 'guide')
        G = SRC['guide']
        gt = {'title': G['title'], 'intro': G['intro'], 'worldsTitle': G['worldsTitle'], 'tipLabel': G['tipLabel'],
              **{f'basic{i}.title': b['title'] for i, b in enumerate(G['basics'])}, **{f'basic{i}.body': b['body'] for i, b in enumerate(G['basics'])},
              **{f'world{i}.what': w['what'] for i, w in enumerate(G['worlds'])}, **{f'world{i}.tip': w['tip'] for i, w in enumerate(G['worlds'])}}
        res = {}
        ks = list(gt)
        for i in range(0, len(ks), 8):
            chunk = {k: gt[k] for k in ks[i:i + 8]}
            r = ask(base + f"\nThis is the 'How to play' guide for parents. The world names in {name} are: {wnames} (use exactly these). Translate naturally and keep the keys.\n" + json.dumps(chunk, ensure_ascii=False, indent=0),
                    lambda d, c=chunk: check_map(code, c, d, keep_slots=False))
            res.update({k: r[k] for k in chunk})
        out['guide'] = {'title': res['title'], 'intro': res['intro'], 'worldsTitle': res['worldsTitle'], 'tipLabel': res['tipLabel'],
                        'basics': [{'title': res[f'basic{i}.title'], 'body': res[f'basic{i}.body']} for i in range(len(G['basics']))],
                        'worlds': [{'what': res[f'world{i}.what'], 'tip': res[f'world{i}.tip']} for i in range(len(G['worlds']))]}
        save()
    log(code, 'DONE')

if __name__ == '__main__':
    for c in sys.argv[1:]: run(c)
