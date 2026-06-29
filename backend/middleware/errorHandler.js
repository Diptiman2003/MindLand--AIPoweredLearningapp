const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Server Error';

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        statusCode = 400;
        message = `Resource not found`;
    };

    // Mongoose duplicate key
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        message = ` ${field} already exists`;
        statusCode = 400;
        
    }
    // Mongoose validation error
    if (err.name === 'ValidationError') {
        message = `Validation error`;
        statusCode = 400;
    }

    //Multer file size error
    if (err.code === 'LIMIT_FILE_SIZE') {
        message = 'File size exceeds the limit of 10MB';
        statusCode = 400;
    }

    //jwt error
    if (err.name === 'JsonWebTokenError') {
        message = 'Invalid token';
        statusCode = 401;
    }

    if (err.name === 'TokenExpiredError') {
        message = 'Token expired';
        statusCode = 401;
    }

    console.error('Error:', {
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        
    });

    res.status(statusCode).json({
        success: false,
        error: message,
        statusCode,
        // ...err(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
    });

};

export default errorHandler;