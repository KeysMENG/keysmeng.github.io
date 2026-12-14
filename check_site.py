"""Check generated portfolio links and the Wix migration surfaces without network requests."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
root=Path(__file__).resolve().parent
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[]
        self.headings=0
        self.ids=set()
        self.policies=[]
        self.actions=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag == 'meta' and a.get('http-equiv','').lower() == 'content-security-policy':
            self.policies.append(a.get('content',''))
        if tag == 'form':
            self.actions.append(a.get('action',''))
        if a.get("id"):self.ids.add(a["id"])
        self.headings += tag == 'h1'
        for k in ('href','src'):
            if k in a:self.links.append(a[k])
data=json.loads((root/'content.json').read_text(encoding='utf-8'))
pages=[root/(k+'.html') for k in data]
aliases=[root/k/'index.html' for k in ['startsite',*(k for k in data if k!='index' and not k.startswith('reading-'))]]
aliases.extend(root/'blog'/'categories'/k.removeprefix('reading-')/'index.html' for k in data if k.startswith('reading-'))
for f in [*pages,*aliases]:
    p=Page();s=f.read_text(encoding='utf-8');p.feed(s)
    assert len(p.policies)==1 and s.index('Content-Security-Policy') < s.lower().index('</head>'), f
    csp=p.policies[0]
    for rule in ("default-src 'none'", "script-src 'self'", "object-src 'none'", "base-uri 'none'"):
        assert rule in csp, (f,rule)
    if f == root/'contact-8.html' and p.actions:
        assert len(p.actions)==1 and urlsplit(p.actions[0]).netloc=='formspree.io', f
        assert "form-action https://formspree.io" in csp, f
    else:
        assert not p.actions and "form-action 'none'" in csp, f
    if f in pages:
        assert p.headings==1,f
        assert 'https://keystigerhumeng.wixsite.com/snug' in p.links,f
    for link in p.links:
        u=urlsplit(link)
        if not u.netloc and not u.scheme:
            target=f.parent/u.path if u.path else f
            assert target.is_file(),(f,link)
            if u.fragment and target.suffix==".html":
                q=Page();q.feed(target.read_text(encoding="utf-8"))
                assert u.fragment in q.ids,(f,link)
profile=(root/'profile.html').read_text(encoding='utf-8')
projects=json.loads((root/'research-map.json').read_text(encoding='utf-8'))
assert len({entry['project'] for entry in projects})==len(projects)
research=[e for e in projects if e['section']=='research']
assert all(e.get('status') and e.get('detail') for e in projects)
assert all(e.get('period') and e.get('institution') for e in research)
assert all(e['evidence'] in ('Project work','Supervised or team work','Publication') for e in research)
assert {e['section'] for e in projects}=={'research','training','authorization'}
assert profile.count('data-map-card=')==len(research)
payload=profile.split('<script type="application/json">',1)[1].split('</script>',1)[0]
graph=json.loads(payload)
assert graph == research  # Map indices and static cards must share the same source order.
assert "data-map-empty hidden" in profile and "data-map-results-link" in profile
assert 'Research methods across projects' not in profile
assert 'Laboratory animal techniques' not in profile
assert profile.count('class="map-card-detail"')==len(projects)
assert all(len(e['methods'])<=2 for e in projects)
assert 'map-background' in profile
for title in ('Engineered mucosal film','Microfluidics for protein formulations'):
    entry=next(e for e in graph if e['project']==title)
    assert entry['institution']=='The Chinese University of Hong Kong'
    assert entry['unit']=='Institute for Tissue Engineering and Regenerative Medicine'
assert not any(label in profile for label in ('Artificial mucosa collaboration','Microfluidic formulation review collaboration'))
assert 'data-map-diagram' in profile and 'data-map-paths' in profile
assert 'five-layer research diagram' in profile and 'seven-layer research diagram' not in profile
assert '<strong>Role:</strong>' in profile
assert all(e.get('unit') and e.get('role') and len(e.get('families',[])) >= 1 and all(e['families']) for e in graph)
assert all(x not in profile for x in ('105.035714', 'Skills Repository', 'Research methods across projects'))
assert 'data-research-map' in profile and 'data-map-project' in profile
assert '2026 publication' in profile and 'data-map-evidence' in profile
assert all(e.get('source') and e.get('evidence') and e.get('methods') for e in projects)
assert profile.count('class="map-methods"')==len(projects)
assert len([p for p in data if p.startswith('reading-')])==4
assert (root/'blog-1.html').read_text(encoding='utf-8').count('<details class="reading-topic">')==4
assert 'Paper digests and research themes' in (root/'blog-1.html').read_text(encoding='utf-8')
print(f'Passed: {len(pages)} pages, {len(aliases)} aliases, internal links, original Wix links and chart.')

assert any(e['project']=='Rodent liver research and cell isolation' and e['evidence']=='Project work' for e in graph)
assert any(e['section']=='authorization' and '2018 to 2020' in e['detail'] for e in projects)
for page in root.glob('*.html'):
    html=page.read_text(encoding='utf8').lower()
    assert not any(phrase in html for phrase in ('does not establish independent', 'neither record is presented', 'not a validated')), page

expertise=(root/'expertise.html').read_text(encoding='utf-8')
assert expertise.count('href="profile.html#project-')==10
assert 'href="expertise.html">Research skills by area</a>' in profile

review=next(e for e in graph if e['project']=='Microfluidics for protein formulations')
assert review['families']==['Literature review'] and review['evidence']=='Publication'
assert 'id="project-review-of-microfluidic-protein-formulation"' in profile

clinical=next(e for e in graph if e['project']=='Clinical research collaboration')
assert clinical['unit']=='Core Lab of Experimental Pathology' and clinical['role']=='Second author'
assert 'https://dspace.mit.edu/handle/1721.1/120544' in profile
for f in [*pages,*aliases]:
    html=f.read_text(encoding='utf-8')
    assert chr(65533) not in html and 'Original Wix site ?' not in html, f

organs=(root/'organ-reconstruction.html').read_text(encoding='utf8')
assert all(heading in organs for heading in ('Skin: fibroblast','Liver: preclinical','Kidney: glomerular','Bone: biomaterials','Mucosa: engineered'))
assert 'id="project-transwell-barrier-study"' in profile and 'id="project-hydroxyapatite-formulation"' in profile

import re
from xml.etree import ElementTree
base='https://keysmeng.github.io/portfolio/'
expected={base if k=='index' else base+k+'.html' for k in data}
ns='{http://www.sitemaps.org/schemas/sitemap/0.9}'
locs=[n.text for n in ElementTree.parse(root/'sitemap.xml').iter(ns+'loc')]
assert len(locs)==len(expected) and set(locs)==expected
titles=set()
descriptions=set()
for f in pages:
    body=f.read_text(encoding='utf-8')
    titles.add(re.search(r'<title>([^<]+)</title>',body).group(1))
    descriptions.add(re.search(r'<meta name="description" content="([^"]+)">',body).group(1))
    canonical=base if f.name=='index.html' else base+f.name
    assert body.count(f'<link rel="canonical" href="{canonical}">')==1, f
assert len(titles)==len(descriptions)==len(pages)
schema=json.loads(profile.split('<script type="application/ld+json">',1)[1].split('</script>',1)[0])
assert schema['mainEntity']['sameAs'][0]=='https://orcid.org/0000-0001-8370-3411'
print(f'Passed: {len(locs)} canonical sitemap URLs and distinct search metadata.')
