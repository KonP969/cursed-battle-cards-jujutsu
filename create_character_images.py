#!/usr/bin/env python3

import os
import base64

# Character data with colors and info
characters = [
    ('Yuta Okkotsu', '#4A90E2', 'Special Grade'),
    ('Kento Nanami', '#F5A623', 'Grade 1'),
    ('Mai Zenin', '#BD10E0', 'Grade 3'),
    ('Aoi Todo', '#B8E986', 'Grade 1'), 
    ('Kasumi Miwa', '#50E3C2', 'Grade 3'),
    ('Momo Nishimiya', '#F8E71C', 'Grade 3'),
    ('Noritoshi Kamo', '#D0021B', 'Grade 2'),
    ('Kokichi Muta', '#7ED321', 'Grade 2'),
    ('Utahime Iori', '#9013FE', 'Grade 1'),
    ('Shoko Ieiri', '#00D4AA', 'Grade 1'),
    ('Masamichi Yaga', '#8B572A', 'Grade 1'),
    ('Jogo', '#FF6B6B', 'Special Grade'),
    ('Hanami', '#4ECDC4', 'Special Grade'),
    ('Mahito', '#9B59B6', 'Special Grade'),
    ('Dagon', '#3498DB', 'Special Grade')
]

def create_svg_character_image(name, color, grade):
    """Create an SVG character image"""
    
    # Split name for better display
    name_parts = name.split(' ')
    if len(name_parts) == 2:
        first_name = name_parts[0].upper()
        last_name = name_parts[1].upper()
    else:
        first_name = name.upper()
        last_name = ""
    
    svg_content = f'''<svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:{color};stop-opacity:1" />
      <stop offset="100%" style="stop-color:{color}AA;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <rect width="400" height="600" fill="url(#bg)"/>
  
  <!-- Character name -->
  <text x="200" y="280" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="28" font-weight="bold">{first_name}</text>
  {f'<text x="200" y="320" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="28" font-weight="bold">{last_name}</text>' if last_name else ''}
  
  <!-- Grade -->
  <text x="200" y="380" text-anchor="middle" fill="rgba(255,255,255,0.8)" font-family="Arial, sans-serif" font-size="16">{grade}</text>
  
  <!-- JJK Style border -->
  <rect x="10" y="10" width="380" height="580" fill="none" stroke="white" stroke-width="2" opacity="0.3"/>
  <rect x="20" y="20" width="360" height="560" fill="none" stroke="white" stroke-width="1" opacity="0.2"/>
</svg>'''
    
    return svg_content

# Create character images
output_dir = 'public/characters'
os.makedirs(output_dir, exist_ok=True)

for name, color, grade in characters:
    filename = name.lower().replace(' ', '-') + '.svg'
    filepath = os.path.join(output_dir, filename)
    
    svg_content = create_svg_character_image(name, color, grade)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(svg_content)
    
    print(f'✅ Created: {filepath}')

print(f'\n🎉 Successfully created {len(characters)} character images!')
print('📝 Note: Update imageUtils.ts to use .svg extensions for these characters')