"""Run with Python 3.10+. With no arguments, regenerate only the beta."""
from pathlib import Path
from html import escape
import argparse, json, shutil
from services import services

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--production', type=Path, metavar='NEW_DIRECTORY')
target = parser.parse_args().production
out = target.resolve() if target else root
if target:
    if (root.parent / '.git').exists() and out.is_relative_to(root.parent) or out.is_relative_to(root):
        parser.error('Export outside the repository')
    out.mkdir(parents=True, exist_ok=False)
    shutil.copytree(root/'assets',out/'assets',ignore=shutil.ignore_patterns('garage.png'))
    shutil.copy(root/'style.css',out)
base = 'https://arttechauto.com/' if target else 'https://baniakjr.com/arttechbeta/'
shop = 'Art Tech Automotive Repair'
phone = '(847) 310-4377'
tel = 'tel:+18473104377'
email = 'info@arttechauto.com'
maps = 'https://www.google.com/maps/dir/?api=1&amp;destination=840+Remington+Rd+Schaumburg+IL+60173'
hours = 'Mon–Fri, 8:00 AM – 5:30 PM'
business = dict(name=shop,url='https://arttechauto.com/',telephone='+18473104377',email=email,
    address={'@type':'PostalAddress','streetAddress':'840 Remington Rd','addressLocality':'Schaumburg',
             'addressRegion':'IL','postalCode':'60173','addressCountry':'US'},
    **{'@type':'AutoRepair','@id':'https://arttechauto.com/#shop'})
# Omit openingHours until the conflicting published closing times are resolved.
nav = {'':'Home','services/':'Services','about-us/':'About Us','faq/':'FAQ','contacts/':'Contact'}
def route(i):
    return 'services/'+services[i][0]+'/'
def link(i):
    return f'<a href="@/{route(i)}">{escape(services[i][1])} <span aria-hidden="true">↗</span></a>'
def links(indices):
    return '<div class="directory">'+''.join(map(link,indices))+'</div>'
def faq(items):
    return ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in items)
questions = [
    ('How do I request an appointment?',f'Call <a href="{tel}">{phone}</a> or <a href="mailto:{email}">email the shop</a> with your vehicle details and preferred day. Wait for the shop to confirm a time before coming in.'),
    ('Can you help with towing or a rental?','Call with your vehicle’s location and ask what arrangements are available. Confirm costs and any insurance coverage before booking.'),
    ('How long will repairs take?','Timing depends on the diagnosis, parts availability and any insurance approvals. Ask for a pickup estimate after the vehicle has been assessed.'),
    ('What should I bring to an estimate?','Bring relevant repair records, photos of intermittent dashboard messages and any previous estimate. For collision damage, include your claim details if you have them.'),
    ('Can you inspect a car before I buy it?','Yes. Coordinate with the seller first, then call us to arrange a pre-purchase inspection at the shop.'),
    ('Where is the shop?',f'Find us at <a href="{maps}">840 Remington Rd in Schaumburg</a>. Call ahead to confirm drop-off and pickup times.')]
call = f'<a class="button" href="{tel}"><img src="@/assets/phone.svg" alt="">Call to schedule</a>'
directions = f'<a class="button outline" href="{maps}">Get directions<img src="@/assets/arrow-up-right.svg" alt=""></a>'
template = (root/'_build/layout.txt').read_text(encoding='utf8')
pages = []
def page(path,heading,title,description,body,service=False):
    url = base+path
    title += ' | Art Tech'
    trail = [('', 'Home')]
    if service:
        trail.append(('services/','Services'))
    if path:
        trail.append((path,heading))
    graph = [business]
    if path:
        graph.append({'@type':'BreadcrumbList','itemListElement':[
            {'@type':'ListItem','position':i,'name':n,'item':base+p} for i,(p,n) in enumerate(trail,1)]})
        crumbs = ' / '.join(f'<a href="@/{p}">{n}</a>' for p,n in trail[:-1])
        intro = escape(description) if path!='contacts/' else f'Call <a href="{tel}">{phone}</a> or email <a href="mailto:{email}">{email}</a> to request an appointment.'
        body = f"""<section class="inside"><div class="wrap">
        <nav aria-label="Breadcrumb">{crumbs} / <span aria-current="page">{escape(heading)}</span></nav>
        <div class="label">Schaumburg, Illinois</div><h1>{escape(heading)}</h1>
        <p>{intro}</p><div class="actions">{call}{directions}</div></div></section>{body}"""
    if service:
        graph.append({'@type':'Service','name':heading,'provider':{'@id':business['@id']},'url':url,'description':description})
    meta = f'<link rel="canonical" href="{url}">' if target else '<meta name="robots" content="noindex,follow">'
    for key,value in [('title',title),('description',description),('url',url),('type','website'),('image',base+'assets/garage.webp')]:
        meta += f'\n  <meta property="og:{key}" content="{escape(value)}">'
    menu = ''
    for p,name in nav.items():
        state = ' aria-current="page"' if p==path else ' class="active"' if service and p=='services/' else ''
        menu += f'<a href="@/{p}"{state}>{name}</a>'
    schema = json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)
    prefix = '../'*path.count('/') or './'
    html = template.format(title=escape(title),description=escape(description),meta=meta,schema=schema,
        menu=menu,body=body,phone=phone,tel=tel,email=email,maps=maps,hours=hours).replace('@/',prefix)
    (out/path).mkdir(exist_ok=True,parents=True)
    (out/path/'index.html').write_text(html,newline=chr(10),encoding='utf8')
    pages.append(url)

