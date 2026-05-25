import sys
import subprocess
import time

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'beautifulsoup4', 'requests'])
    import requests
    from bs4 import BeautifulSoup

import json

HEADERS = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0.0.0 Safari/537.36'}

def scrape_fasco_pages(base_url, max_pages=10):
    products = []
    seen = set()
    
    for i in range(1, max_pages + 1):
        if i == 1:
            url = base_url
        else:
            url = f"{base_url}page/{i}/"
            
        print(f"Scraping Fasco Page {i}: {url}")
        try:
            r = requests.get(url, headers=HEADERS, timeout=15)
            if r.status_code == 404:
                print(f"Reached end of pages at {i}")
                break
            r.raise_for_status()
            soup = BeautifulSoup(r.text, 'html.parser')
            
            items = soup.find_all('li', class_='product')
            if not items:
                print(f"No products found on page {i}")
                break
                
            for item in items:
                img = item.find('img')
                title_elem = item.find('h2', class_='woocommerce-loop-product__title')
                if img and title_elem:
                    src = img.get('src') or img.get('data-src') or img.get('srcset', '').split(' ')[0]
                    title = title_elem.text.strip()
                    if "Melamina" not in title:
                        title = "Melamina " + title
                        
                    if title not in seen:
                        seen.add(title)
                        products.append({'name': title, 'image': src})
            
            time.sleep(1) # Be nice to the server
        except Exception as e:
            print(f"Error scraping {url}: {e}")
            break
            
    return products

fasco = scrape_fasco_pages('https://maderasfasco.cl/categoria-producto/tableros/melaminas/')

print(f"Found {len(fasco)} Melaminas total")

# Read existing JSON if exists so we only update doors
try:
    with open('scraped_materials.json', 'r', encoding='utf-8') as f:
        output = json.load(f)
except FileNotFoundError:
    output = {'granite': [], 'marble': [], 'quartz': [], 'doors': []}

output['doors'] = fasco

with open('scraped_materials.json', 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)
print("Saved to scraped_materials.json")
