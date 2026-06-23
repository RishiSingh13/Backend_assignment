const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const { category, cursor, limit = 20 } = req.query;
    const pageSize = parseInt(limit);

    let query = {};
    if (category) {
      query.category = category;
    }

    if (cursor) {
      
      const [timestamp, id] = Buffer.from(cursor, 'base64').toString('ascii').split('_');
      const cursorDate = new Date(parseInt(timestamp));
      
      
      query.$or = [
        { created_at: { $lt: cursorDate } },
        { created_at: cursorDate, _id: { $lt: id } }
      ];
    }

    const products = await Product.find(query)
      .sort({ created_at: -1, _id: -1 })
      .limit(pageSize + 1); 

    let nextCursor = null;
    if (products.length > pageSize) {
      const lastItem = products[pageSize - 1];
   
      nextCursor = Buffer.from(`${lastItem.created_at.getTime()}_${lastItem._id}`).toString('base64');
      products.pop(); 
    }

    res.json({
      products,
      nextCursor
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
