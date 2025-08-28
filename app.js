require ('dotenv').config ();
const express = require ('express');
const db = require ('./app/config/db');
const app = express ();
const cors = require ('cors');
const apiRoutes = require ('./app/routers/api.routes');
const path = require ('path');

// middleware setup
app.use (cors());
app.use (express.urlencoded ({extended: true}));
app.use (express.json ());


// view engine setup
// app.set ('view engine', 'ejs');
// app.set ('views', 'views');

// serve static files
app.use (express.static (__dirname + '/public'));

// serve uploaded images
app.use ('/uploads', express.static (path.join (__dirname, 'uploads')));

// API routes
app.use ('/api', apiRoutes);

// 404 handler
// app.use ((req, res) => {
//   res.status (404).render ('404');
// });

// start the server
app.listen (process.env.PORT, async () => {
  await db.connectDb ();
  console.log ('Server running on port ' + process.env.PORT + '...');
});
