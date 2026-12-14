"""Build the published HTML from content.json. Python 3, no dependencies."""
from html import escape
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parent
data = json.loads((root / 'content.json').read_text(encoding='utf-8'))
main_nav = ['index','profile','experience','publications','qualifications','expertise','blog-1','contact-8']
extra = ['microfluidics','additive-manufacturing','nanotechnology','organ-reconstruction','blog']

SITE = 'https://keysmeng.github.io/portfolio/'
SEO = {
    "index": [
        "Keys Tiger Hu Meng | Biomedical Research Engineer",
        "Research portfolio of Hu Meng, with projects and publications in droplet microfluidics, biomaterials, and cell-based tissue models."
    ],
    "profile": [
        "Hu Meng | Research Profile and Skills Map",
        "Explore Hu Meng's contributions to microfluidic devices, biomaterials characterization, histology, and cell-based assays."
    ],
    "experience": [
        "Research Training and Experience | Hu Meng",
        "Research and training at National Taiwan University, Peking University, CUHK, Leipzig, Dresden, and Bern."
    ],
    "publications": [
        "Research Publications and Conference Work | Hu Meng",
        "Read Hu Meng's journal articles, co-authored reviews, and conference work in biomaterials, microfluidics, and clinical research."
    ],
    "qualifications": [
        "Education and Training | Hu Meng",
        "Public overview of Hu Meng's biomedical engineering and materials education, research training, and qualifications."
    ],
    "expertise": [
        "Biomedical Engineering Research Skills | Hu Meng",
        "Browse research skills by topic and open project examples in microfluidics, biomaterials, histology, and cell culture."
    ],
    "microfluidics": [
        "Droplet Microfluidics Research | Hu Meng",
        "Project examples in cell encapsulation, droplet setup, RayDrop stability testing, and literature on microfluidic protein formulation."
    ],
    "additive-manufacturing": [
        "Two-Photon Polymerization Research | Hu Meng",
        "Conference work on multi-material two-photon polymerization, with links to the original poster and related abstract."
    ],
    "nanotechnology": [
        "Nanomaterials and Biomaterials Research | Hu Meng",
        "Explore biomaterials formulation, particle characterization, and materials research in Hu Meng's portfolio."
    ],
    "organ-reconstruction": [
        "Tissue Models and Regenerative Medicine | Hu Meng",
        "Explore Hu Meng's work related to skin, liver, kidney filtration, bone biomaterials, and engineered mucosa."
    ],
    "blog": [
        "Research Reading Collections | Hu Meng",
        "Browse curated reading by topic across medicine, regenerative medicine, nanotechnology, and additive manufacturing."
    ],
    "blog-1": [
        "Research News and Reading Guides | Hu Meng",
        "Browse public research updates and subject guides to biomedical engineering and materials science."
    ],
    "contact-8": [
        "Research and Collaboration Contact | Hu Meng",
        "Contact biomedical research engineer Hu Meng about research questions or collaborations using the public portfolio form."
    ],
    "reading-medicine": [
        "Medicine Research Reading Guide | Hu Meng",
        "Selected public reading on clinical research and translational biomedical science."
    ],
    "reading-regenerative-medicine": [
        "Regenerative Medicine Reading Guide | Hu Meng",
        "Selected public reading on tissue engineering, cell-based models, and regenerative medicine."
    ],
    "reading-nanotechnology": [
        "Nanotechnology Reading Guide | Hu Meng",
        "Selected public reading on nanomaterials, materials characterization, and biomedical applications."
    ],
    "reading-additive-manufacturing-3d-printin": [
        "3D Printing and Additive Manufacturing Reading Guide | Hu Meng",
        "Selected public reading on 3D printing, additive manufacturing, and two-photon polymerization."
    ]
}
assert set(SEO) == set(data), 'Add search metadata for every page'

def canonical_url(key):
    return SITE if key == 'index' else SITE + key + '.html'

def profile_schema(key):
    if key != 'profile':
        return ''
    person = {'@type':'Person','@id':SITE+'profile.html#hu-meng','name':'Hu Meng',
              'alternateName':['Meng Hu','Keys Tiger Hu Meng'],
              'url':canonical_url(key),'jobTitle':'Biomedical research engineer',
              'sameAs':['https://orcid.org/0000-0001-8370-3411',
                        'https://scholar.google.com/citations?user=ObaZgjgAAAAJ']}
    obj = {'@context':'https://schema.org','@type':'ProfilePage',
           'url':canonical_url(key),'mainEntity':person}
    return '<script type="application/ld+json">' + json.dumps(obj).replace('<', chr(92)+'u003c') + '</script>'

