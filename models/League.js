const mongoose = require('mongoose');

const leagueSchema = mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('League', leagueSchema);
