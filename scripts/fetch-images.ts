import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

interface Character {
  id: string;
  name: string;
  imageUrl?: string;
}

const charactersPath = path.join('src', 'data', 'characters.json');
const outputDir = path.join('public', 'characters');

/** Simple slugify helper */
const slugify = (str: string): string =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const query = `
  query ($search: String) {
    Character(search: $search) {
      image {
        large
      }
    }
  }
`;

async function fetchImageUrl(name: string): Promise<string | null> {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { search: name } })
  });

  if (!res.ok) {
    console.error(`Failed to fetch image for ${name}: ${res.status}`);
    return null;
  }

  const data = await res.json();
  return data?.data?.Character?.image?.large ?? null;
}

async function downloadImage(url: string, dest: string): Promise<void> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}`);
  const arrayBuffer = await res.arrayBuffer();
  await writeFile(dest, Buffer.from(arrayBuffer));
}

async function main() {
  const raw = await readFile(charactersPath, 'utf-8');
  const characters: Character[] = JSON.parse(raw);

  await mkdir(outputDir, { recursive: true });

  for (const char of characters) {
    const slug = slugify(char.name);
    const destPath = path.join(outputDir, `${slug}.jpg`);
    console.log(`Fetching ${char.name}`);
    const imageUrl = await fetchImageUrl(char.name);
    if (!imageUrl) {
      console.warn(`No image found for ${char.name}`);
      continue;
    }
    await downloadImage(imageUrl, destPath);
    char.imageUrl = `/characters/${slug}.jpg`;
    console.log(`Saved ${destPath}`);
  }

  await writeFile(charactersPath, JSON.stringify(characters, null, 2) + '\n');
  console.log('All done.');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