def link(k, active):
    text=escape(data[k]['title'])
    active_attr=' aria-current="page"' if k == active else ''
    return f'<a href="{k}.html"{active_attr}>{text}</a>'

def links(active):
    first=''.join(link(k,active) for k in main_nav)
    return first + '<details><summary>More</summary><div>' + ''.join(link(k,active) for k in extra) + '</div></details>'

def security_meta(allow_contact=False):
    # No remote content is needed to read the static site. Only the real
    # contact page can submit a form. External research links still navigate.
    target = 'https://formspree.io' if allow_contact else "'none'"
    policy = ("default-src 'none'; script-src 'self'; style-src 'self'; "
              "img-src 'self'; font-src 'self'; object-src 'none'; "
              "base-uri 'none'; form-action " + target)
    return f'<meta http-equiv="Content-Security-Policy" content="{policy}">'


def contact_form(active):
    if active != 'contact-8':
        return ''
    config = json.loads((root / 'contact-form.json').read_text(encoding='utf-8'))
    form_id = config['formspree_id']
    if form_id is None:
        return ''
    if not isinstance(form_id, str) or not re.fullmatch(r'[a-zA-Z0-9]{6,32}', form_id):
        raise ValueError('Set formspree_id to the public ID only, not a URL, email address or secret')
    return f"""<section id="send-message" class="inner contact-section" aria-labelledby="contact-form-title">
<h2 id="contact-form-title">Send a message</h2>
<p>For research or collaboration inquiries. Formspree delivers your submission. Do not include sensitive information. <a href="https://formspree.io/legal/privacy-policy/">Formspree privacy policy</a>.</p>
<form class="contact-form" action="https://formspree.io/f/{form_id}" method="post">
<label for="contact-name">Name <span>(optional)</span></label>
<input type="text" id="contact-name" name="name" autocomplete="name" maxlength="100">
<label for="contact-email">Your email</label>
<input type="email" id="contact-email" name="email" autocomplete="email" maxlength="254" required>
<label for="contact-message">Your message</label>
<textarea id="contact-message" name="message" rows="7" maxlength="4000" required></textarea>
<div hidden><label>Leave empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
<button class="cta" type="submit">Send message</button>
</form></section>"""


def reading_index(active):
    if active not in ('blog-1','blog'):
        return ''
    panels=[]
    for k, page in data.items():
        if not k.startswith('reading-'):
            continue
        panels.append(f'<details class="reading-topic"><summary>{escape(page["title"])}</summary>'
                      f'<p>{escape(page["lead"])}. <a href="{k}.html">Open reading page</a>.</p></details>')
    return ('<section id="reading-categories" class="inner reading-categories" aria-labelledby="reading-title">'
            '<h2 id="reading-title">Reading categories</h2>'
            '<p>Explore verified public research links by topic. These pages are reading guides, not copies of the Wix blog archive.</p>'
            + ''.join(panels) + '</section>')


def wave():
    curves=''.join(f'<path d="M{i*18-120} 86q96 -7 151 -53q108 -88 190 24q28 43 64 40" />' for i in range(65))
    return '<svg aria-hidden="true" class="wave" viewBox="0 0 1130 100" preserveAspectRatio="none"><g fill="none" stroke="white" stroke-width="4">'+curves+'</g></svg>'


