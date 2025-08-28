const hashedPassword = require ('../helper/HashPassword');
const StatusCode = require ('../helper/StatusCode');
const ProductModel = require ('../models/product.model');
const UserModel = require ('../models/user.model');
const bcrypt = require ('bcryptjs');
const jwt = require ('jsonwebtoken');
const path = require ('path');
const fs = require ('fs');

class ApiController {
  async getHome (req, res) {
    try {
      res.send ('Welcome to the API Home');
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async registerUser (req, res) {
    try {
      const {name, email, phone, password} = req.body;
      // Validate input
      if (!name || !email || !phone || !password) {
        return res
          .status (StatusCode.BAD_REQUEST)
          .json ({message: 'All Fields Are Required'});
      }

      // Check if user already exists
      const existingUser = await UserModel.findOne ({email});
      if (existingUser) {
        return res
          .status (StatusCode.BAD_REQUEST)
          .json ({message: 'User Already Exists'});
      }

      // Hash the password
      const encryptedPassword = await hashedPassword (password);

      // Create a new user
      const newUser = new UserModel ({
        name,
        email,
        phone,
        password: encryptedPassword,
      });

      // Save the user to the database
      const data = await newUser.save ();

      res.status (StatusCode.CREATED).json ({
        message: 'User Successfully Registered',
        data: data,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async loginUser (req, res) {
    try {
      const {email, password} = req.body;
      // Validate input
      if (!email || !password) {
        return res
          .status (StatusCode.BAD_REQUEST)
          .json ({message: 'Email and Password are required'});
      }

      // Check if user exists
      const existingUser = await UserModel.findOne ({email});
      if (!existingUser) {
        return res
          .status (StatusCode.UNAUTHORIZED)
          .json ({message: 'Email Does Not Exist'});
      }

      // Compare passwords
      const isMatch = await bcrypt.compare (password, existingUser.password);
      if (!isMatch) {
        return res
          .status (StatusCode.UNAUTHORIZED)
          .json ({message: 'Invalid Credentials'});
      }

      // Generate JWT Token
      const token = jwt.sign (
        {
          userId: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
        },
        process.env.JWT_SECRET || 'your_jwt_secret_key',
        {expiresIn: '1h'}
      );

      res.status (StatusCode.OK).json ({
        message: 'Login Successful',
        user: {
          id: existingUser._id,
          name: existingUser.name,
          email: existingUser.email,
          phone: existingUser.phone,
        },
        token: token,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async createProduct (req, res) {
    try {
      const {title, description, price} = req.body;

      const newProduct = new ProductModel ({
        title,
        description,
        price,
        image: req.file ? req.file.path : null,
      });

      const savedProduct = await newProduct.save ();

      res.status (StatusCode.CREATED).json ({
        message: 'Product Created Successfully',
        data: savedProduct,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async getAllProducts (req, res) {
    try {
      const products = await ProductModel.find ({});
      if (!products || products.length === 0) {
        return res
          .status (StatusCode.NOT_FOUND)
          .json ({message: 'No Products Found'});
      }
      res.status (StatusCode.OK).json ({
        message: 'Products Retrieved Successfully',
        success: true,
        length: products.length,
        data: products,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async getProductById (req, res) {
    try {
      const {id} = req.params;
      const product = await ProductModel.findById (id);
      if (!product) {
        return res
          .status (StatusCode.NOT_FOUND)
          .json ({message: 'Product Not Found'});
      }
      res.status (StatusCode.OK).json ({
        message: 'Product Retrieved Successfully',
        success: true,
        data: product,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async updateProduct (req, res) {
    try {
      const {id} = req.params;
      const {title, description, price} = req.body;

      const product = await ProductModel.findById (id);

      if (!product) {
        return res
          .status (StatusCode.NOT_FOUND)
          .json ({message: 'Product Not Found'});
      }

      const updatedProduct = {
        title: title || product.title,
        description: description || product.description,
        price: price || product.price,
      };

      // only update image if new file is uploaded
      if (req.file) {
        let oldImagePath;

        // Case 1: only filename is stored
        if (!product.image.includes ('uploads')) {
          oldImagePath = path.join (process.cwd (), 'uploads', product.image);
        } else {
          // Case 2: path already includes uploads
          oldImagePath = path.join (process.cwd (), product.image);
        }

        // console.log ('Trying to delete:', oldImagePath);

        if (fs.existsSync (oldImagePath)) {
          fs.unlinkSync (oldImagePath);
          // console.log ('Old image deleted:', employee.image);
        } else {
          console.log ('Old image not found at:', oldImagePath);
        }

        updatedProduct.image = path.join ('uploads', req.file.filename);
      }

      await ProductModel.findByIdAndUpdate (id, updatedProduct, {new: true});

      res.status (StatusCode.OK).json ({
        message: 'Product Updated Successfully',
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async deleteProduct (req, res) {
    try {
      const {id} = req.params;
      const product = await ProductModel.findById (id);
      if (!product) {
        return res
          .status (StatusCode.NOT_FOUND)
          .json ({message: 'Product Not Found'});
      }
      // delete image file if exists
      if (product.image) {
        let imagePath;

        if (!product.image.includes ('uploads')) {
          imagePath = path.join (process.cwd (), 'uploads', product.image);
        } else {
          imagePath = path.join (process.cwd (), product.image);
        }

        // console.log ('Trying to delete:', imagePath);

        if (fs.existsSync (imagePath)) {
          fs.unlinkSync (imagePath);
        //   console.log ('Image deleted:', product.image);
        } else {
          console.log ('Image not found at:', imagePath);
        }
      }
      await ProductModel.findByIdAndDelete (id);
      res.status (StatusCode.OK).json ({
        message: 'Product Deleted Successfully',
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async getInStockProducts (req, res) {
    try {
      const products = await ProductModel.find ({stockStatus: 'in stock'});
      res.status (StatusCode.OK).json ({
        message: 'In-Stock Products Retrieved Successfully',
        success: true,
        length: products.length,
        data: products,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }

  async updateProductStockStatus (req, res) {
    try {
      const {id} = req.params;
      const {stockStatus} = req.body;

      const product = await ProductModel.findById (id);
      if (!product) {
        return res
          .status (StatusCode.NOT_FOUND)
          .json ({message: 'Product Not Found'});
      }

      product.stockStatus = stockStatus;
      await product.save ();

      res.status (StatusCode.OK).json ({
        message: 'Product Stock Status Updated Successfully',
        data: product,
      });
    } catch (error) {
      res
        .status (StatusCode.SERVER_ERROR)
        .json ({error: 'Internal Server Error'});
    }
  }
}

module.exports = new ApiController ();
