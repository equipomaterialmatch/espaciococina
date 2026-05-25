import json

with open('scraped_materials.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

sql_statements = []

def clean_and_insert(table, category, items):
    for item in items:
        name = item['name'].replace("'", "''").strip()
        img = item['image'].replace("'", "''").strip()
        
        # Filter out logos and fluff
        if name.lower() in ['mundo mármol', 'inicio', 'contacto', 'logo', 'granito', 'mármol', 'cuarzo']:
            continue
        if 'logo' in img.lower():
            continue
            
        sql = f"INSERT INTO {table} (name, category, image_url) VALUES ('{name}', '{category}', '{img}');"
        sql_statements.append(sql)

clean_and_insert('materials_granite', 'Granito', data['granite'])
clean_and_insert('materials_marble', 'Mármol', data['marble'])
clean_and_insert('materials_quartz', 'Cuarzo', data['quartz'])
clean_and_insert('materials_doors', 'Melamina', data['doors'])

with open('insert_materials.sql', 'w', encoding='utf-8') as f:
    f.write("\n".join(sql_statements))

print(f"Generated {len(sql_statements)} INSERT statements in insert_materials.sql")
