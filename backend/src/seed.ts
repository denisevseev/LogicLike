import 'dotenv/config';
import { client } from './lib/db.js';

async function main() {
  await client`DROP TABLE IF EXISTS votes`;
  await client`DROP TABLE IF EXISTS ideas`;

  await client`
    CREATE TABLE ideas (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL
    )
  `;

  await client`
    CREATE TABLE votes (
      idea_id INTEGER NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
      ip VARCHAR(64) NOT NULL,
      CONSTRAINT votes_unique UNIQUE (idea_id, ip)
    )
  `;

  const seedIdeas = [
    { title: 'Геймификация уроков', description: 'Добавить достижения и уровни за прохождение заданий.' },
    { title: 'Соревнования', description: 'Еженедельные турниры между друзьями и классами.' },
    { title: 'Оффлайн режим', description: 'Возможность проходить задания без интернета.' },
    { title: 'Родительская аналитика', description: 'Развернутые отчеты для родителей.' },
    { title: 'Новые курсы', description: 'Критическое мышление и программирование.' },
  ];

  for (const idea of seedIdeas) {
    await client`INSERT INTO ideas (title, description) VALUES (${idea.title}, ${idea.description})`;
  }

  console.log('Seed completed');
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
