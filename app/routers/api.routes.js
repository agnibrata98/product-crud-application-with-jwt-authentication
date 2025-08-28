const express = require('express');
const apiController = require('../controllers/api.controller');
const router = express.Router();

const ProductImageUpload = require('../helper/ProductImageUpload');
const AuthCheck = require('../middleware/AuthCheck');

router.get('/', apiController.getHome);

// for user registration
router.post('/auth/register', apiController.registerUser);

// for user login
router.post('/auth/login', apiController.loginUser);

// for creating products
router.post('/products', AuthCheck, ProductImageUpload.single('image'), apiController.createProduct);

// for getting all products
router.get('/products', AuthCheck, apiController.getAllProducts);

// for getting all instock products
router.get('/products/in-stock', AuthCheck, apiController.getInStockProducts);

// for updating a product's stock status
router.put('/products/stock-status/:id', AuthCheck, apiController.updateProductStockStatus);

// for getting a product by ID
router.get('/products/:id', AuthCheck, apiController.getProductById);

// for updating a product
router.put('/products/:id', AuthCheck, ProductImageUpload.single('image'), apiController.updateProduct);

// for deleting a product
router.delete('/products/:id', AuthCheck, apiController.deleteProduct);

module.exports = router;
