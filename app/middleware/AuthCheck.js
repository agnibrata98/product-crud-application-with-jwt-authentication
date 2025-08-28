const jwt = require('jsonwebtoken');
const StatusCode = require('../helper/StatusCode');

const AuthCheck = async (req, res, next) => {
    const token = req?.body?.token||req?.query?.token||req?.headers['x-access-token']||req?.headers['authorization'];

    if(!token) {
        return res.status(StatusCode.UNAUTHORIZED).json({
            status: false,
            message: "Access Denied. No Token Provided"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
        req.user = decoded;
        // console.log(decoded);
        next();
    } catch (error) {
        console.error("Error in AuthCheck middleware:", error);
        res.status(StatusCode.SERVER_ERROR).json({ message: "Internal Server Error" });
    }
}

module.exports = AuthCheck;