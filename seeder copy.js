const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const User = require('./models/User');
const League = require('./models/League');
const Team = require('./models/Team');
const Product = require('./models/Product');
const Order = require('./models/Order');
const connectDB = require('./config/db');
const bcrypt = require('bcryptjs');

dotenv.config();
connectDB();

const importData = async () => {
  try {
    // Clear existing data
    await Order.deleteMany();
    await Product.deleteMany();
    await Team.deleteMany();
    await League.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed...'.red.inverse);

    // 1. Create Users
    const users = await User.insertMany([
  {
    name: 'Admin User',
    email: 'admin@kit4elite.com',
    password: bcrypt.hashSync('123456', 10),
    isAdmin: true,
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: bcrypt.hashSync('123456', 10),
    isAdmin: false,
  },
]);
    
    console.log('Users Imported'.green.inverse);

    // 2. Create Leagues (INTERNATIONAL FIRST)
    // Note: The order here determines the order in the database (usually)
    const leagues = await League.insertMany([
      { 
        name: 'International Football', 
        image: 'https://img.freepik.com/free-vector/trophy-flat-style_78370-3222.jpg?semt=ais_hybrid&w=740&q=80' 
      },
      { 
        name: 'Premier League', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/1200px-Premier_League_Logo.svg.png' 
      },
      { 
        name: 'La Liga', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/LaLiga_logo_2023.svg/1200px-LaLiga_logo_2023.svg.png' 
      },
    ]);
    console.log('Leagues Imported'.green.inverse);

    // 3. Create Teams
    const teams = await Team.insertMany([
      // --- International Teams (Linked to leagues[0]) ---
      { 
        name: 'Argentina', 
        image: 'https://upload.wikimedia.org/wikipedia/el/thumb/c/c1/Argentina_national_football_team_logo.svg/1181px-Argentina_national_football_team_logo.svg.png', 
        league: leagues[0]._id 
      },
      { 
        name: 'France', 
        image: 'https://i.pinimg.com/736x/49/23/96/492396176d45c70101b5eef04616eb30.jpg', // Using flag as logo for simplicity or find FFF logo
        league: leagues[0]._id 
      },
      { 
        name: 'Germany', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e3/DFBEagle.svg/250px-DFBEagle.svg.png', 
        league: leagues[0]._id 
      },

      // --- Premier League Teams (Linked to leagues[1]) ---
      { 
        name: 'Liverpool', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/0c/Liverpool_FC.svg/1200px-Liverpool_FC.svg.png', 
        league: leagues[1]._id 
      },
      { 
        name: 'Arsenal', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/53/Arsenal_FC.svg/1200px-Arsenal_FC.svg.png', 
        league: leagues[1]._id 
      },

      // --- La Liga Teams (Linked to leagues[2]) ---
      { 
        name: 'Real Madrid', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/56/Real_Madrid_CF.svg/1200px-Real_Madrid_CF.svg.png', 
        league: leagues[2]._id 
      },
      { 
        name: 'Barcelona', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/47/FC_Barcelona_%28crest%29.svg/1200px-FC_Barcelona_%28crest%29.svg.png', 
        league: leagues[2]._id 
      },
    ]);
    console.log('Teams Imported'.green.inverse);

    // 4. Create Products
    await Product.insertMany([
      // Argentina
      { 
        name: 'Argentina Home 24/25', 
        image: 'https://www.soccerbox.com/media/catalog/product/cache/9d14d56c606ce6e31fa44a7bf9aa05c5/a/r/argentina-home-shirt-24.jpg', 
        type: 'Home', 
        price: 110.00, 
        countInStock: 20, 
        team: teams[0]._id 
      },
      // France
      { 
        name: 'France Home 24/25', 
        image: 'https://www.soccerbox.com/media/catalog/product/cache/11e6ee7f4dffa8e2742e40b3c81db2ec/f/r/france-home-shirt-24.jpg', 
        type: 'Home', 
        price: 115.00, 
        countInStock: 15, 
        team: teams[1]._id 
      },
      // Liverpool
      { 
        name: 'Liverpool Home 24/25', 
        image: 'https://www.soccerlord.se/wp-content/uploads/2019/04/Liverpool-Home-Football-Shirt-24-25.jpg', 
        type: 'Home', 
        price: 89.99, 
        countInStock: 10, 
        team: teams[3]._id 
      },
      // Real Madrid
      { 
        name: 'Real Madrid Home 24/25', 
        image: 'https://us.shop.realmadrid.com/_next/image?url=https%3A%2F%2Flegends.broadleafcloud.com%2Fapi%2Fasset%2Fcontent%2FRMCFMZ0919_01.jpg%3FcontextRequest%3D%257B%2522forceCatalogForFetch%2522%3Afalse%2C%2522forceFilterByCatalogIncludeInheritance%2522%3Afalse%2C%2522forceFilterByCatalogExcludeInheritance%2522%3Afalse%2C%2522applicationId%2522%3A%252201H4RD9NXMKQBQ1WVKM1181VD8%2522%2C%2522tenantId%2522%3A%2522REAL_MADRID%2522%257D&w=1200&q=50', 
        type: 'Home', 
        price: 110.00, 
        countInStock: 10, 
        team: teams[5]._id 
      },
    ]);
    console.log('Products Imported'.green.inverse);

    process.exit();
  } catch (error) {
    console.error(`${error}`.red.inverse);
    process.exit(1);
  }
};

importData();