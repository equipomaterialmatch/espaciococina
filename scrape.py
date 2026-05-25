import sys
import subprocess

# Auto-install dependencies
try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'beautifulsoup4', 'requests'])
    import requests
    from bs4 import BeautifulSoup

import json

HEADERS = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0.0.0 Safari/537.36'}

def scrape_mundomarmol(url):
    print(f"Scraping Mundomarmol: {url}")
    try:
        r = requests.get(url, headers=HEADERS, timeout=15)
        soup = BeautifulSoup(r.text, 'html.parser')
        
        products = []
        # Mundomarmol usually uses standard WooCommerce or similar grid. Let's look for product titles/images
        # Let's target figures or elements containing images with class containing 'product'
        
        # Try generic woo commerce structure
        items = soup.find_all('li', class_='product')
        if not items:
            # Fallback if it's not a standard list
            items = soup.find_all('div', class_='product')
            
        if not items:
            # Sometimes it's inside a specific element
            items = soup.find_all('div', class_='x-portfolio') # Common in some themes
            
        if not items:
            # Let's just find anything with 'product' or 'item' that contains an image and a heading
            for img in soup.find_all('img'):
                parent = img.find_parent('a')
                if parent:
                    title_elem = parent.find_next_sibling(['h2', 'h3', 'h4', 'span'])
                    if not title_elem:
                        title_elem = img.get('title') or img.get('alt')
                    
                    src = img.get('src')
                    if src and ('productos' in src.lower() or 'upload' in src.lower()):
                        title = title_elem.text.strip() if hasattr(title_elem, 'text') else str(title_elem)
                        if title and len(title) > 2:
                            products.append({'name': title, 'image': src})
            
            # Deduplicate by name
            seen = set()
            unique_products = []
            for p in products:
                if p['name'] not in seen:
                    seen.add(p['name'])
                    unique_products.append(p)
            products = unique_products

        else:
            for item in items:
                img = item.find('img')
                title_elem = item.find(['h2', 'h3', 'h4', 'p'])
                if img and title_elem:
                    src = img.get('src')
                    title = title_elem.text.strip()
                    products.append({'name': title, 'image': src})
                    
        return products
    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return []

def scrape_fasco(url):
    print(f"Scraping Fasco: {url}")
    try:
        r = requests.get(url, headers=HEADERS, timeout=15)
        # Fasco returned 406 before, let's see if requests with headers helps
        r.raise_for_status()
        soup = BeautifulSoup(r.text, 'html.parser')
        
        products = []
        # Maderas Fasco is WooCommerce
        items = soup.find_all('li', class_='product')
        for item in items:
            img = item.find('img')
            title_elem = item.find('h2', class_='woocommerce-loop-product__title')
            if img and title_elem:
                src = img.get('src') or img.get('data-src') or img.get('srcset', '').split(' ')[0]
                title = title_elem.text.strip()
                if "Melamina" not in title:
                    title = "Melamina " + title
                products.append({'name': title, 'image': src})
        
        return products
    except Exception as e:
        # Fasco blocks scraping strongly? Let's print out what happened
        print(f"Error scraping {url}: {e}")
        return []

granito = scrape_mundomarmol('https://www.mundomarmol.cl/granito/')
marmol = scrape_mundomarmol('https://www.mundomarmol.cl/marmol/')
cuarzo = scrape_mundomarmol('https://www.mundomarmol.cl/quartzstone/')
fasco = scrape_fasco('https://maderasfasco.cl/categoria-producto/tableros/melaminas/')

print(f"Found {len(granito)} Granitos")
if granito: print(" Example:", granito[0])

print(f"Found {len(marmol)} Marmoles")
if marmol: print(" Example:", marmol[0])

print(f"Found {len(cuarzo)} Cuarzos")
if cuarzo: print(" Example:", cuarzo[0])

print(f"Found {len(fasco)} Melaminas")
if fasco: print(" Example:", fasco[0])

# Save as JSON for importing to Supabase later
output = {
    'granite': granito,
    'marble': marmol,
    'quartz': cuarzo,
    'doors': fasco
}
with open('scraped_materials.json', 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)
print("Saved to scraped_materials.json")
