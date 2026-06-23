// queries/part3_aggregations.js
const db = db.getSiblingDB("spotify");

print("--- Завдання 1. Топ-10 виконавців за середньою популярністю ---");
const top10Artists = db.tracks.aggregate([
  { $unwind: "$artists" },
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  { $match: { track_count: { $gte: 5 } } },
  { $sort: { avg_popularity: -1 } },
  { $limit: 10 },
  {
    $project: {
      _id: 0,
      artist: "$_id",
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  }
]);
printjson(top10Artists.toArray());


print("--- Завдання 2. Розподіл треків за настроєм ---");
const moodDistribution = db.tracks.aggregate([
  {
    $project: {
      mood: {
        $cond: {
          if: { $gte: ["$audio_features.valence", 0.5] },
          then: { $cond: { if: { $gte: ["$audio_features.energy", 0.5] }, then: "happy", else: "calm" } },
          else: { $cond: { if: { $gte: ["$audio_features.energy", 0.5] }, then: "angry", else: "sad" } }
        }
      }
    }
  },
  {
    $group: {
      _id: "$mood",
      count: { $sum: 1 }
    }
  },
  { $sort: { count: -1 } }
]);
printjson(moodDistribution.toArray());


print("--- Завдання 3. Найбільш «танцювальний» жанр ---");
const danceableGenres = db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      avg_danceability: { $avg: "$audio_features.danceability" },
      avg_energy: { $avg: "$audio_features.energy" },
      avg_valence: { $avg: "$audio_features.valence" },
      track_count: { $sum: 1 }
    }
  },
  { $match: { track_count: { $gte: 100 } } },
  { $sort: { avg_danceability: -1 } },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_danceability: { $round: ["$avg_danceability", 4] },
      avg_energy: { $round: ["$avg_energy", 4] },
      avg_valence: { $round: ["$avg_valence", 4] },
      track_count: 1
    }
  }
]);
printjson(danceableGenres.limit(5).toArray());