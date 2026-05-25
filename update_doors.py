import json

with open('scraped_materials.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

out = []
for item in data['doors']:
    name = item['name'].strip()
    img = item['image'].strip()
    
    if name.lower() in ['mundo mármol', 'inicio', 'contacto', 'logo', 'granito', 'mármol', 'cuarzo']:
        continue
    if 'logo' in img.lower():
        continue
        
    out.append({
        'name': name,
        'category': 'Melamina',
        'image_url': img
    })
    
with open('doors_all.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
print(f"Exported {len(out)} items to doors_all.json")
