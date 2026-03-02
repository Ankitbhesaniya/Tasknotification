export const errorHandler = (err, req, res, next) =>{
    console.error(err.stack);
    err.statusCode = err.statusCode || 500;
    res.status(err.statusCode).json({ error: err.message || 'An unexpected error occurred' });
};