cards = ''
photos = [('services-img-02-1.jpg','Brake disc and caliper'),('gallery-img05.jpg','Cars with raised hoods in a repair bay'),('services-img-01-1.jpg','Fresh motor oil being poured')]
for i,(file,alt) in enumerate(photos):
    cards += f"""<article><a href="@/{route(i)}"><img loading="lazy" width="370" height="{370 if i==1 else 251}" src="@/assets/{file}" alt="{alt}">
    <h3>{escape(services[i][1])} <span aria-hidden="true">↗</span></h3></a>
    <p>{['Brakes, suspension, electrical diagnostics and drivetrain repairs.','Bodywork, frame repair and paint after an accident.','Oil changes, tune-ups and service based on factory intervals.'][i]}</p></article>"""
directory = f'<div class="grid">{cards}</div>{links(range(3,9))}'
page('','Home','Auto Repair & Collision Shop in Schaumburg, IL',
    'Call Art Tech Automotive Repair in Schaumburg for mechanical repairs, collision work and factory maintenance. Find hours and directions to 840 Remington Rd.',
    (root/'_build/home.txt').read_text(encoding='utf8').format(directory=directory,questions=faq(questions[:3]),maps=maps,hours=hours))
page('services/','Our services','Auto Repair Services in Schaumburg, IL',
    'Explore mechanical work, collision repair and scheduled maintenance at our Schaumburg shop. Choose a service or call to describe the problem.',
    f'<section class="wrap block"><h2>Find a service</h2>{directory}</section>')
for i,(_,name,desc,sections,q,a,related) in enumerate(services):
    copy = ''.join(f'<h2>{h}</h2><p>{p}</p>' for h,p in sections)
    page(route(i),name,name+' in Schaumburg, IL',desc,f"""
    <div class="wrap block columns"><section class="copy">{copy}{faq([(q,a)])}</section>
    <aside><div class="label">Related services</div>{links(related)}
    <a class="more" href="@/services/">All services →</a></aside></div>""",True)
page('faq/','Before your visit','Auto Repair & Appointment FAQ in Schaumburg',
     'Get answers about scheduling, collision estimates, rental arrangements and pre-purchase inspections at Art Tech Automotive Repair.',
     f'<section class="wrap block split"><h2>Common questions</h2><div>{faq(questions)}</div></section>')
page('about-us/','About Art Tech','About Art Tech Automotive Repair in Schaumburg',
     'Meet the Schaumburg repair shop where you can bring a car for routine service, mechanical diagnosis and bodywork at the same address.',
     f"""<section class="wrap block split"><h2>One shop on Remington Road</h2><div>
     <p>A curb strike can leave a scraped panel and a steering wheel that no longer sits straight. At Art Tech, you can discuss the body damage and wheel alignment in the same visit.</p>
     <p>We also help drivers before they buy a used car, through scheduled maintenance and when an engine or transmission needs replacement.</p>{links(range(3))}</div></section>""")
page('contacts/','Contact the shop','Contact Art Tech Automotive Repair | Schaumburg, IL',
     'Request a repair appointment by phone or email. Get directions to 840 Remington Rd, Schaumburg, IL 60173 and check weekday hours.',
     f"""<section class="wrap block split"><div><h2>Plan your visit</h2>
     <a class="more" href="{maps}">840 Remington Rd, Schaumburg, IL 60173 ↗</a><p>{hours}<br>Closed weekends. Call to confirm pickup hours.</p></div>
     <div><h3>What to include</h3><p>Tell us the year, make, model, mileage and what changed. Include a callback number and your preferred day.</p>
     <p>Your appointment is booked once the shop confirms a time.</p><a class="more" href="mailto:{email}?subject=Appointment%20request">Email an appointment request →</a></div></section>""")
if target:
    (out/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
    (out/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
        ''.join(f'<url><loc>{url}</loc></url>\n' for url in pages)+'</urlset>')
print(len(pages),'pages written to',out)