def research_map(active):
    if active in ('publications', 'experience'):
        return '<p class="inner"><a href="profile.html#research-map">Explore the interactive research and skills map</a></p>'
    if active != 'profile':
        return ''
    entries = json.loads((root / 'research-map.json').read_text(encoding='utf-8'))
    research = [item for item in entries if item['section'] == 'research']
    # Keep the documented source order, newest contributions first.
    payload = json.dumps(research, ensure_ascii=True).replace('<', r'\u003c')
    def map_card(item, n=None):
        title = escape(item['project'])
        meta = escape(' · '.join(v for v in (item.get('institution'), item.get('period'), item['area']) if v))
        status = escape(item['status'])
        detail = escape(item['detail'])
        url = item.get('link', '')
        if url and not (url.startswith(('https://doi.org/', 'https://pubmed.ncbi.nlm.nih.gov/')) or url in ('https://dspace.mit.edu/handle/1721.1/120544', 'microfluidics.html', 'organ-reconstruction.html', 'additive-manufacturing.html', 'qualifications.html')):
            raise ValueError('Unexpected link in research map')
        link = f' <a href="{escape(url, quote=True)}">Related work</a>' if url else ''
        evidence = escape(item['evidence'])
        source = escape(item['source'])
        methods = ''.join(f'<li>{escape(m)}</li>' for m in item['methods'])
        slug = 'project-' + re.sub(r'[^a-z0-9]+','-',item['project'].lower()).strip('-')
        slug = item.get('anchor',slug)
        assert re.fullmatch(r'project-[a-z0-9-]+',slug), slug
        attr = f' id="{slug}" data-map-card="{n}" tabindex="-1"' if n is not None else ""
        setting = ''
        if n is not None:
            setting = f'<p class="map-setting"><strong>Unit:</strong> {escape(item["unit"])} <strong>Role:</strong> {escape(item["role"])}</p>'
        return f'<article class="map-card"{attr}><p class="map-meta">{meta}</p><h4>{title}</h4><p>{detail}{link}</p><details class="map-card-detail"><summary>Methods and contribution</summary>{setting}<p><span class="map-tag">{status}</span> <span class="map-tag">{evidence}</span></p><ul class="map-methods" aria-label="Selected methods or training">{methods}</ul><p class="map-source"><strong>Evidence:</strong> {source}</p></details></article>'
    cards = ''.join(map_card(item, n) for n, item in enumerate(research))
    groups = [
        ('training', 'Training and courses'),
        ('authorization', 'Historical animal research authorization'),
    ]
    additional = ''
    for section, heading in groups:
        section_cards = ''.join(map_card(item) for item in entries if item['section'] == section)
        additional += f'<details class="map-extra"><summary>{heading}</summary><div class="map-cards">{section_cards}</div></details>'
    return f"""<section class="research-map inner" id="research-map" data-research-map aria-labelledby="map-title">
<h2 id="map-title">Research and skills map</h2>
<p>Trace how institutions, projects, and methods connect. Lines show relationships, not the magnitude or strength of a contribution.</p><p><a href="expertise.html">Research skills by area</a> &middot; <a href="#map-projects">Project and publication details</a> · <a href="#map-background">Training and credentials</a></p>
<div class="map-frame" data-map-ui hidden>
<div class="map-bar"><label>Research area <select data-map-filter><option value="">All areas</option></select></label><label>Contribution <select data-map-project><option value="">All contributions</option></select></label><label>Evidence <select data-map-evidence><option value="">All evidence types</option></select></label><button type="button" data-map-clear>Clear selection</button><span data-map-summary role="status"></span></div>
<div class="map-views" role="group" aria-label="Map view"><button type="button" data-map-view="diagram" aria-controls="map-flow">Flow diagram</button><button type="button" data-map-view="paths" aria-controls="map-paths">Project paths</button> <a data-map-results-link href="#map-card-results">View matching project details</a></div>
<p class="map-note" data-map-focus></p><p class="map-empty" data-map-empty hidden>No contributions match these filters. Change an area or evidence type, or select Clear selection.</p>
<div id="map-flow" data-map-diagram><p class="map-note">Scroll across the five layers. Every node can be selected.</p><div class="map-scroll" tabindex="0" aria-label="Scrollable five-layer research diagram"><div class="map-plot" role="group" aria-label="Institution, department, project or publication, method families and research area"><svg aria-hidden="true" preserveAspectRatio="none"></svg><div class="map-labels" translate="no"></div></div></div></div>
<div id="map-paths" class="map-paths" data-map-paths aria-label="Research contribution paths"></div></div>
<h3 id="map-projects" class="map-section-title">Project and publication details</h3>
<div class="map-cards" id="map-card-results" tabindex="-1" data-map-notes>{cards}</div>
<section class="map-background" id="map-background" aria-labelledby="map-background-title"><h3 id="map-background-title" class="map-section-title">Training and credentials</h3><p>Selected training and historical authorization are listed separately from project work. <a href="qualifications.html">View qualifications</a>.</p>{additional}</section>
<script type="application/json">{payload}</script><script src="research-map.js?v=14" defer></script></section>"""

