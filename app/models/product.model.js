const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 100,
        minlength: 2
    },
    description: {
        type: String,
        required: true,
        maxlength: 500,
        minlength: 5
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    image: {
        type: String,
        required: true
    },
    stockStatus: {
        type: String,
        enum: ['in stock', 'out of stock'],
        default: 'in stock'
    }
}, {
    timestamps: true,
    versionKey: false
});

const ProductModel = mongoose.model('product', ProductSchema);

module.exports = ProductModel;
