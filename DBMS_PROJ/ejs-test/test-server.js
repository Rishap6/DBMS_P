const express = require('express');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => {
    // This will try to render the test.ejs file
    res.render('test', { name: 'World' });
});

app.listen(8080, () => {
    console.log('Simple test server running on http://localhost:8080');
});