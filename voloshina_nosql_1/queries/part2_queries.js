// queries/part2_queries.js

// Перемикаємось на робочу базу даних
const db = db.getSiblingDB("spotify");

print("--- Завдання 1. Треки для вечірки ---");
const partyTracks = db.tracks.find({
  "audio_features.danceability": { $gt: 0.7 },
  "audio_features.energy": { $gt: 0.7 },
  "duration_ms": { $gte: 180000, $lte: 300000 }
});
printjson(partyTracks.limit(3).toArray());


print("--- Завдання 2. Виконавці, у яких усі треки популярні ---");
const popularArtists = db.tracks.aggregate([
  { $unwind: "$artists" },
  {
    $group: {
      _id: "$artists",
      track_count: { $sum: 1 },
      min_popularity: { $min: "$popularity" },
      avg_popularity: { $avg: "$popularity" }
    }
  },
  {
    $match: {
      track_count: { $gte: 3 },
      min_popularity: { $gte: 60 }
    }
  },
  { $sort: { avg_popularity: -1 } },
  { $limit: 20 },
  {
    $project: {
      _id: 0,
      artist_name: "$_id",
      track_count: 1,
      min_popularity: 1,
      avg_popularity: { $round: ["$avg_popularity", 1] }
    }
  }
]);
printjson(popularArtists.toArray());


print("--- Завдання 3. Нетипові треки (Outliers) ---");
const atypicalTracks = db.tracks.aggregate([
  {
    $group: {
      _id: "$track_genre",
      avg_tempo: { $avg: "$audio_features.tempo" },
      std_dev: { $stdDevPop: "$audio_features.tempo" },
      tracks: { $push: "$$ROOT" }
    }
  },
  {
    $project: {
      _id: 0,
      genre: "$_id",
      avg_tempo: { $round: ["$avg_tempo", 1] },
      outlier_threshold: { $add: ["$avg_tempo", { $multiply: [2, "$std_dev"] }] },
      tracks: 1
    }
  },
  {
    $project: {
      genre: 1,
      avg_tempo: 1,
      outlier_threshold: { $round: ["$outlier_threshold", 1] },
      outlier_tracks: {
        $filter: {
          input: "$tracks",
          as: "t",
          cond: { $gt: ["$$t.audio_features.tempo", "$outlier_threshold"] }
        }
      }
    }
  },
  // Проєкція виводу конкретних полів всередині відфільтрованого масиву
  {
    $project: {
      genre: 1,
      avg_tempo: 1,
      outlier_threshold: 1,
      outlier_tracks: {
        $map: {
          input: "$outlier_tracks",
          as: "ot",
          in: {
            _id: "$$ot._id",
            track_name: "$$ot.track_name",
            popularity: "$$ot.popularity",
            artists: "$$ot.artists",
            audio_features: { tempo: "$$ot.audio_features.tempo" }
          }
        }
      }
    }
  },
  { $limit: 1 }
]);
printjson(attypicalTracks.toArray());


print("--- Завдання 4. Треки для фонової роботи ---");
const backgroundTracks = db.tracks.find({
  "audio_features.loudness": { $lt: -10 },
  "audio_features.speechiness": { $lt: 0.1 },
  "audio_features.instrumentalness": { $gt: 0.5 },
  "explicit": false
});
printjson(backgroundTracks.limit(3).toArray());