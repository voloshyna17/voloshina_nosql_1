// queries/part4_indexes.js
const db = db.getSiblingDB("spotify");

print("--- Завдання 1. Аналіз запиту та індексація ---");
// 1. План виконання до створення індексу
printjson(db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats"));

// 2. Створення компаундного (складеного) індексу за правилом ESR (Equality, Sort, Range)
db.tracks.createIndex({
  track_genre: 1,
  popularity: -1,
  "audio_features.danceability": 1
});

// 3. План виконання після створення індексу
printjson(db.tracks.find({
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 }
}).sort({ popularity: -1 }).explain("executionStats"));


print("--- Завдання 2. Індекс для фонової роботи ---");
// Створення складеного індексу для оптимізації фонового пошуку
db.tracks.createIndex({
  "audio_features.instrumentalness": 1,
  "audio_features.speechiness": 1,
  explicit: 1
});

// Перевірка використання створеного індексу
printjson(db.tracks.find({
  "audio_features.instrumentalness": { $gt: 0.5 },
  "audio_features.speechiness": { $lt: 0.1 },
  explicit: false
}).explain("executionStats"));