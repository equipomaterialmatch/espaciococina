import json

with open('scraped_materials.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

def clean_and_export(filename, category, items):
    out = []
    for item in items:
        name = item['name'].strip()
        img = item['image'].strip()
        
        # Filter out logos and fluff
        if name.lower() in ['mundo mármol', 'inicio', 'contacto', 'logo', 'granito', 'mármol', 'cuarzo']:
            continue
        if 'logo' in img.lower():
            continue
            
        out.append({
            'name': name,
            'category': category,
            'image_url': img
        })
        
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"Exported {len(out)} items to {filename}")

clean_and_export('granite.json', 'Granito', data['granite'])
clean_and_export('marble.json', 'Mármol', data['marble'])
clean_and_export('quartz.json', 'Cuarzo', data['quartz'])
clean_and_export('doors.json', 'Melamina', data['doors'])
