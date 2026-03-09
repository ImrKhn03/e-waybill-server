const errorHandler = async (ctx, next) => {
    try {
        await next();
    } catch (err) {
        ctx.status = err.status || 500;
        ctx.body = {
            success: false,
            message: err.message || 'Internal Server Error',
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
        };

        // Log error
        console.error(`[ERROR] ${ctx.method} ${ctx.url} - ${err.message}`);
    }
};

export default errorHandler;