for k, page in data.items():
    title = escape('Hu Meng' if k == 'profile' else page['title'])
    lead = escape(page['lead'])
    search_title, search_description = SEO[k]
    blocks = ''.join(f'<article><h2>{escape(h)}</h2><div class="copy">{v if v.startswith("<ul>") else "<p>"+v+"</p>"}</div></article>' for h,v in page['blocks'])
    if k=='index':
        heading='''<section class="welcome-hero"><div class="inner welcome-layout"><div class="welcome-card"><p class="welcome-kicker">Biomedical research engineering</p><h1>Keys Tiger Hu Meng</h1><p class="welcome-lead">'''+lead+'''</p><div class="welcome-actions"><a class="cta" href="profile.html#research-map">Explore the research map</a><a class="secondary-cta" href="publications.html">Publications</a></div></div><div class="welcome-photo" aria-hidden="true"></div></div></section><section class="inner research-overview" aria-labelledby="research-overview-title"><h2 id="research-overview-title">Research areas</h2><div class="research-grid"><a href="microfluidics.html"><span>01 / MICROFLUIDICS</span><strong>Droplet microfluidics</strong><small>Cell encapsulation and droplet stability</small></a><a href="nanotechnology.html"><span>02 / BIOMATERIALS</span><strong>Materials characterization</strong><small>Hydroxyapatite and polymeric biomaterials</small></a><a href="organ-reconstruction.html"><span>03 / TISSUE MODELS</span><strong>Research by tissue and organ</strong><small>Skin, liver, kidney glomerulus, bone, and mucosa</small></a></div></section>'''
        work='<section class="about">'+blocks+wave()+'</section><section class="institutions inner"><h2>Selected institutions</h2><ul><li>Beijing University of Chemical Technology</li><li>National Taiwan University</li><li>The Chinese University of Hong Kong</li><li>University Hospital Leipzig</li><li>TU Dresden</li><li>University of Bern</li></ul><a href="experience.html">View training and experience</a></section>'
    else:
        heading=f'<section class="page-title inner"><h1>{title}</h1><p>{lead}</p></section>'
        portrait='<img class="portrait" src="assets/portrait.jpg" width="296" height="345" alt="Hu Meng">' if k=='profile' and (root/'assets'/'portrait.jpg').is_file() else ''
        work=f'<section class="inner page-blocks {"with-portrait" if portrait else ""}">{portrait}<div>{blocks}</div></section>'
    contact_markup=contact_form(k)
    contact_style='<link rel="stylesheet" href="contact-form.css?v=1">' if contact_markup else ''
    map_style='<link rel="stylesheet" href="research-map.css?v=7">\n' if k=='profile' else ''
    doc=f"""<!doctype html>
<html lang="en">
<head><meta charset="utf-8">
{security_meta(bool(contact_markup))}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{escape(search_description, quote=True)}">
<link rel="canonical" href="{canonical_url(k)}">
<title>{escape(search_title)}</title>
{profile_schema(k)}
<link rel="stylesheet" href="styles.css?v=7">
{contact_style}{map_style}</head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="inner header-inner">
<a href="index.html" class="brand">Keys Tiger Hu Meng</a>
<nav aria-label="Portfolio">{links(k)}</nav>
</div></header>
<main id="main">{heading}{work}{contact_markup}{reading_index(k)}{research_map(k)}</main>
<footer class="footer"><div class="inner"><strong>Keys Tiger Hu Meng</strong><span>Researcher</span><a href="contact-8.html">Contact</a><a href="https://keystigerhumeng.wixsite.com/snug">Original Wix site ↗</a><a href="https://orcid.org/0000-0001-8370-3411">ORCID</a></div></footer>
</body></html>
"""
    (root/(k+'.html')).write_text(doc,encoding='utf-8',newline='\n')
print(f'Built {len(data)} static pages.')

# Directory aliases preserve the Wix-style extensionless paths and a plain link fallback.
aliases = {'startsite': 'index', **{k: k for k in data if k != 'index' and not k.startswith('reading-')}}
aliases.update({'blog/categories/'+k.removeprefix('reading-'): k for k in data if k.startswith('reading-')})
for slug, target in aliases.items():
    target_file = '../' * len(slug.split('/')) + target + '.html'
    alias = root / slug
    alias.mkdir(parents=True, exist_ok=True)
    alias_html = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
{security_meta()}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url={target_file}">
<link rel="canonical" href="{canonical_url(target)}">
<title>{escape(data[target]['title'])} | Hu Meng</title></head>
<body><p>Continue to <a href="{target_file}">{escape(data[target]['title'])}</a>.</p></body></html>
"""
    (alias / 'index.html').write_text(alias_html, encoding='utf-8', newline='\n')

print(f'Built {len(aliases)} matching route aliases.')

# List canonical public pages only, never the legacy route aliases.
sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sitemap.extend(f'  <url><loc>{canonical_url(k)}</loc></url>' for k in data)
sitemap.append('</urlset>')
(root/'sitemap.xml').write_text(chr(10).join(sitemap)+chr(10), encoding='utf-8', newline=chr(10))
print(f'Built sitemap for {len(data)} canonical URLs.')
