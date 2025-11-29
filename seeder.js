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

    // 2. Create Leagues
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
      { 
        name: 'Bundesliga', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/1200px-Bundesliga_logo_%282017%29.svg.png' 
      },
      { 
        name: 'Serie A', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Serie_A_logo_2022.svg/1200px-Serie_A_logo_2022.svg.png' 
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
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c3/Flag_of_France.svg/1200px-Flag_of_France.svg.png',
        league: leagues[0]._id 
      },
      { 
        name: 'Germany', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/e3/DFBEagle.svg/250px-DFBEagle.svg.png', 
        league: leagues[0]._id 
      },
      { 
        name: 'Brazil', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/99/Brazilian_Football_Confederation_logo.svg/1200px-Brazilian_Football_Confederation_logo.svg.png', 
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
      { 
        name: 'Manchester City', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/e/eb/Manchester_City_FC_badge.svg/1200px-Manchester_City_FC_badge.svg.png', 
        league: leagues[1]._id 
      },
      { 
        name: 'Manchester United', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/7/7a/Manchester_United_FC_crest.svg/1200px-Manchester_United_FC_crest.svg.png', 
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
      { 
        name: 'Atletico Madrid', 
        image: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f4/Atletico_Madrid_2017_logo.svg/1200px-Atletico_Madrid_2017_logo.svg.png', 
        league: leagues[2]._id 
      },

      // --- Bundesliga Teams (Linked to leagues[3]) ---
      { 
        name: 'Bayern Munich', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg/1200px-FC_Bayern_M%C3%BCnchen_logo_%282017%29.svg.png', 
        league: leagues[3]._id 
      },
      { 
        name: 'Borussia Dortmund', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Borussia_Dortmund_logo.svg/1200px-Borussia_Dortmund_logo.svg.png', 
        league: leagues[3]._id 
      },

      // --- Serie A Teams (Linked to leagues[4]) ---
      { 
        name: 'AC Milan', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Logo_of_AC_Milan.svg/1200px-Logo_of_AC_Milan.svg.png', 
        league: leagues[4]._id 
      },
      { 
        name: 'Inter Milan', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/FC_Internazionale_Milano_2021.svg/1200px-FC_Internazionale_Milano_2021.svg.png', 
        league: leagues[4]._id 
      },
      { 
        name: 'Juventus', 
        image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Juventus_FC_2017_logo.svg/1200px-Juventus_FC_2017_logo.svg.png', 
        league: leagues[4]._id 
      },
    ]);
    console.log('Teams Imported'.green.inverse);

    // 4. Create Products with MULTIPLE IMAGES (images array)
    await Product.insertMany([
      // --- International Teams ---
      { 
        name: 'Argentina Home 24/25', 
        images: [
          'https://www.soccerbox.com/media/catalog/product/cache/9d14d56c606ce6e31fa44a7bf9aa05c5/a/r/argentina-home-shirt-24.jpg',
          'https://images.footballfanatics.com/argentina/argentina-home-shirt-2024-25_ss4_p-13453144+u-k3l4suy8rbgakuaavj8k+v-bb41db91a80e442d9e97fa4bfb3cb27b.jpg',
          'https://shop.fcbarcelona.com/medias/IB3430-MODEL-FULL-IMAGE.jpg'
        ], 
        type: 'Home', 
        price: 110.00, 
        countInStock: 20, 
        description: 'Official Argentina home jersey for 2024/25 season. Features the iconic blue and white stripes.',
        team: teams[0]._id 
      },
      { 
        name: 'Argentina Away 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Argentina-Away-Football-Shirt-24-25.jpg'
        ], 
        type: 'Away', 
        price: 110.00, 
        countInStock: 15, 
        description: 'Argentina away kit with purple design.',
        team: teams[0]._id 
      },
      
      // France
      { 
        name: 'France Home 24/25', 
        images: [
          'https://www.soccerbox.com/media/catalog/product/cache/11e6ee7f4dffa8e2742e40b3c81db2ec/f/r/france-home-shirt-24.jpg',
          'https://images.footballfanatics.com/france/france-home-shirt-2024-25_ss4_p-13452941+u-vj0i8d1zjqbzdpckntq3+v-8b9e0b2a6e8a4c5ab4c8f7a5c6d8e9f0.jpg'
        ], 
        type: 'Home', 
        price: 115.00, 
        countInStock: 15, 
        description: 'Official France national team home jersey.',
        team: teams[1]._id 
      },

      // Germany
      { 
        name: 'Germany Home 24/25', 
        images: [
          'https://www.soccerbox.com/media/catalog/product/cache/11e6ee7f4dffa8e2742e40b3c81db2ec/g/e/germany-home-shirt-24.jpg'
        ], 
        type: 'Home', 
        price: 110.00, 
        countInStock: 18, 
        description: 'Classic white Germany home kit.',
        team: teams[2]._id 
      },

      // Brazil
      { 
        name: 'Brazil Home 24/25', 
        images: [
          'https://www.soccerbox.com/media/catalog/product/cache/11e6ee7f4dffa8e2742e40b3c81db2ec/b/r/brazil-home-shirt-24.jpg'
        ], 
        type: 'Home', 
        price: 115.00, 
        countInStock: 12, 
        description: 'Iconic yellow Brazil home jersey.',
        team: teams[3]._id 
      },

      // --- Premier League ---
      { 
        name: 'Liverpool Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Liverpool-Home-Football-Shirt-24-25.jpg',
          'https://store.liverpoolfc.com/media/catalog/product/cache/0d960b07e3e9a94aa23b6d5d96ce31c6/l/f/lfcmh2401_1.jpg'
        ], 
        type: 'Home', 
        price: 89.99, 
        countInStock: 10, 
        description: 'Liverpool FC home kit in classic red.',
        team: teams[4]._id 
      },
      { 
        name: 'Liverpool Away 24/25', 
        images: [
          'https://store.liverpoolfc.com/media/catalog/product/cache/0d960b07e3e9a94aa23b6d5d96ce31c6/l/f/lfcma2401_1.jpg'
        ], 
        type: 'Away', 
        price: 89.99, 
        countInStock: 8, 
        description: 'Liverpool away kit in green.',
        team: teams[4]._id 
      },

      // Arsenal
      { 
        name: 'Arsenal Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Arsenal-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 85.00, 
        countInStock: 12, 
        description: 'Arsenal home kit in red and white.',
        team: teams[5]._id 
      },

      // Manchester City
      { 
        name: 'Manchester City Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Manchester-City-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 95.00, 
        countInStock: 15, 
        description: 'Manchester City sky blue home jersey.',
        team: teams[6]._id 
      },

      // Manchester United
      { 
        name: 'Manchester United Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Manchester-United-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 92.00, 
        countInStock: 14, 
        description: 'Manchester United red devils home kit.',
        team: teams[7]._id 
      },

      // --- La Liga ---
      { 
        name: 'Real Madrid Home 24/25', 
        images: [
          'https://us.shop.realmadrid.com/_next/image?url=https%3A%2F%2Flegends.broadleafcloud.com%2Fapi%2Fasset%2Fcontent%2FRMCFMZ0919_01.jpg%3FcontextRequest%3D%257B%2522forceCatalogForFetch%2522%3Afalse%2C%2522forceFilterByCatalogIncludeInheritance%2522%3Afalse%2C%2522forceFilterByCatalogExcludeInheritance%2522%3Afalse%2C%2522applicationId%2522%3A%252201H4RD9NXMKQBQ1WVKM1181VD8%2522%2C%2522tenantId%2522%3A%2522REAL_MADRID%2522%257D&w=1200&q=50',
          'https://shop.realmadrid.com/cdn/shop/files/RMCFMZ0919_02.jpg'
        ], 
        type: 'Home', 
        price: 110.00, 
        countInStock: 10, 
        description: 'Real Madrid iconic white home kit.',
        team: teams[8]._id 
      },
      { 
        name: 'Real Madrid Away 24/25', 
        images: [
          'https://shop.realmadrid.com/cdn/shop/files/RMCFMZ0920_01.jpg'
        ], 
        type: 'Away', 
        price: 110.00, 
        countInStock: 8, 
        description: 'Real Madrid away kit in dark blue.',
        team: teams[8]._id 
      },

      // Barcelona
      { 
        name: 'Barcelona Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Barcelona-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 105.00, 
        countInStock: 9, 
        description: 'Barcelona blaugrana home jersey.',
        team: teams[9]._id 
      },

      // Atletico Madrid
      { 
        name: 'Atletico Madrid Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Atletico-Madrid-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 95.00, 
        countInStock: 11, 
        description: 'Atletico Madrid red and white striped kit.',
        team: teams[10]._id 
      },

      // --- Bundesliga ---
      { 
        name: 'Bayern Munich Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Bayern-Munich-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 100.00, 
        countInStock: 13, 
        description: 'Bayern Munich red home jersey.',
        team: teams[11]._id 
      },

      // Borussia Dortmund
      { 
        name: 'Borussia Dortmund Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Borussia-Dortmund-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 95.00, 
        countInStock: 10, 
        description: 'Borussia Dortmund yellow and black kit.',
        team: teams[12]._id 
      },

      // --- Serie A ---
      { 
        name: 'AC Milan Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/AC-Milan-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 98.00, 
        countInStock: 12, 
        description: 'AC Milan rossoneri home kit.',
        team: teams[13]._id 
      },

      // Inter Milan
      { 
        name: 'Inter Milan Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Inter-Milan-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 98.00, 
        countInStock: 11, 
        description: 'Inter Milan nerazzurri home jersey.',
        team: teams[14]._id 
      },

      // Juventus
      { 
        name: 'Juventus Home 24/25', 
        images: [
          'https://www.soccerlord.se/wp-content/uploads/2019/04/Juventus-Home-Football-Shirt-24-25.jpg'
        ], 
        type: 'Home', 
        price: 105.00, 
        countInStock: 9, 
        description: 'Juventus black and white striped kit.',
        team: teams[15]._id 
      },
    ]);
    console.log('Products Imported'.green.inverse);

    console.log('✅ All Data Imported Successfully!'.green.bold);
    process.exit();
  } catch (error) {
    console.error(`❌ Error: ${error}`.red.inverse);
    process.exit(1);
  }
};

importData();